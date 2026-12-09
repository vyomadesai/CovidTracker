import React, { useEffect, useState } from 'react';
import './App.css';
import InfoBox from './components/InfoBox';
import Map from './components/Map';
import TableS from './components/Table';
import LineGraph from './components/LineGraph';
import Icon from './icons';
import 'leaflet/dist/leaflet.css';

const API = 'https://disease.sh/v3/covid-19';
const WORLD = 'worldwide';
type Metric = 'cases' | 'recovered' | 'deaths';
const metrics: {key: Metric; title: string; icon: string; today: string}[] = [
  { key: 'cases', title: 'Total cases', icon: 'activity', today: 'todayCases' },
  { key: 'recovered', title: 'Recovered', icon: 'shield', today: 'todayRecovered' },
  { key: 'deaths', title: 'Total deaths', icon: 'heart', today: 'todayDeaths' },
];
const full = (n: unknown) => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US') : '—';
async function readJSON(path: string, signal: AbortSignal) {
  const response = await fetch(`${API}/${path}`, { signal });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}
function App() {
  const [country, setCountry] = useState(WORLD);
  const [countries, setCountries] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [casesType, setCasesType] = useState<Metric>('cases');
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(true);
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [range, setRange] = useState(90);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('tracxker-theme') === 'dark'; } catch { return false; } });
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem('tracxker-theme', dark ? 'dark' : 'light'); } catch {} }, [dark]);
  useEffect(() => {
    const controller = new AbortController();
    setListLoading(true); setListError('');
    readJSON('countries', controller.signal).then(data => {
      if (!Array.isArray(data)) throw new Error('Unexpected data');
      setCountries(data);
    }).catch(e => { if (e.name !== 'AbortError') setListError('Country data could not be loaded.'); })
      .finally(() => { if (!controller.signal.aborted) setListLoading(false); });
    return () => controller.abort();
  }, [refresh]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setStats(null);
    readJSON(country === WORLD ? 'all' : `countries/${encodeURIComponent(country)}`, controller.signal).then(data => {
      if (typeof data?.cases !== 'number') throw new Error('Unexpected data');
      setStats(data);
    }).catch(e => { if (e.name !== 'AbortError') setError('Statistics are temporarily unavailable.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [country, refresh]);
  const selected = countries.find(c => c.countryInfo?.iso2 === country);
  const region = country === WORLD ? 'Worldwide' : selected?.country || stats?.country || country;
  const center = React.useMemo(() => {
    const info = selected?.countryInfo;
    return country !== WORLD && Number.isFinite(info?.lat) && Number.isFinite(info?.long) ? [info.lat, info.long] : [24, 0];
  }, [country, selected]);
  const updated = typeof stats?.updated === 'number' && Number.isFinite(stats.updated) ? new Date(stats.updated) : null;
  const metric = metrics.find(m => m.key === casesType)!;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview"><span className="brand-mark"><Icon name="activity" size={25}/></span><span>covid<span className="brand-accent">tracxker.</span><small>HEALTH INTELLIGENCE</small></span></a>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Dashboard sections">
          <a href="#overview" className="nav-link nav-primary"><Icon name="grid"/> Overview</a>
          <a href="#map" className="nav-link"><Icon name="globe"/> Global map</a>
          <a href="#trends" className="nav-link"><Icon name="chart"/> Trends</a>
          <a href="#countries" className="nav-link"><Icon name="table"/> Countries</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="source-card"><span className="source-icon"><Icon name="info" size={18}/></span><strong>Know your data.</strong><p>COVID-19 reports from disease.sh. Reporting frequency varies by region.</p><a href="https://disease.sh/" target="_blank" rel="noreferrer">Data source <Icon name="arrow" size={14}/></a></div>
          <div className="sidebar-foot">COVID TRACXKER <span>v2.0</span></div>
        </div>
      </aside>
      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb">Dashboard <span>/</span> <strong>Overview</strong></div><div className="top-actions"><span className="reporting-tag"><i/> Reported data</span><button className="icon-button" title={dark ? 'Use light mode' : 'Use dark mode'} aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={() => setDark(!dark)}><Icon name={dark ? 'sun' : 'moon'}/></button><button className="icon-button" title="Refresh data" aria-label="Refresh data" onClick={() => setRefresh(v => v + 1)}><Icon name="refresh"/></button></div></header>
        <section className="intro"><div><div className="eyebrow"><span/> COVID-19 SURVEILLANCE</div><h1>Global health overview<span>.</span></h1><p>Explore reported COVID-19 statistics and historical trends around the world.</p></div><div className="region-control"><label htmlFor="region">REGION</label><div className="region-select"><Icon name="globe"/><select id="region" value={country} onChange={e => setCountry(e.target.value)}><option value={WORLD}>Worldwide</option>{[...countries].filter(c => c.countryInfo?.iso2).sort((a,b) => a.country.localeCompare(b.country)).map(c => <option key={c.countryInfo.iso2} value={c.countryInfo.iso2}>{c.country}</option>)}</select><Icon name="chevron" size={16}/></div></div></section>
        {(error || listError) && <div className="notice" role="alert"><Icon name="info"/><span>{[error,listError].filter(Boolean).join(' ')} No missing values are shown as zero.</span><button onClick={() => setRefresh(v=>v+1)}>Retry</button></div>}
        <div className="section-line"><h2>{region} statistics</h2><span><Icon name="clock" size={15}/>{loading ? 'Loading data…' : updated ? `Source updated ${updated.toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}` : 'Update date unavailable'}</span></div>
        <section className="stats-grid" aria-label="Select a statistic">{metrics.map(m => <InfoBox key={m.key} metric={m.key} title={m.title} icon={m.icon} value={stats?.[m.key]} today={stats?.[m.today]} active={casesType === m.key} onClick={() => setCasesType(m.key)} loading={loading}/>)}</section>
        <div className="visual-grid">
          <section className="panel map-panel" id="map"><div className="panel-heading"><div><div className="panel-kicker">GEOGRAPHIC DISTRIBUTION</div><h2>Global case map</h2><p>Explore country-level reported {casesType}.</p></div><span className={`metric-pill ${casesType}`}><i/>{metric.title}</span></div><Map countries={countries} casesType={casesType} center={center} zoom={country === WORLD ? 2 : 4} dark={dark}/><div className="panel-foot"><span className="map-legend"><i className={casesType}/> Larger circles indicate higher totals</span><span>{listLoading ? 'Loading…' : `${countries.length} locations`}</span></div></section>
          <section className="panel trend-panel" id="trends"><div className="panel-heading trend-heading"><div><div className="panel-kicker">HISTORICAL REPORTING</div><h2>Daily trends</h2><p>{region} · {metric.title}</p></div><div className="range-control" aria-label="Chart date range">{[30,90,120].map(n => <button key={n} aria-pressed={range===n} className={range===n?'selected':''} onClick={()=>setRange(n)}>{n}D</button>)}</div></div><LineGraph casesType={casesType} country={country} range={range} refresh={refresh} dark={dark}/><div className="panel-foot"><span><Icon name="info" size={15}/> Daily change in cumulative reports</span></div></section>
        </div>
        <section className="panel table-panel" id="countries"><div className="panel-heading"><div><div className="panel-kicker">COUNTRY BREAKDOWN</div><h2>Cases by country</h2><p>Compare reported statistics across {listLoading ? 'countries' : `${full(countries.length)} countries and territories`}.</p></div><span className="count-chip"><Icon name="globe" size={16}/> Global directory</span></div><TableS countries={countries} onSelect={setCountry} loading={listLoading} error={listError}/></section>
        <footer className="footer"><span>© COVID Tracxker · Built for data exploration.</span><span>Source: <a href="https://disease.sh/" target="_blank" rel="noreferrer">disease.sh</a> · Not a real-time surveillance feed.</span></footer>
      </main>
    </div>
  );
}
export default App;

import React from 'react';
import { Circle, Popup } from 'react-leaflet';
export const metricColors = {cases:'#6568e8', recovered:'#13a989', deaths:'#e56b80'};
export const sortData = data => [...data].sort((a,b)=>(b.cases??0)-(a.cases??0));
export const prettyPrintStat = n => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US') : '—';
export const showDataOnMap = (data, casesType='cases') => data.filter(c => Number.isFinite(c.countryInfo?.lat) && Number.isFinite(c.countryInfo?.long) && Number.isFinite(c[casesType]) && c[casesType]>0).map(country => <Circle key={country.country} center={[country.countryInfo.lat,country.countryInfo.long]} pathOptions={{color:metricColors[casesType],fillColor:metricColors[casesType],fillOpacity:0.28,weight:1.4}} radius={Math.sqrt(country[casesType])*60}>
  <Popup><div className="info-container"><div className="popup-heading">{country.countryInfo.flag && <img src={country.countryInfo.flag} alt=""/>}<strong>{country.country}</strong></div>{['cases','recovered','deaths'].map(k=><div key={k} className="popup-row"><span>{k[0].toUpperCase()+k.slice(1)}</span><b>{prettyPrintStat(country[k])}</b></div>)}</div></Popup>
</Circle>);

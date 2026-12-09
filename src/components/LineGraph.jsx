import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
import { metricColors } from '../util';
import Icon from '../icons';
const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
export default function LineGraph({casesType='cases',country='worldwide',range=90,refresh=0,dark=false}) {
  const [points,setPoints] = useState([]);
  const [status,setStatus] = useState('loading');
  useEffect(()=>{
    const controller = new AbortController();
    setStatus('loading'); setPoints([]);
    const region = country==='worldwide'?'all':encodeURIComponent(country);
    fetch(`https://disease.sh/v3/covid-19/historical/${region}?lastdays=${range+1}`,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Historical data unavailable');return r.json();}).then(data=>{
      const series=(data.timeline||data)[casesType];
      if(!series || typeof series !== 'object') throw new Error('Missing historical series');
      const entries=Object.entries(series).filter(([date,v])=>Number.isFinite(v)&&Number.isFinite(new Date(date).getTime())).sort((a,b)=>new Date(a[0])-new Date(b[0]));
      const values=entries.slice(1).map(([date,v],i)=>({date,value:v-entries[i][1]}));
      setPoints(values);setStatus(values.length?'ready':'empty');
    }).catch(e=>{if(e.name!=='AbortError')setStatus('error');});
    return ()=>controller.abort();
  },[casesType,country,range,refresh]);
  const color=metricColors[casesType];
  return <div className="chart-body">{status==='ready'?<><div className="chart-summary"><strong>{compact.format(points.reduce((sum,p)=>sum+p.value,0))}</strong><span>net change across reported period</span></div><div className="chart-canvas"><Line data={{labels:points.map(p=>p.date),datasets:[{label:casesType,data:points.map(p=>p.value),borderColor:color,backgroundColor:ctx=>{const chart=ctx.chart;const area=chart.chartArea;if(!area)return color+'20';const g=chart.ctx.createLinearGradient(0,area.top,0,area.bottom);g.addColorStop(0,color+'42');g.addColorStop(1,color+'03');return g;},fill:true,tension:0.28,pointRadius:0,pointHoverRadius:4,borderWidth:2.2}]}} options={{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${casesType}: ${c.parsed.y.toLocaleString()}`}}},scales:{x:{grid:{display:false},border:{display:false},ticks:{color:dark?'#a0abc4':'#758199',maxTicksLimit:5,maxRotation:0}},y:{grid:{color:dark?'#27334b':'#edf0f5'},border:{display:false},ticks:{color:dark?'#a0abc4':'#758199',maxTicksLimit:5,callback:v=>compact.format(v)}}}}}/></div><div className="chart-dates">{points[0].date} – {points[points.length-1].date}</div></>:<div className="empty-chart"><Icon name="chart" size={28}/><strong>{status==='loading'?'Loading historical data…':status==='empty'?'No historical records':'Historical data unavailable'}</strong><span>{status==='loading'?'Fetching reported figures.':'Try another region or date range.'}</span></div>}</div>;
}

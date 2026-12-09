import React from 'react';
import Icon from '../icons';
import './InfoBox.css';
const fmt = n => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US') : '—';
export default function InfoBox({title, metric, icon, value, today, active, onClick, loading}) {
  return <button type="button" className={`stat-card ${metric} ${active ? 'active' : ''}`} onClick={onClick} aria-pressed={active}>
    <div className="stat-top"><span className="stat-icon"><Icon name={icon} size={22}/></span><span className="stat-selection">{active ? 'Selected' : 'View metric'} <Icon name="arrow" size={14}/></span></div>
    <span className="stat-label">{title}</span>
    <strong className="stat-value">{loading ? '…' : fmt(value)}</strong>
    <div className="stat-bottom"><span className="daily-value">{loading ? '…' : typeof today === 'number' && Number.isFinite(today) ? `${today > 0 ? '+' : ''}${fmt(today)}` : '—'}</span><span>reported today</span></div>
  </button>;
}

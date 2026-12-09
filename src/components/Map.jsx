import React, { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import './Map.css';
import { showDataOnMap } from '../util';
function View({center, zoom}) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [map, center, zoom]);
  useEffect(() => { if (typeof ResizeObserver === 'undefined') return; const observer = new ResizeObserver(() => map.invalidateSize()); observer.observe(map.getContainer()); return () => observer.disconnect(); }, [map]);
  return null;
}
export default function Map({countries, casesType, center, zoom, dark}) {
  return <div className={`map ${dark?'map-dark':''}`}><MapContainer center={center} zoom={zoom} minZoom={2} scrollWheelZoom={false} worldCopyJump>
    <TileLayer url={`https://{s}.basemaps.cartocdn.com/${dark?'dark_all':'light_all'}/{z}/{x}/{y}{r}.png`} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'/>
    <View center={center} zoom={zoom}/>{showDataOnMap(countries,casesType)}
  </MapContainer></div>;
}

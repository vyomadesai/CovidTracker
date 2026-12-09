# COVID Tracxker · 2.0

A redesigned React dashboard for exploring reported COVID-19 statistics. The original React 18, TypeScript, Create React App, Chart.js and Leaflet architecture is retained.

## Run locally

```bash
npm ci
npm start
```

Open http://localhost:3000. For a production bundle, run `npm run build`. Node.js 18 or 20 LTS is recommended for the existing Create React App toolchain.

## Features

- Responsive dashboard with light and dark themes (saved locally).
- Worldwide and country-specific totals and daily reported figures.
- Select cases, recoveries or deaths to update the geographic map and historical chart.
- Daily historical changes for 30, 90 or 120 reported days, where available.
- Searchable, sortable, paginated country table with flags and country selection.
- Data refresh, loading, missing-data and error states.

## Data

The existing disease.sh COVID-19 API supplies figures. This is reported historical data and may be stale, incomplete or unavailable; it is not a real-time surveillance feed. No sample statistics are silently substituted. The update date reflects the API's timestamp. Daily chart values are differences in cumulative totals; negative corrections are preserved. Historical recoveries may not be available. Map tiles are supplied by CARTO and OpenStreetMap. Internet access is required for the API, flags and map tiles.

## Structure

- `src/App.tsx`: dashboard and region/API state
- `src/components/InfoBox.jsx`: metric cards
- `src/components/Map.jsx`: interactive map
- `src/components/LineGraph.jsx`: historical chart
- `src/components/Table.jsx`: country directory
- `src/index.css`, `src/App.css`, and component CSS: responsive visual system

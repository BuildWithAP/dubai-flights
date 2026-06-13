# ✈ Flights Above Dubai — Live

A tiny, zero-backend web app that shows live aircraft flying over Dubai on a map.
Built as a quick demo of agentic AI (the whole thing — code, repo, and deploy — was
generated and shipped by an AI agent).

## Live demo

Once GitHub Pages is enabled, it's served at the Pages URL for this repo.

## How it works

- **Map:** [Leaflet](https://leafletjs.com/) with CartoDB dark tiles. No API key.
- **Data:** the [airplanes.live](https://airplanes.live) community ADS-B API.
  Every ~8 seconds the browser queries live aircraft within 250 nm of Dubai and
  draws a rotated plane marker for each one. This API allows direct browser
  access (CORS), so no proxy or server is needed.
- **No backend, no build step, no secrets** — three static files (`index.html`,
  `style.css`, `app.js`). That's why it can run straight off GitHub Pages.

Click any plane for callsign, origin country, altitude, speed, heading, and climb rate.

## Run locally

Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Notes

- Coverage depends on community ADS-B receivers, so very low-altitude or remote
  traffic may not appear. The map shows everything currently reported.
- Adjust `CENTER` / `RADIUS_NM` in `app.js` to watch a different region.

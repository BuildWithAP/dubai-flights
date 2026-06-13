# ✈ Flights Above Dubai — Live

A tiny, zero-backend web app that shows live aircraft flying over Dubai on a map.
Built as a quick demo of agentic AI (the whole thing — code, repo, and deploy — was
generated and shipped by an AI agent).

## Live demo

Once GitHub Pages is enabled, it's served at the Pages URL for this repo.

## How it works

- **Map:** [Leaflet](https://leafletjs.com/) with CartoDB dark tiles. No API key.
- **Data:** the [OpenSky Network](https://opensky-network.org) public REST API.
  Every ~12 seconds the browser queries live aircraft *state vectors* inside a
  bounding box around Dubai and draws a rotated plane marker for each one.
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

- OpenSky's anonymous API is rate-limited. If you see "Data unavailable", it's
  usually the rate limit — it recovers on the next refresh. For heavier use, add
  free OpenSky credentials.
- Adjust the `BBOX` constant in `app.js` to watch a different region.

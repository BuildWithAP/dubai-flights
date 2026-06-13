// Flights Above Dubai — live aircraft map.
// Data: OpenSky Network public REST API (anonymous, no key).

// Bounding box around Dubai (a little wide, to catch traffic on approach/departure).
const BBOX = { lamin: 24.0, lamax: 26.2, lomin: 54.0, lomax: 56.6 };
const DUBAI = [25.2048, 55.2708];
const REFRESH_MS = 12000; // OpenSky anonymous is rate-limited; ~12s is comfortable.

const map = L.map("map", { zoomControl: true, attributionControl: false }).setView(DUBAI, 9);

L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  maxZoom: 19,
}).addTo(map);

// One reusable layer for all plane markers.
const markers = new Map(); // icao24 -> L.marker

const els = {
  count: document.getElementById("count"),
  updated: document.getElementById("updated"),
  status: document.getElementById("status"),
};

function setStatus(text, cls) {
  els.status.textContent = text;
  els.status.className = "status" + (cls ? " " + cls : "");
}

function planeIcon(heading) {
  // SVG plane pointing "up" (north); rotate by true track.
  const rot = Number.isFinite(heading) ? heading : 0;
  const svg = `
    <svg class="plane-icon" width="26" height="26" viewBox="0 0 24 24"
         style="transform: rotate(${rot}deg)" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4dd0e1" stroke="#0a0e1a" stroke-width="0.6"
        d="M12 2 L13.2 9 L21 13 L21 15 L13.2 12.8 L13 19 L16 21 L16 22 L12 21 L8 22 L8 21 L11 19 L10.8 12.8 L3 15 L3 13 L10.8 9 Z"/>
    </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [26, 26], iconAnchor: [13, 13] });
}

function fmt(v, unit, mult = 1) {
  if (v === null || v === undefined) return "—";
  return Math.round(v * mult) + unit;
}

function popupHtml(s) {
  const callsign = (s.callsign || "").trim() || s.icao24.toUpperCase();
  return `
    <div class="popup">
      <b>${callsign}</b>
      <div class="row">From: <span>${s.origin_country || "—"}</span></div>
      <div class="row">Altitude: <span>${fmt(s.baro_altitude, " m")}</span></div>
      <div class="row">Speed: <span>${fmt(s.velocity, " km/h", 3.6)}</span></div>
      <div class="row">Heading: <span>${fmt(s.true_track, "°")}</span></div>
      <div class="row">Vertical: <span>${fmt(s.vertical_rate, " m/s")}</span></div>
    </div>`;
}

// OpenSky returns states as positional arrays; map the fields we use.
function parseState(a) {
  return {
    icao24: a[0],
    callsign: a[1],
    origin_country: a[2],
    longitude: a[5],
    latitude: a[6],
    baro_altitude: a[7],
    on_ground: a[8],
    velocity: a[9],
    true_track: a[10],
    vertical_rate: a[11],
  };
}

async function refresh() {
  const url = `https://opensky-network.org/api/states/all?lamin=${BBOX.lamin}&lomin=${BBOX.lomin}&lamax=${BBOX.lamax}&lomax=${BBOX.lomax}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const states = (data.states || []).map(parseState).filter((s) => s.latitude && s.longitude);

    const seen = new Set();
    for (const s of states) {
      seen.add(s.icao24);
      const pos = [s.latitude, s.longitude];
      let m = markers.get(s.icao24);
      if (m) {
        m.setLatLng(pos);
        m.setIcon(planeIcon(s.true_track));
        m.getPopup().setContent(popupHtml(s));
      } else {
        m = L.marker(pos, { icon: planeIcon(s.true_track) }).bindPopup(popupHtml(s));
        m.addTo(map);
        markers.set(s.icao24, m);
      }
    }
    // Remove planes that left the box.
    for (const [id, m] of markers) {
      if (!seen.has(id)) { map.removeLayer(m); markers.delete(id); }
    }

    els.count.textContent = states.length;
    els.updated.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setStatus("Live", "live");
  } catch (err) {
    console.error(err);
    setStatus("Data unavailable (rate limit?) — retrying…", "error");
  }
}

refresh();
setInterval(refresh, REFRESH_MS);

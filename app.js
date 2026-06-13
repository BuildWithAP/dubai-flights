// Flights Above Dubai — live aircraft map.
// Data: airplanes.live community ADS-B API (free, no key, browser-CORS enabled).

const DUBAI = [25.2048, 55.2708];
const CENTER = { lat: 25.25, lon: 55.36 };
const RADIUS_NM = 250; // airplanes.live max; covers the whole UAE region.
const REFRESH_MS = 8000;
const API = `https://api.airplanes.live/v2/point/${CENTER.lat}/${CENTER.lon}/${RADIUS_NM}`;

const map = L.map("map", { zoomControl: true, attributionControl: false }).setView(DUBAI, 9);

L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  maxZoom: 19,
}).addTo(map);

const markers = new Map(); // hex -> L.marker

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
  const rot = Number.isFinite(heading) ? heading : 0;
  const svg = `
    <svg class="plane-icon" width="26" height="26" viewBox="0 0 24 24"
         style="transform: rotate(${rot}deg)" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4dd0e1" stroke="#0a0e1a" stroke-width="0.6"
        d="M12 2 L13.2 9 L21 13 L21 15 L13.2 12.8 L13 19 L16 21 L16 22 L12 21 L8 22 L8 21 L11 19 L10.8 12.8 L3 15 L3 13 L10.8 9 Z"/>
    </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [26, 26], iconAnchor: [13, 13] });
}

function altText(a) {
  if (a.alt_baro === "ground") return "On ground";
  if (Number.isFinite(a.alt_baro)) return Math.round(a.alt_baro).toLocaleString() + " ft";
  return "—";
}

function num(v, unit, round = 0) {
  if (!Number.isFinite(v)) return "—";
  return (round ? v.toFixed(round) : Math.round(v).toLocaleString()) + unit;
}

function popupHtml(a) {
  const callsign = (a.flight || "").trim() || (a.r || "").trim() || a.hex.toUpperCase();
  return `
    <div class="popup">
      <b>${callsign}</b>
      <div class="row">Aircraft: <span>${a.t || "—"}${a.r ? " · " + a.r : ""}</span></div>
      <div class="row">Altitude: <span>${altText(a)}</span></div>
      <div class="row">Speed: <span>${num(a.gs, " kt")}</span></div>
      <div class="row">Heading: <span>${num(a.track, "°")}</span></div>
      <div class="row">Vertical: <span>${num(a.baro_rate, " ft/min")}</span></div>
    </div>`;
}

async function refresh() {
  try {
    const res = await fetch(API, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const aircraft = (data.ac || []).filter(
      (a) => Number.isFinite(a.lat) && Number.isFinite(a.lon)
    );

    const seen = new Set();
    for (const a of aircraft) {
      seen.add(a.hex);
      const pos = [a.lat, a.lon];
      let m = markers.get(a.hex);
      if (m) {
        m.setLatLng(pos);
        m.setIcon(planeIcon(a.track));
        m.getPopup().setContent(popupHtml(a));
      } else {
        m = L.marker(pos, { icon: planeIcon(a.track) }).bindPopup(popupHtml(a));
        m.addTo(map);
        markers.set(a.hex, m);
      }
    }
    for (const [id, m] of markers) {
      if (!seen.has(id)) { map.removeLayer(m); markers.delete(id); }
    }

    els.count.textContent = aircraft.length;
    els.updated.textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    setStatus("Live", "live");
  } catch (err) {
    console.error(err);
    setStatus("Connection hiccup — retrying…", "error");
  }
}

refresh();
setInterval(refresh, REFRESH_MS);

// WeatherNow — Vanilla JS app using OpenWeatherMap
// 1) Put your key below (or in .env when deploying).
// Get a free key: https://openweathermap.org/api
const API_KEY = "f6e80dd89302ac289c68840883debc89";

const els = {
  form: document.getElementById("search-form"),
  input: document.getElementById("city-input"),
  searchBtn: document.getElementById("search-btn"),
  geoBtn: document.getElementById("geo-btn"),
  unitToggle: document.getElementById("unit-toggle"),
  unitLabel: document.getElementById("unit-label"),
  current: document.getElementById("current-content"),
  forecastGrid: document.getElementById("forecast-grid"),
  updatedAt: document.getElementById("updated-at"),
  backToTop: document.getElementById("back-to-top"),
};

// app state
let units = "metric"; // 'metric' or 'imperial'
let lastQuery = "Delhi";

function iconUrl(code){ return `https://openweathermap.org/img/wn/${code}@2x.png`; }
function fmtTemp(t){ return `${Math.round(t)}°${units === "metric" ? "C" : "F"}`; }
function fmtTime(ts){
  const d = new Date(ts * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function titleCase(s){ return s.replace(/\b\w/g, c => c.toUpperCase()); }

async function fetchJSON(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Current weather by city or coords
async function getCurrent({ q, lat, lon }){
  const base = "https://api.openweathermap.org/data/2.5/weather";
  const query = q ? `q=${encodeURIComponent(q)}` : `lat=${lat}&lon=${lon}`;
  const url = `${base}?${query}&appid=${API_KEY}&units=${units}`;
  return fetchJSON(url);
}

async function getForecast({ q, lat, lon }){
  const base = "https://api.openweathermap.org/data/2.5/forecast";
  const query = q ? `q=${encodeURIComponent(q)}` : `lat=${lat}&lon=${lon}`;
  const url = `${base}?${query}&appid=${API_KEY}&units=${units}`;
  return fetchJSON(url);
}

// Reduce 3‑hourly forecast to daily hi/lo around midday icon
function reduceForecast(list){
  const dayMap = new Map();
  for(const item of list){
    const d = new Date(item.dt * 1000);
    const key = d.toLocaleDateString(undefined, { weekday: 'short' });
    const hi = Math.max(item.main.temp_max, dayMap.get(key)?.hi ?? -Infinity);
    const lo = Math.min(item.main.temp_min, dayMap.get(key)?.lo ?? Infinity);
    // choose the icon closest to 12:00
    const hours = d.getHours();
    const dist = Math.abs(12 - hours);
    const prev = dayMap.get(key);
    const icon = (!prev || dist < prev.dist) ? item.weather[0].icon : prev.icon;
    dayMap.set(key, { hi, lo, icon, dist });
  }
  // return next 5 unique days
  return Array.from(dayMap.entries()).slice(0,5).map(([day, obj]) => ({ day, ...obj }));
}

function renderCurrent(data){
  const { name, sys, weather, main, wind } = data;
  const w = weather[0];
  const html = `
    <div class="current-left">
      <img class="icon" alt="${w.description}" src="${iconUrl(w.icon)}" />
      <div>
        <div class="current-temp">${fmtTemp(main.temp)}</div>
        <div class="muted">${titleCase(w.description)}</div>
        <div class="badge">${name}, ${sys.country}</div>
      </div>
    </div>
    <div class="current-meta kv">
      <div class="key">Feels like</div><div class="val">${fmtTemp(main.feels_like)}</div>
      <div class="key">Humidity</div><div class="val">${main.humidity}%</div>
      <div class="key">Pressure</div><div class="val">${main.pressure} hPa</div>
      <div class="key">Wind</div><div class="val">${Math.round(wind.speed)} ${units === "metric" ? "m/s" : "mph"}</div>
      <div class="key">Min / Max</div><div class="val">${fmtTemp(main.temp_min)} / ${fmtTemp(main.temp_max)}</div>
    </div>
  `;
  els.current.innerHTML = html;
  els.updatedAt.textContent = new Date().toLocaleString();
}

function renderForecast(days){
  els.forecastGrid.innerHTML = days.map(d => `
    <div class="day">
      <h3>${d.day}</h3>
      <img class="small-icon" alt="" src="${iconUrl(d.icon)}" />
      <div class="hi">${fmtTemp(d.hi)}</div>
      <div class="lo">${fmtTemp(d.lo)}</div>
    </div>
  `).join("");
}

async function search(query){
  try{
    els.searchBtn.disabled = true;
    els.input.disabled = true;
    els.current.innerHTML = '<div class="skeleton big"></div>';
    els.forecastGrid.innerHTML = '<div class="skeleton"></div>'.repeat(5);
    const [cur, fc] = await Promise.all([
      getCurrent(query),
      getForecast(query)
    ]);
    renderCurrent(cur);
    renderForecast(reduceForecast(fc.list));
  }catch(err){
    console.error(err);
    els.current.innerHTML = `<div class="badge">City not found or API error.</div>`;
    els.forecastGrid.innerHTML = "";
  }finally{
    els.searchBtn.disabled = false;
    els.input.disabled = false;
  }
}

// events
els.form.addEventListener("submit", e => {
  e.preventDefault();
  const q = els.input.value.trim();
  if(!q) return;
  lastQuery = q;
  search({ q });
});

els.geoBtn.addEventListener("click", () => {
  if(!navigator.geolocation){
    alert("Geolocation not supported by your browser.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude: lat, longitude: lon } = pos.coords;
      lastQuery = null;
      search({ lat, lon });
    },
    err => alert("Unable to retrieve your location.")
  );
});

els.unitToggle.addEventListener("change", () => {
  units = els.unitToggle.checked ? "imperial" : "metric";
  els.unitLabel.textContent = units === "metric" ? "°C" : "°F";
  // re-run last search
  if(lastQuery){ search({ q: lastQuery }); }
  else {
    // Try to read current city from DOM badge
    const badge = document.querySelector(".badge");
    if(badge){
      const city = badge.textContent.split(",")[0];
      search({ q: city });
    }
  }
});

// Back to top button
const backBtn = els.backToTop;
window.addEventListener("scroll", () => {
  if(window.scrollY > 300) backBtn.classList.add("show");
  else backBtn.classList.remove("show");
});
backBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// initial load
search({ q: lastQuery });

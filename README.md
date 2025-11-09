# WeatherNow — Weather Forecast Web App

A simple, clean web app that fetches **real‑time weather** using the **OpenWeatherMap API**.  
Built with **HTML, CSS, and Vanilla JavaScript** — no frameworks.

## Features
- Search by **city name** or use **current location** (Geolocation).
- Toggle **°C / °F**.
- Current weather: temperature, feels like, humidity, pressure, wind, min/max.
- **5‑day forecast** (daily high/low with icon).
- Loading skeletons, graceful error handling, and responsive UI.
- Back‑to‑Top button.

## Quick Start
1. Open `app.js` and replace:
   ```js
   const API_KEY = "YOUR_OPENWEATHER_API_KEY";
   ```
   with your actual key from https://openweathermap.org/api

2. Open `index.html` in your browser (double‑click) — it works from file system.

3. (Optional) Use a local server for better geolocation support:
   ```bash
   # any of these work
   npx http-server .
   python -m http.server 8080
   ```

## Folder Structure
```
weather-forecast-web-app/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Notes
- Free plan rate limits apply. If you hit errors, wait and try again.
- Forecast is reduced from 3‑hourly data to daily hi/lo (taking icon closest to noon).
- The UI is self‑contained — no external CSS frameworks.

Good luck with your submission! 🎉

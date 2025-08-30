# 🌍 Meteorite Landings & Wheat Yield Map (1961–2013)

## 📖 Overview
This project visualizes the relationship between **global meteorite landings** and **wheat yields** between 1961–2013.  
It combines:
- A **choropleth map** showing wheat yields per country  
- **Clustered meteorite markers** for impact locations  
- A **year slider** to dynamically explore changes  

---

## ⚙️ Setup Instructions
1. Clone or download this repository.  
2. Place the following CSV files in the project root:  
   - `wheat-yield.csv`  
   - `meteorite-landings.csv`  
3. Open `index.html` in a modern browser (Chrome, Firefox, Edge).  
4. Ensure internet connection is available (for Leaflet & GeoJSON fetch).  

Optional: Host using a local server (`python -m http.server`) to avoid browser restrictions on CSV loading.  

---

## 📌 Dependencies & Versions
- **Leaflet.js**: `1.9.4` (for interactive maps)  
- **Leaflet.markercluster**: Latest (for marker clustering)  
- **PapaParse.js**: `5.4.1` (for CSV parsing)  
- **Browser requirements**: Must support ES6 and Fetch API  

---

## 📊 Data Sources & Licenses
- **Meteorite Landings**: NASA Open Data (CC0 License)  
- **Wheat Yield Data**: Our World in Data (CC BY 4.0)  
- **Country Boundaries**: [world.geo.json](https://github.com/johan/world.geo.json) (MIT License)  

---

## 💻 API Documentation

### Functions
- `showError(message)` → Displays user-friendly error and logs debug info.  
- `loadMeteorites()` → Loads meteorite dataset using PapaParse.  
- `loadGeoJSON()` → Fetches and renders world boundaries.  
- `getYield(country, year)` → Returns wheat yield or `null`.  
- `updateMarkers(year)` → Plots meteorite landings for given year.  
- `updateChoropleth(year)` → Updates choropleth based on selected year.  
- `addLegend()` → Adds wheat yield legend to map.  

### Events
- `yearSlider.input` → Updates map when user changes year.  
- `mousedown/mousemove/mouseup` → Makes controls draggable.  

---

## 🛠️ Design Decisions
- **Leaflet over D3 for mapping** → Easier handling of interactive layers.  
- **PapaParse for CSVs** → Robust parsing, handles malformed rows.  
- **Clustered markers** → Prevents overplotting when many meteorites are in one region.  
- **Choropleth with N/A fallback** → Ensures countries without data don’t break map.  
- **Error handling** → Alerts for user + console logs for developers.  

---

## ⚠️ Known Limitations
- CSV and GeoJSON must be accessible online or via local server.  
- Some countries may not perfectly match yield dataset (naming mismatches).  
- Large datasets can still cause performance issues in very old browsers.  
- No offline support — requires internet for map tiles & GeoJSON.  

---



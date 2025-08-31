# 🌍 Meteorite Landings & Wheat Yield Map (1961–2013)

An interactive map visualization built with **Leaflet.js**, **PapaParse**, and **MarkerCluster**, showing the relationship between **global wheat yields** and **meteorite landings** from 1961 to 2013.  
Users can explore the dataset through sliders, a draggable storytelling panel, and time-based animations.

---

## ⚙️ Setup Instructions

### ✅ Browser Requirements
- Recommended:
  - **Google Chrome (v90+)**
  - **Mozilla Firefox (v88+)**
  - **Microsoft Edge (v90+)**
- Works on Safari, though draggable panels may feel slightly laggy.

### ▶️ Running Locally
Because CSV files are loaded via `fetch()`/`Papa.parse`, you must run from a **local server**.  

Using Python:
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Then open:  
👉 `http://localhost:8000/index.html`

---

## 📂 File Structure

```
project/
│── index.html              # Main HTML entry point
│── style.css               # All styles for layout, map, panels, legend
│── script.js               # All JavaScript (Leaflet map, storytelling, slider, timeline)
│── wheat-yield.csv         # Wheat yield data (1961–2013)
│── meteorite-landings.csv  # NASA meteorite landings dataset
│── README.md               # Documentation
```

### File Purposes
- **index.html** → Links everything together (CSS, JS, datasets).  
- **style.css** → Styling for map, draggable controls, story panel, and legend.  
- **script.js** → All visualization logic (map rendering, markers, timeline, storytelling).  
- **wheat-yield.csv** → Wheat yields per country, tonnes per hectare.  
- **meteorite-landings.csv** → Meteorite landings with lat/long, year, and mass.  
- **world.geo.json** (fetched online) → Country boundaries.  

---

## 🎮 Usage Guide

- **Year Slider** → Adjusts map to selected year.  
- **Story Panel** (draggable):
  - *Introduction* – overview of dataset
  - *Focus on USA/Europe/India* – fly-to view
  - *Play Timeline* – animate 1961–2013
  - *Conclusion* – wrap-up  
- **Choropleth Map** → Shows wheat yields by country.  
- **Meteorite Markers** → Click for name, year, and mass.  
- **Legend** → Explains wheat yield color coding.  

---

## 📊 Data Sources

1. **Wheat Yield Data**  
   - [Our World in Data / FAO](https://ourworldindata.org/crop-yields)  
   - License: Creative Commons BY  

2. **Meteorite Landings**  
   - [NASA Open Data Portal](https://data.nasa.gov/Space-Science/Meteorite-Landings/gh4g-9sfh)  
   - License: Public Domain (US Government Work)  

3. **World Boundaries (GeoJSON)**  
   - [Johan’s World GeoJSON](https://github.com/johan/world.geo.json)  
   - License: MIT  

---

## ⚠️ Known Issues

- Timeline animation can be slow on lower-end devices.  
- Some missing yield data shown as **N/A**.  
- Meteorite dataset has missing/incomplete mass values.  
- Safari may show slight lag in dragging story/controls panels.  

// Utility function to show errors in console and alert box
function showError(message) {
  console.error(message);
  alert("⚠️ " + message);
}

// Initialize Leaflet map centered at [20, 0] (Africa) with zoom level 2
var map = L.map('map').setView([20, 0], 2);

// Add OpenStreetMap basemap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Custom marker icon without a shadow
const noShadowIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [25, 41],       // size of the icon
  iconAnchor: [12, 41],     // anchor point of the icon
  popupAnchor: [1, -34],    // point where popup opens relative to icon
  shadowUrl: null           // no shadow
});

// Global variables for storing data
let meteorites = [];      // meteorite data
let markerCluster;        // marker cluster group
let wheatData = {};       // wheat yield data
let geojsonLayer;         // world country polygons

// --- Load Wheat Yield Data ---
Papa.parse('wheat-yield.csv', {
  download: true,
  header: true,
  dynamicTyping: true,
  complete: function(results) {
    // Parse each row of wheat dataset
    results.data.forEach(row => {
      if (!row.Entity || !row.Year || !row['Wheat yield']) return; // skip invalid rows
      let country = row.Entity.trim();
      let year = parseInt(row.Year);
      let yieldVal = parseFloat(row['Wheat yield']);
      // Store in wheatData[country][year]
      if (!wheatData[country]) wheatData[country] = {};
      wheatData[country][year] = yieldVal;
    });
    loadMeteorites(); // After wheat data, load meteorite data
  }
});

// --- Load Meteorite Data ---
function loadMeteorites() {
  Papa.parse('meteorite-landings.csv', {
    download: true,
    header: true,
    dynamicTyping: true,
    complete: function(results) {
      // Keep only valid rows with year + lat/long within 1961–2013
      meteorites = results.data.filter(row => {
        let year = parseInt(row.year);
        return year >= 1961 && year <= 2013 &&
                row.reclat && row.reclong &&
                !isNaN(row.reclat) && !isNaN(row.reclong);
      });
      loadGeoJSON(); // After meteorites, load map polygons
    }
  });
}

// --- Load GeoJSON world boundaries ---
function loadGeoJSON() {
  fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
    .then(res => res.json())
    .then(geojson => {
      // Add countries to map with style + popup interaction
      geojsonLayer = L.geoJson(geojson, {
        style: styleCountry,
        onEachFeature: onEachCountry
      }).addTo(map);
      // Initialize first view with year 1961
      updateMarkers(1961);
      updateChoropleth(1961);
    });
}

// Lookup wheat yield for a given country and year
function getYield(country, year) {
  if (wheatData[country] && wheatData[country][year]) {
    return wheatData[country][year];
  }
  return null;
}

// Map yield value → color
function getColor(d) {
  return d == null ? '#ccc' :
          d > 6 ? '#006837' :
          d > 5 ? '#31a354' :
          d > 4 ? '#78c679' :
          d > 3 ? '#c2e699' :
          d > 2 ? '#ffffcc' :
          d > 1 ? '#fee08b' :
          d > 0.5 ? '#fc8d59' :
          '#d73027';
}

// Define country style for choropleth
function styleCountry(feature) {
  let country = feature.properties.name;
  let year = parseInt(yearSlider.value);
  let yieldVal = getYield(country, year);
  return {
    fillColor: getColor(yieldVal), // fill based on yield
    weight: 1,
    opacity: 1,
    color: '#555',
    fillOpacity: 0.7
  };
}

// Update choropleth colors + popups for selected year
function updateChoropleth(year) {
  geojsonLayer.eachLayer(function(layer) {
    let country = layer.feature.properties.name;
    let yieldVal = getYield(country, year);
    layer.setStyle({ fillColor: getColor(yieldVal) });
    let popupContent = `<strong>${country}</strong><br>Wheat yield (${year}): ${yieldVal !== null ? yieldVal.toFixed(2) : 'N/A'} t/ha`;
    layer.bindPopup(popupContent);
  });
}

// Add popup for each country polygon
function onEachCountry(feature, layer) {
  let country = feature.properties.name;
  let year = parseInt(yearSlider.value);
  let yieldVal = getYield(country, year);
  let popupContent = `<strong>${country}</strong><br>Wheat yield (${year}): ${yieldVal !== null ? yieldVal.toFixed(2) : 'N/A'} t/ha`;
  layer.bindPopup(popupContent);
}

// Update meteorite markers for selected year
function updateMarkers(year) {
  if (markerCluster) map.removeLayer(markerCluster); // clear old markers
  markerCluster = L.markerClusterGroup();
  let filtered = meteorites.filter(row => parseInt(row.year) === year);
  filtered.forEach(row => {
    let marker = L.marker([row.reclat, row.reclong], { icon: noShadowIcon })
      .bindPopup(`<strong>${row.name}</strong><br>Year: ${row.year}<br>Mass: ${row.mass || 'N/A'}`);
    markerCluster.addLayer(marker);
  });
  map.addLayer(markerCluster);
}

// --- Slider Controls ---
const yearSlider = document.getElementById('yearSlider');
const yearLabel = document.getElementById('yearLabel');
yearSlider.addEventListener('input', function() {
  let year = parseInt(this.value);
  yearLabel.textContent = year;
  updateMarkers(year);
  updateChoropleth(year);
});

// --- Drag & Drop Controls for panels ---
function makeDraggable(el) {
  let isDragging = false, offsetX = 0, offsetY = 0;
  el.addEventListener('mousedown', function(e) {
    if (e.target.tagName === "INPUT") return; // don’t drag slider itself
    isDragging = true;
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    el.style.transition = 'none';
  });
  document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;
    let x = e.clientX - offsetX;
    let y = e.clientY - offsetY;
    // keep panel inside screen bounds
    x = Math.max(0, Math.min(window.innerWidth - el.offsetWidth, x));
    y = Math.max(0, Math.min(window.innerHeight - el.offsetHeight, y));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.transform = 'none';
  });
  document.addEventListener('mouseup', function() {
    isDragging = false;
    el.style.transition = '';
  });
}

makeDraggable(document.getElementById('controls'));
makeDraggable(document.getElementById('story'));

// --- Legend Control ---
function addLegend() {
  var legend = L.control({position: 'bottomright'});
  legend.onAdd = function (map) {
    var div = L.DomUtil.create('div', 'legend');
    div.innerHTML += '<b>Wheat yield (t/ha)</b><br>';
    // Add ranges with colored boxes
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(7) + ';"></span> >6<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(5.5) + ';"></span> 5–6<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(4.5) + ';"></span> 4–5<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(3.5) + ';"></span> 3–4<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(2.5) + ';"></span> 2–3<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(1.5) + ';"></span> 1–2<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(0.7) + ';"></span> 0.5–1<br>';
    div.innerHTML += '<span class="legend-square" style="background:' + getColor(0.1) + ';"></span> <0.5<br>';
    div.innerHTML += '<span class="legend-square" style="background:#ccc;"></span> N/A<br>';
    return div;
  };
  legend.addTo(map);
}
addLegend();

// --- Storytelling Functions (guided tour) ---
function storyIntro() {
  map.flyTo([20, 0], 2, { duration: 3 });
  yearSlider.value = 1961;
  yearLabel.textContent = 1961;
  updateMarkers(1961);
  updateChoropleth(1961);
  alert("Welcome! This map shows meteorite landings and wheat yields from 1961–2013.");
}

function focusUSA() {
  map.flyTo([37.8, -96], 4, { duration: 3 });
  yearSlider.value = 1975;
  yearLabel.textContent = 1975;
  updateMarkers(1975);
  updateChoropleth(1975);
}

function focusEurope() {
  map.flyTo([54, 15], 4, { duration: 3 });
  yearSlider.value = 1985;
  yearLabel.textContent = 1985;
  updateMarkers(1985);
  updateChoropleth(1985);
}

function focusIndia() {
  map.flyTo([22, 78], 5, { duration: 3 });
  yearSlider.value = 1995;
  yearLabel.textContent = 1995;
  updateMarkers(1995);
  updateChoropleth(1995);
}

// --- Timeline animation (Play/Pause) ---
let timelineInterval = null;
let currentYear = 1961;

function playTimeline() {
  // Toggle play/pause
  if (timelineInterval) {
    clearInterval(timelineInterval);
    timelineInterval = null;
    return;
  }

  currentYear = parseInt(yearSlider.value); // start at current slider year

  timelineInterval = setInterval(() => {
    if (currentYear > 2013) {
      clearInterval(timelineInterval);
      timelineInterval = null;
      return;
    }
    // Update UI + map each step
    yearSlider.value = currentYear;
    yearLabel.textContent = currentYear;
    updateMarkers(currentYear);
    updateChoropleth(currentYear);

    currentYear++;
  }, 800); // update every 0.8s
}

function endTour() {
  map.flyTo([20, 0], 2, { duration: 3 });
  alert("Conclusion: Wheat yields increased globally, while meteorite landings were scattered randomly.");
}

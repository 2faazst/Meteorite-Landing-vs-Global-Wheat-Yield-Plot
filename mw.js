function showError(message) {
      console.error(message);
      alert("⚠️ " + message);
    }

    // Initialize Leaflet map
    var map = L.map('map').setView([20, 0], 2);

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Custom marker icon without shadow
    const noShadowIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowUrl: null
    });

    let meteorites = [];
    let markerCluster;
    let wheatData = {};
    let geojsonLayer;

    // --- Load Wheat Yield Data ---
    Papa.parse('wheat-yield.csv', {
      download: true,
      header: true,
      dynamicTyping: true,
      complete: function(results) {
        results.data.forEach(row => {
          if (!row.Entity || !row.Year || !row['Wheat yield']) return;
          let country = row.Entity.trim();
          let year = parseInt(row.Year);
          let yieldVal = parseFloat(row['Wheat yield']);
          if (!wheatData[country]) wheatData[country] = {};
          wheatData[country][year] = yieldVal;
        });
        loadMeteorites();
      }
    });

    // --- Load Meteorite Data ---
    function loadMeteorites() {
      Papa.parse('meteorite-landings.csv', {
        download: true,
        header: true,
        dynamicTyping: true,
        complete: function(results) {
          meteorites = results.data.filter(row => {
            let year = parseInt(row.year);
            return year >= 1961 && year <= 2013 &&
                   row.reclat && row.reclong &&
                   !isNaN(row.reclat) && !isNaN(row.reclong);
          });
          loadGeoJSON();
        }
      });
    }

    // --- Load GeoJSON ---
    function loadGeoJSON() {
      fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
        .then(res => res.json())
        .then(geojson => {
          geojsonLayer = L.geoJson(geojson, {
            style: styleCountry,
            onEachFeature: onEachCountry
          }).addTo(map);
          updateMarkers(1961);
          updateChoropleth(1961);
        });
    }

    function getYield(country, year) {
      if (wheatData[country] && wheatData[country][year]) {
        return wheatData[country][year];
      }
      return null;
    }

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

    function styleCountry(feature) {
      let country = feature.properties.name;
      let year = parseInt(yearSlider.value);
      let yieldVal = getYield(country, year);
      return {
        fillColor: getColor(yieldVal),
        weight: 1,
        opacity: 1,
        color: '#555',
        fillOpacity: 0.7
      };
    }

    function updateChoropleth(year) {
      geojsonLayer.eachLayer(function(layer) {
        let country = layer.feature.properties.name;
        let yieldVal = getYield(country, year);
        layer.setStyle({ fillColor: getColor(yieldVal) });
        let popupContent = `<strong>${country}</strong><br>Wheat yield (${year}): ${yieldVal !== null ? yieldVal.toFixed(2) : 'N/A'} t/ha`;
        layer.bindPopup(popupContent);
      });
    }

    function onEachCountry(feature, layer) {
      let country = feature.properties.name;
      let year = parseInt(yearSlider.value);
      let yieldVal = getYield(country, year);
      let popupContent = `<strong>${country}</strong><br>Wheat yield (${year}): ${yieldVal !== null ? yieldVal.toFixed(2) : 'N/A'} t/ha`;
      layer.bindPopup(popupContent);
    }

    function updateMarkers(year) {
      if (markerCluster) map.removeLayer(markerCluster);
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

    // --- Drag & Drop Controls ---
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

    // --- Legend ---
    function addLegend() {
      var legend = L.control({position: 'bottomright'});
      legend.onAdd = function (map) {
        var div = L.DomUtil.create('div', 'legend');
        div.innerHTML += '<b>Wheat yield (t/ha)</b><br>';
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

    // --- Storytelling Functions ---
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

let timelineInterval = null;
let currentYear = 1961;

function playTimeline() {
  // If already running, stop it (toggle behavior)
  if (timelineInterval) {
    clearInterval(timelineInterval);
    timelineInterval = null;
    return;
  }

  currentYear = parseInt(yearSlider.value); // start from current slider position

  timelineInterval = setInterval(() => {
    if (currentYear > 2013) {
      clearInterval(timelineInterval);
      timelineInterval = null;
      return;
    }

    yearSlider.value = currentYear;
    yearLabel.textContent = currentYear;
    updateMarkers(currentYear);
    updateChoropleth(currentYear);

    currentYear++;
  }, 800); // slower (0.8s) so map has time to update
}


    function endTour() {
      map.flyTo([20, 0], 2, { duration: 3 });
      alert("Conclusion: Wheat yields increased globally, while meteorite landings were scattered randomly.");
    }
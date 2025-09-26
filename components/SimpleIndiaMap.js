import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const SimpleIndiaMap = ({ height = '60vh', onStateClick }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    // Create map focused on India
    const map = L.map(mapRef.current, {
      center: [20.5937, 78.9629], // Center of India
      zoom: 5,
      zoomControl: true,
      maxBounds: [
        [6.0, 68.0],   // Southwest corner
        [37.0, 97.0]   // Northeast corner
      ],
      maxBoundsViscosity: 1.0,
      minZoom: 4,
      maxZoom: 10
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    // Load India states
    const loadStates = async () => {
      try {
        const response = await fetch('/data/india-states.geojson');
        if (response.ok) {
          const statesData = await response.json();
          
          L.geoJSON(statesData, {
            style: {
              color: '#059669',
              weight: 2,
              opacity: 0.8,
              fillOpacity: 0.1,
              fillColor: '#059669'
            },
            onEachFeature: (feature, layer) => {
              // Add hover effects
              layer.on({
                mouseover: (e) => {
                  e.target.setStyle({
                    weight: 3,
                    fillOpacity: 0.3
                  });
                },
                mouseout: (e) => {
                  e.target.setStyle({
                    weight: 2,
                    fillOpacity: 0.1
                  });
                },
                click: (e) => {
                  if (onStateClick) {
                    onStateClick(feature.properties);
                  }
                }
              });

              // Add popup with state name
              if (feature.properties.name) {
                layer.bindPopup(`
                  <div class="p-2">
                    <h3 class="font-semibold">${feature.properties.name}</h3>
                    <p class="text-sm text-gray-600">Click to view state dashboard</p>
                  </div>
                `);
              }
            }
          }).addTo(map);
        }
      } catch (error) {
        console.warn('Could not load states data:', error);
      }
    };

    loadStates();
    mapInstance.current = map;

    // Cleanup
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [onStateClick]);

  return (
    <div className="relative w-full" style={{ height }}>
      <div ref={mapRef} className="w-full h-full rounded-lg border border-gray-200" />
      
      {/* Simple overlay info */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded px-3 py-2 text-xs text-gray-700 shadow-lg z-[1000]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
          <span>India States • Click to explore</span>
        </div>
      </div>
    </div>
  );
};

export default SimpleIndiaMap;

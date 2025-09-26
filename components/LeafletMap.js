import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';

// Fix for default markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const LeafletMap = ({ 
  center = [20.5937, 78.9629], 
  zoom = 5, 
  height = '60vh',
  onStateClick,
  showControls = true,
  layers = [],
  className = ''
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerGroups = useRef({});
  const [activeBasemap, setActiveBasemap] = useState('osm');
  const [visibleLayers, setVisibleLayers] = useState({
    states: true,
    districts: false,
    villages: false,
    claims: false
  });
  const [layerOpacity, setLayerOpacity] = useState({});

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    // Create map instance with India bounds
    const map = L.map(mapRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: false,
      maxBounds: [
        [6.0, 68.0],   // Southwest corner (southern India)
        [37.0, 97.0]   // Northeast corner (northern India)
      ],
      maxBoundsViscosity: 1.0,
      minZoom: 4,
      maxZoom: 18
    });

    // Add zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Base layers
    const baseLayers = {
      'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }),
      'Satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '© Esri'
      }),
      'Terrain': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenTopoMap contributors'
      })
    };

    // Add default base layer
    baseLayers['OpenStreetMap'].addTo(map);

    // Store map instance
    mapInstance.current = map;

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [center, zoom]);

  // Handle basemap switching
  useEffect(() => {
    if (!mapInstance.current) return;

    const map = mapInstance.current;
    
    // Remove all base layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    // Add selected base layer
    const baseLayers = {
      'osm': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }),
      'satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '© Esri'
      }),
      'terrain': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenTopoMap contributors'
      })
    };

    if (baseLayers[activeBasemap]) {
      baseLayers[activeBasemap].addTo(map);
    }
  }, [activeBasemap]);

  // Load India states GeoJSON
  useEffect(() => {
    if (!mapInstance.current) return;

    const loadStatesLayer = async () => {
      try {
        // Clear any existing layers first
        if (layerGroups.current.states) {
          mapInstance.current.removeLayer(layerGroups.current.states);
        }

        const response = await fetch('/data/india-states.geojson');
        const statesData = await response.json();

        const statesLayer = L.geoJSON(statesData, {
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
                const layer = e.target;
                layer.setStyle({
                  weight: 3,
                  fillOpacity: 0.3
                });
              },
              mouseout: (e) => {
                const layer = e.target;
                layer.setStyle({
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

            // Add popup
            if (feature.properties.name) {
              layer.bindPopup(`<strong>${feature.properties.name}</strong>`);
            }
          }
        });

        layerGroups.current.states = statesLayer;
        
        // Only add if states layer is visible
        if (visibleLayers.states) {
          statesLayer.addTo(mapInstance.current);
        }
        
      } catch (error) {
        console.warn('Could not load states GeoJSON:', error);
      }
    };

    loadStatesLayer();
  }, [onStateClick, visibleLayers.states]);

  // Handle layer visibility changes
  useEffect(() => {
    if (!mapInstance.current) return;

    const map = mapInstance.current;

    // Toggle states layer
    if (layerGroups.current.states) {
      if (visibleLayers.states) {
        if (!map.hasLayer(layerGroups.current.states)) {
          layerGroups.current.states.addTo(map);
        }
      } else {
        if (map.hasLayer(layerGroups.current.states)) {
          map.removeLayer(layerGroups.current.states);
        }
      }
    }
  }, [visibleLayers]);

  // Toggle layer visibility
  const toggleLayer = (layerName) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerName]: !prev[layerName]
    }));
  };

  return (
    <div className={`relative ${className}`} style={{ height }}>
      {/* Map container */}
      <div ref={mapRef} className="w-full h-full rounded-lg" />
      
      {/* Custom controls */}
      {showControls && (
        <div className="absolute top-4 left-4 bg-white backdrop-blur-sm rounded-lg shadow-lg p-3 z-[1000] max-w-xs text-gray-900">
          {/* Basemap selector */}
          <div className="mb-3">
            <h3 className="text-sm font-semibold mb-2 text-gray-800">🗺️ Base Map</h3>
            <div className="space-y-1">
              {[
                { key: 'osm', label: 'OpenStreetMap' },
                { key: 'satellite', label: 'Satellite' },
                { key: 'terrain', label: 'Terrain' }
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 text-xs cursor-pointer text-gray-700">
                  <input
                    type="radio"
                    name="basemap"
                    checked={activeBasemap === key}
                    onChange={() => setActiveBasemap(key)}
                    className="text-blue-600"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Layer toggles */}
          <div className="border-t pt-3">
            <h3 className="text-sm font-semibold mb-2 text-gray-800">📊 Layers</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer text-gray-700">
                <input
                  type="checkbox"
                  checked={visibleLayers.states}
                  onChange={() => toggleLayer('states')}
                  className="text-blue-600"
                />
                <span className="w-3 h-3 bg-green-600 rounded-sm"></span>
                <span>State Boundaries</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer opacity-50 text-gray-500">
                <input
                  type="checkbox"
                  checked={visibleLayers.districts}
                  onChange={() => toggleLayer('districts')}
                  className="text-blue-600"
                  disabled
                />
                <span className="w-3 h-3 bg-blue-600 rounded-sm"></span>
                <span>Districts (Coming Soon)</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer opacity-50">
                <input
                  type="checkbox"
                  checked={visibleLayers.villages}
                  onChange={() => toggleLayer('villages')}
                  className="text-blue-600"
                  disabled
                />
                <span className="w-3 h-3 bg-purple-600 rounded-sm"></span>
                <span>Villages (Coming Soon)</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer opacity-50">
                <input
                  type="checkbox"
                  checked={visibleLayers.claims}
                  onChange={() => toggleLayer('claims')}
                  className="text-blue-600"
                  disabled
                />
                <span className="w-3 h-3 bg-red-600 rounded-sm"></span>
                <span>FRA Claims (Coming Soon)</span>
              </label>
            </div>
          </div>

          {/* Map info */}
          <div className="border-t pt-3 mt-3">
            <div className="text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>Leaflet + OSM</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeafletMap;

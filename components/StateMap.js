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

const StateMap = ({ 
  stateCode,
  center,
  zoom = 7,
  height = '60vh',
  onFeatureClick,
  showControls = true,
  className = ''
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerGroups = useRef({});
  const drawControl = useRef(null);
  const [activeBasemap, setActiveBasemap] = useState('osm');
  const [visibleLayers, setVisibleLayers] = useState({
    districts: true,
    villages: false,
    claims: true,
    forests: false,
    water: false
  });
  const [layerOpacity, setLayerOpacity] = useState({
    districts: 0.7,
    villages: 0.8,
    claims: 0.9,
    forests: 0.6,
    water: 0.5
  });

  // State center coordinates
  const stateCenters = {
    'MP': [23.2599, 77.4126],
    'OD': [20.9517, 85.0985],
    'TR': [23.9408, 91.9882],
    'TS': [18.1124, 79.0193]
  };

  const mapCenter = center || stateCenters[stateCode] || [20.5937, 78.9629];

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    // Create map instance
    const map = L.map(mapRef.current, {
      center: mapCenter,
      zoom: zoom,
      zoomControl: false,
    });

    // Add zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Add default base layer
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    });
    osmLayer.addTo(map);

    // Add drawing controls
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      position: 'topright',
      draw: {
        polygon: {
          allowIntersection: false,
          drawError: {
            color: '#e1e100',
            message: '<strong>Error:</strong> Shape edges cannot cross!'
          },
          shapeOptions: {
            color: '#97009c'
          }
        },
        rectangle: {
          shapeOptions: {
            clickable: false,
            color: '#97009c'
          }
        },
        circle: false,
        marker: false,
        circlemarker: false,
        polyline: false
      },
      edit: {
        featureGroup: drawnItems,
        remove: true
      }
    });
    map.addControl(drawControl);

    // Handle draw events
    map.on(L.Draw.Event.CREATED, (e) => {
      const layer = e.layer;
      drawnItems.addLayer(layer);
      
      // Get the drawn area coordinates
      const coordinates = layer.getLatLngs ? layer.getLatLngs() : layer.getLatLng();
      console.log('AOI drawn:', coordinates);
      
      // You can emit this to parent component or store in state
      if (onFeatureClick) {
        onFeatureClick({
          type: 'aoi',
          geometry: layer.toGeoJSON(),
          coordinates
        });
      }
    });

    // Store references
    mapInstance.current = map;
    layerGroups.current.drawnItems = drawnItems;

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [mapCenter, zoom, onFeatureClick]);

  // Handle basemap switching
  useEffect(() => {
    if (!mapInstance.current) return;

    const map = mapInstance.current;
    
    // Remove all base layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer && !layerGroups.current.drawnItems?.hasLayer(layer)) {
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

  // Load state-specific data layers
  useEffect(() => {
    if (!mapInstance.current || !stateCode) return;

    const loadStateData = async () => {
      try {
        // Load districts
        if (visibleLayers.districts) {
          const districtsResponse = await fetch(`/data/${stateCode.toLowerCase()}-districts.geojson`);
          if (districtsResponse.ok) {
            const districtsData = await districtsResponse.json();
            
            const districtsLayer = L.geoJSON(districtsData, {
              style: {
                color: '#059669',
                weight: 2,
                opacity: layerOpacity.districts,
                fillOpacity: 0.1,
                fillColor: '#059669'
              },
              onEachFeature: (feature, layer) => {
                layer.on('click', () => {
                  if (onFeatureClick) {
                    onFeatureClick({
                      type: 'district',
                      properties: feature.properties
                    });
                  }
                });
                
                if (feature.properties.name) {
                  layer.bindPopup(`<strong>District:</strong> ${feature.properties.name}`);
                }
              }
            });

            if (layerGroups.current.districts) {
              mapInstance.current.removeLayer(layerGroups.current.districts);
            }
            layerGroups.current.districts = districtsLayer;
            districtsLayer.addTo(mapInstance.current);
          }
        }

        // Load sample FRA claims as markers
        if (visibleLayers.claims) {
          const sampleClaims = generateSampleClaims(mapCenter, stateCode);
          
          const claimsLayer = L.layerGroup();
          
          sampleClaims.forEach(claim => {
            const marker = L.circleMarker([claim.lat, claim.lng], {
              radius: 6,
              fillColor: claim.status === 'approved' ? '#10b981' : 
                        claim.status === 'pending' ? '#f59e0b' : '#ef4444',
              color: '#fff',
              weight: 2,
              opacity: layerOpacity.claims,
              fillOpacity: 0.8
            });

            marker.bindPopup(`
              <div class="p-2">
                <h4 class="font-semibold">${claim.claimType} Claim</h4>
                <p><strong>Village:</strong> ${claim.village}</p>
                <p><strong>Status:</strong> <span class="capitalize">${claim.status}</span></p>
                <p><strong>Area:</strong> ${claim.area} hectares</p>
                <p><strong>Date:</strong> ${claim.date}</p>
              </div>
            `);

            marker.on('click', () => {
              if (onFeatureClick) {
                onFeatureClick({
                  type: 'claim',
                  properties: claim
                });
              }
            });

            claimsLayer.addLayer(marker);
          });

          if (layerGroups.current.claims) {
            mapInstance.current.removeLayer(layerGroups.current.claims);
          }
          layerGroups.current.claims = claimsLayer;
          claimsLayer.addTo(mapInstance.current);
        }

      } catch (error) {
        console.warn('Could not load state data:', error);
      }
    };

    loadStateData();
  }, [stateCode, visibleLayers, layerOpacity, mapCenter, onFeatureClick]);

  // Generate sample claims data
  const generateSampleClaims = (center, stateCode) => {
    const claims = [];
    const [lat, lng] = center;
    
    for (let i = 0; i < 20; i++) {
      claims.push({
        id: `${stateCode}-${i + 1}`,
        lat: lat + (Math.random() - 0.5) * 2,
        lng: lng + (Math.random() - 0.5) * 2,
        village: `Village ${i + 1}`,
        claimType: ['Individual', 'Community', 'CFR'][Math.floor(Math.random() * 3)],
        status: ['approved', 'pending', 'rejected'][Math.floor(Math.random() * 3)],
        area: Math.round(Math.random() * 50 + 5),
        date: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toLocaleDateString()
      });
    }
    
    return claims;
  };

  // Toggle layer visibility
  const toggleLayer = (layerName) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerName]: !prev[layerName]
    }));
  };

  // Update layer opacity
  const updateOpacity = (layerName, opacity) => {
    setLayerOpacity(prev => ({
      ...prev,
      [layerName]: opacity
    }));
  };

  return (
    <div className={`relative ${className}`} style={{ height }}>
      {/* Map container */}
      <div ref={mapRef} className="w-full h-full rounded-lg" />
      
      {/* Custom controls */}
      {showControls && (
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 z-[1000] max-w-xs">
          {/* State info */}
          <div className="mb-3 pb-3 border-b">
            <h3 className="text-sm font-semibold">{stateCode} Dashboard</h3>
            <p className="text-xs text-gray-600">State-level FRA monitoring</p>
          </div>

          {/* Basemap selector */}
          <div className="mb-3">
            <h4 className="text-xs font-semibold mb-2">Base Map</h4>
            <div className="space-y-1">
              {[
                { key: 'osm', label: 'OpenStreetMap' },
                { key: 'satellite', label: 'Satellite' },
                { key: 'terrain', label: 'Terrain' }
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 text-xs cursor-pointer">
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
            <h4 className="text-xs font-semibold mb-2">Data Layers</h4>
            <div className="space-y-2">
              {[
                { key: 'districts', label: 'Districts', color: 'bg-green-500' },
                { key: 'villages', label: 'Villages', color: 'bg-blue-500' },
                { key: 'claims', label: 'FRA Claims', color: 'bg-purple-500' },
                { key: 'forests', label: 'Forest Cover', color: 'bg-green-700' },
                { key: 'water', label: 'Water Bodies', color: 'bg-blue-700' }
              ].map(({ key, label, color }) => (
                <div key={key} className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visibleLayers[key]}
                      onChange={() => toggleLayer(key)}
                      className="text-blue-600"
                    />
                    <span className={`w-3 h-3 rounded ${color}`}></span>
                    <span>{label}</span>
                  </label>
                  {visibleLayers[key] && (
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={layerOpacity[key]}
                      onChange={(e) => updateOpacity(key, parseFloat(e.target.value))}
                      className="w-12 h-1"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* AOI info */}
          <div className="border-t pt-3 mt-3">
            <div className="text-xs text-gray-600">
              <p className="mb-1">🎯 Use drawing tools to select Area of Interest</p>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>Leaflet + Draw</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StateMap;

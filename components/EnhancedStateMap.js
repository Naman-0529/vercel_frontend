import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import 'leaflet.heat';
import DSSMapLayers from './DSSMapLayers';

// Fix for default markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const EnhancedStateMap = ({ 
  stateCode,
  center,
  zoom = 7,
  height = '60vh',
  onFeatureClick,
  onStatsUpdate,
  showControls = true,
  className = ''
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerGroups = useRef({});
  const clusterGroup = useRef(null);
  const heatmapLayer = useRef(null);
  
  const [activeBasemap, setActiveBasemap] = useState('osm');
  const [visibleLayers, setVisibleLayers] = useState({
    districts: true,
    villages: false,
    claims: true,
    forests: true,
    water: true,
    farmland: false,
    heatmap: false,
    dss_priority_zones: false,
    dss_eligibility: false,
    dss_interventions: false
  });
  
  const [layerOpacity, setLayerOpacity] = useState({
    districts: 0.7,
    villages: 0.8,
    claims: 0.9,
    forests: 0.6,
    water: 0.7,
    farmland: 0.5,
    heatmap: 0.6,
    dss_priority_zones: 0.7,
    dss_eligibility: 0.8,
    dss_interventions: 0.6
  });

  const [filters, setFilters] = useState({
    claimStatus: 'all', // all, approved, pending, rejected
    claimType: 'all', // all, individual, community, cfr
    searchTerm: ''
  });

  const [selectedAOI, setSelectedAOI] = useState(null);
  const [clusteringEnabled, setClusteringEnabled] = useState(true);
  const [dssData, setDssData] = useState(null);
  const [loadingDSS, setLoadingDSS] = useState(false);

  // State center coordinates
  const stateCenters = {
    'MP': [23.2599, 77.4126],
    'OD': [20.9517, 85.0985],
    'TR': [23.9408, 91.9882],
    'TS': [18.1124, 79.0193]
  };

  const mapCenter = center || stateCenters[stateCode] || [20.5937, 78.9629];

  // Custom icons for different claim statuses
  const createClaimIcon = (status, type) => {
    const colors = {
      approved: '#10b981',
      pending: '#f59e0b',
      rejected: '#ef4444'
    };
    
    const shapes = {
      individual: 'circle',
      community: 'square',
      cfr: 'triangle'
    };

    return L.divIcon({
      className: 'custom-claim-marker',
      html: `<div style="
        background-color: ${colors[status]};
        width: 12px;
        height: 12px;
        border-radius: ${shapes[type] === 'circle' ? '50%' : shapes[type] === 'square' ? '0%' : '0%'};
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        ${shapes[type] === 'triangle' ? 'clip-path: polygon(50% 0%, 0% 100%, 100% 100%);' : ''}
      "></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
  };

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: mapCenter,
      zoom: zoom,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Add default base layer
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    });
    osmLayer.addTo(map);

    // Initialize cluster group
    clusterGroup.current = L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true
    });

    // Add drawing controls
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      position: 'topright',
      draw: {
        polygon: {
          allowIntersection: false,
          shapeOptions: { color: '#97009c', fillOpacity: 0.2 }
        },
        rectangle: {
          shapeOptions: { color: '#97009c', fillOpacity: 0.2 }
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
      
      const coordinates = layer.getLatLngs ? layer.getLatLngs() : layer.getLatLng();
      const aoiData = {
        type: 'aoi',
        geometry: layer.toGeoJSON(),
        coordinates,
        area: L.GeometryUtil ? L.GeometryUtil.geodesicArea(layer.getLatLngs()[0]) : 0
      };
      
      setSelectedAOI(aoiData);
      
      if (onFeatureClick) {
        onFeatureClick(aoiData);
      }
    });

    // Store references
    mapInstance.current = map;
    layerGroups.current.drawnItems = drawnItems;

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
    
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer && !layerGroups.current.drawnItems?.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });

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

  // Load and display data layers
  useEffect(() => {
    if (!mapInstance.current || !stateCode) return;

    const loadDataLayers = async () => {
      const map = mapInstance.current;

      try {
        // Load districts
        if (visibleLayers.districts) {
          const response = await fetch(`/data/${stateCode.toLowerCase()}-districts.geojson`);
          if (response.ok) {
            const data = await response.json();
            
            const layer = L.geoJSON(data, {
              style: {
                color: '#059669',
                weight: 2,
                opacity: layerOpacity.districts,
                fillOpacity: 0.1,
                fillColor: '#059669'
              },
              onEachFeature: (feature, layer) => {
                const props = feature.properties;
                layer.bindPopup(`
                  <div class="p-3">
                    <h4 class="font-semibold text-lg">${props.name}</h4>
                    <div class="mt-2 space-y-1 text-sm">
                      <p><strong>Population:</strong> ${props.population?.toLocaleString()}</p>
                      <p><strong>Area:</strong> ${props.area} km²</p>
                      <p><strong>Total Claims:</strong> ${props.claims_total}</p>
                      <div class="mt-2 grid grid-cols-3 gap-2 text-xs">
                        <div class="bg-green-100 p-1 rounded text-center">
                          <div class="font-semibold text-green-700">${props.claims_approved}</div>
                          <div class="text-green-600">Approved</div>
                        </div>
                        <div class="bg-yellow-100 p-1 rounded text-center">
                          <div class="font-semibold text-yellow-700">${props.claims_pending}</div>
                          <div class="text-yellow-600">Pending</div>
                        </div>
                        <div class="bg-red-100 p-1 rounded text-center">
                          <div class="font-semibold text-red-700">${props.claims_rejected}</div>
                          <div class="text-red-600">Rejected</div>
                        </div>
                      </div>
                    </div>
                  </div>
                `);
                
                layer.on('click', () => {
                  if (onFeatureClick) {
                    onFeatureClick({ type: 'district', properties: props });
                  }
                  if (onStatsUpdate) {
                    onStatsUpdate({
                      selectedDistrict: props.name,
                      totalClaims: props.claims_total,
                      approvedClaims: props.claims_approved,
                      pendingClaims: props.claims_pending,
                      rejectedClaims: props.claims_rejected
                    });
                  }
                });
              }
            });

            if (layerGroups.current.districts) {
              map.removeLayer(layerGroups.current.districts);
            }
            layerGroups.current.districts = layer;
            layer.addTo(map);
          }
        }

        // Load asset layers
        if (visibleLayers.forests || visibleLayers.water || visibleLayers.farmland) {
          const response = await fetch('/data/assets-layers.geojson');
          if (response.ok) {
            const data = await response.json();
            
            const assetStyles = {
              forest: { color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.3 },
              water: { color: '#0ea5e9', fillColor: '#0ea5e9', fillOpacity: 0.4 },
              farmland: { color: '#eab308', fillColor: '#eab308', fillOpacity: 0.2 }
            };

            ['forests', 'water', 'farmland'].forEach(assetType => {
              if (visibleLayers[assetType]) {
                const assetKey = assetType === 'forests' ? 'forest' : assetType === 'farmland' ? 'farmland' : 'water';
                const features = data.features.filter(f => f.properties.type === assetKey);
                
                if (features.length > 0) {
                  const layer = L.geoJSON({ type: 'FeatureCollection', features }, {
                    style: {
                      ...assetStyles[assetKey],
                      opacity: layerOpacity[assetType],
                      weight: 2
                    },
                    onEachFeature: (feature, layer) => {
                      const props = feature.properties;
                      layer.bindPopup(`
                        <div class="p-2">
                          <h4 class="font-semibold">${props.name}</h4>
                          <p class="text-sm mt-1"><strong>Type:</strong> ${props.type}</p>
                          ${props.area ? `<p class="text-sm"><strong>Area:</strong> ${props.area} km²</p>` : ''}
                          ${props.length ? `<p class="text-sm"><strong>Length:</strong> ${props.length} km</p>` : ''}
                        </div>
                      `);
                    }
                  });

                  if (layerGroups.current[assetType]) {
                    map.removeLayer(layerGroups.current[assetType]);
                  }
                  layerGroups.current[assetType] = layer;
                  layer.addTo(map);
                }
              }
            });
          }
        }

        // Generate and display FRA claims
        if (visibleLayers.claims) {
          const claims = generateFilteredClaims(mapCenter, stateCode, filters);
          
          if (clusteringEnabled) {
            // Clear existing cluster group
            if (clusterGroup.current) {
              map.removeLayer(clusterGroup.current);
              clusterGroup.current.clearLayers();
            }

            claims.forEach(claim => {
              const marker = L.marker([claim.lat, claim.lng], {
                icon: createClaimIcon(claim.status, claim.claimType)
              });

              marker.bindPopup(`
                <div class="p-3 max-w-xs">
                  <h4 class="font-semibold text-lg">${claim.claimType} Claim</h4>
                  <div class="mt-2 space-y-1 text-sm">
                    <p><strong>Holder:</strong> ${claim.holderName}</p>
                    <p><strong>Village:</strong> ${claim.village}</p>
                    <p><strong>Status:</strong> 
                      <span class="px-2 py-1 rounded text-xs font-medium ${
                        claim.status === 'approved' ? 'bg-green-100 text-green-700' :
                        claim.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }">${claim.status}</span>
                    </p>
                    <p><strong>Area:</strong> ${claim.area} hectares</p>
                    <p><strong>Date:</strong> ${claim.date}</p>
                    ${claim.surveyNumber ? `<p><strong>Survey No:</strong> ${claim.surveyNumber}</p>` : ''}
                  </div>
                </div>
              `);

              marker.on('click', () => {
                if (onFeatureClick) {
                  onFeatureClick({ type: 'claim', properties: claim });
                }
              });

              clusterGroup.current.addLayer(marker);
            });

            map.addLayer(clusterGroup.current);
          } else {
            // Display without clustering
            const claimsLayer = L.layerGroup();
            
            claims.forEach(claim => {
              const marker = L.marker([claim.lat, claim.lng], {
                icon: createClaimIcon(claim.status, claim.claimType)
              });

              marker.bindPopup(`
                <div class="p-3 max-w-xs">
                  <h4 class="font-semibold">${claim.claimType} Claim</h4>
                  <p><strong>Status:</strong> ${claim.status}</p>
                  <p><strong>Village:</strong> ${claim.village}</p>
                  <p><strong>Area:</strong> ${claim.area} hectares</p>
                </div>
              `);

              claimsLayer.addLayer(marker);
            });

            if (layerGroups.current.claims) {
              map.removeLayer(layerGroups.current.claims);
            }
            layerGroups.current.claims = claimsLayer;
            claimsLayer.addTo(map);
          }

          // Create heatmap if enabled
          if (visibleLayers.heatmap) {
            const heatData = claims.map(claim => [claim.lat, claim.lng, 1]);
            
            if (heatmapLayer.current) {
              map.removeLayer(heatmapLayer.current);
            }
            
            heatmapLayer.current = L.heatLayer(heatData, {
              radius: 25,
              blur: 15,
              maxZoom: 17,
              opacity: layerOpacity.heatmap
            });
            
            heatmapLayer.current.addTo(map);
          }
        }

      } catch (error) {
        console.warn('Could not load data layers:', error);
      }
    };

    loadDataLayers();
  }, [stateCode, visibleLayers, layerOpacity, filters, clusteringEnabled, mapCenter, onFeatureClick, onStatsUpdate]);

  // Load DSS data when DSS layers are enabled
  useEffect(() => {
    const needsDSSData = visibleLayers.dss_priority_zones || visibleLayers.dss_eligibility || visibleLayers.dss_interventions;
    
    if (needsDSSData && !dssData && !loadingDSS) {
      loadDSSData();
    }
  }, [visibleLayers.dss_priority_zones, visibleLayers.dss_eligibility, visibleLayers.dss_interventions, dssData, loadingDSS]);

  const loadDSSData = async () => {
    setLoadingDSS(true);
    try {
      const response = await fetch(`/api/dss/recommendations?state=${stateCode}`);
      const data = await response.json();
      
      if (data.success) {
        setDssData(data.data);
      }
    } catch (error) {
      console.error('Error loading DSS data:', error);
    } finally {
      setLoadingDSS(false);
    }
  };

  // Generate filtered claims data
  const generateFilteredClaims = (center, stateCode, filters) => {
    const [lat, lng] = center;
    const claims = [];
    
    const claimTypes = ['Individual', 'Community', 'CFR'];
    const statuses = ['approved', 'pending', 'rejected'];
    const villages = ['Village A', 'Village B', 'Village C', 'Village D', 'Village E'];
    
    for (let i = 0; i < 100; i++) {
      const claimType = claimTypes[Math.floor(Math.random() * claimTypes.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const village = villages[Math.floor(Math.random() * villages.length)];
      
      const claim = {
        id: `${stateCode}-${i + 1}`,
        lat: lat + (Math.random() - 0.5) * 2,
        lng: lng + (Math.random() - 0.5) * 2,
        village,
        claimType: claimType.toLowerCase(),
        status,
        holderName: `Holder ${i + 1}`,
        area: Math.round(Math.random() * 50 + 5),
        date: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toLocaleDateString(),
        surveyNumber: `${Math.floor(Math.random() * 999) + 1}/${Math.floor(Math.random() * 99) + 1}`
      };
      
      // Apply filters
      if (filters.claimStatus !== 'all' && claim.status !== filters.claimStatus) continue;
      if (filters.claimType !== 'all' && claim.claimType !== filters.claimType) continue;
      if (filters.searchTerm && !claim.village.toLowerCase().includes(filters.searchTerm.toLowerCase()) && 
          !claim.holderName.toLowerCase().includes(filters.searchTerm.toLowerCase())) continue;
      
      claims.push(claim);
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
      
      {/* Enhanced controls */}
      {showControls && (
        <div className="absolute top-4 left-4 bg-white backdrop-blur-sm rounded-lg shadow-lg p-4 z-[1000] max-w-sm overflow-y-auto max-h-[80vh] text-gray-900">
          {/* State info */}
          <div className="mb-4 pb-3 border-b">
            <h3 className="text-sm font-semibold">{stateCode} Enhanced Dashboard</h3>
            <p className="text-xs text-gray-600">Advanced FRA monitoring</p>
            {selectedAOI && (
              <p className="text-xs text-blue-600 mt-1">AOI Selected: {Math.round(selectedAOI.area / 1000000)} km²</p>
            )}
          </div>

          {/* Search and filters */}
          <div className="mb-4 pb-3 border-b">
            <h4 className="text-xs font-semibold mb-2">🔍 Search & Filter</h4>
            <input
              type="text"
              placeholder="Search villages, holders..."
              value={filters.searchTerm}
              onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
              className="w-full text-xs border border-gray-300 rounded px-2 py-1 mb-2 bg-white text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            
            <div className="grid grid-cols-2 gap-2">
              <select
                value={filters.claimStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, claimStatus: e.target.value }))}
                className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-900 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
              
              <select
                value={filters.claimType}
                onChange={(e) => setFilters(prev => ({ ...prev, claimType: e.target.value }))}
                className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-900 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="individual">Individual</option>
                <option value="community">Community</option>
                <option value="cfr">CFR</option>
              </select>
            </div>
          </div>

          {/* Basemap selector */}
          <div className="mb-4 pb-3 border-b">
            <h4 className="text-xs font-semibold mb-2">🗺️ Base Map</h4>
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

          {/* Layer controls */}
          <div className="mb-4 pb-3 border-b">
            <h4 className="text-xs font-semibold mb-2">📊 Data Layers</h4>
            <div className="space-y-2">
              {[
                { key: 'districts', label: 'Districts', color: 'bg-green-500', icon: '🏛️' },
                { key: 'villages', label: 'Villages', color: 'bg-blue-500', icon: '🏘️' },
                { key: 'claims', label: 'FRA Claims', color: 'bg-purple-500', icon: '📋' },
                { key: 'forests', label: 'Forest Cover', color: 'bg-green-700', icon: '🌲' },
                { key: 'water', label: 'Water Bodies', color: 'bg-blue-700', icon: '💧' },
                { key: 'farmland', label: 'Farmland', color: 'bg-yellow-600', icon: '🌾' },
                { key: 'heatmap', label: 'Claims Heatmap', color: 'bg-red-500', icon: '🔥' }
              ].map(({ key, label, color, icon }) => (
                <div key={key} className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={visibleLayers[key]}
                      onChange={() => toggleLayer(key)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">{icon}</span>
                    <span className={`w-2 h-2 rounded ${color}`}></span>
                    <span className="flex-1">{label}</span>
                  </label>
                  {visibleLayers[key] && (
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={layerOpacity[key]}
                      onChange={(e) => updateOpacity(key, parseFloat(e.target.value))}
                      className="w-12 h-1 ml-2"
                      title={`Opacity: ${Math.round(layerOpacity[key] * 100)}%`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* DSS Layers */}
          <div className="border-t pt-3">
            <h4 className="text-xs font-semibold mb-2">🎯 Decision Support System</h4>
            <div className="space-y-2">
              {[
                { key: 'dss_priority_zones', label: 'Priority Zones', color: 'bg-red-600', icon: '🎯' },
                { key: 'dss_eligibility', label: 'Scheme Eligibility', color: 'bg-green-600', icon: '✅' },
                { key: 'dss_interventions', label: 'Interventions', color: 'bg-purple-600', icon: '🔧' }
              ].map(({ key, label, color, icon }) => (
                <div key={key} className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={visibleLayers[key]}
                      onChange={() => toggleLayer(key)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">{icon}</span>
                    <span className={`w-2 h-2 rounded ${color}`}></span>
                    <span className="flex-1">{label}</span>
                    {loadingDSS && visibleLayers[key] && (
                      <span className="text-xs text-blue-500">Loading...</span>
                    )}
                  </label>
                  {visibleLayers[key] && (
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={layerOpacity[key]}
                      onChange={(e) => updateOpacity(key, parseFloat(e.target.value))}
                      className="w-12 h-1 ml-2"
                      title={`Opacity: ${Math.round(layerOpacity[key] * 100)}%`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Clustering toggle */}
          <div className="mb-4 pb-3 border-b">
            <h4 className="text-xs font-semibold mb-2">⚙️ Display Options</h4>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={clusteringEnabled}
                onChange={(e) => setClusteringEnabled(e.target.checked)}
                className="text-blue-600"
              />
              <span>Enable Marker Clustering</span>
            </label>
          </div>

          {/* Legend */}
          <div className="text-xs text-gray-600">
            <h4 className="font-semibold mb-2">📍 Claim Status Legend</h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                <span>Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full border border-white"></div>
                <span>Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full border border-white"></div>
                <span>Rejected</span>
              </div>
            </div>
            
            <h4 className="font-semibold mb-2 mt-3">🔷 Claim Type Shapes</h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 rounded-full border border-white"></div>
                <span>Individual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 border border-white"></div>
                <span>Community</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 border border-white" style={{clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'}}></div>
                <span>CFR</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DSS Map Layers */}
      <DSSMapLayers
        map={mapInstance.current}
        dssData={dssData}
        visibleLayers={{
          priorityZones: visibleLayers.dss_priority_zones,
          schemeEligibility: visibleLayers.dss_eligibility,
          interventions: visibleLayers.dss_interventions
        }}
        onFeatureClick={onFeatureClick}
        layerOpacity={layerOpacity.dss_priority_zones}
      />
    </div>
  );
};

export default EnhancedStateMap;

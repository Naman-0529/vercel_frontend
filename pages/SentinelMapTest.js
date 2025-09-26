import React, { useState } from 'react';
import LeafletMap from '../components/LeafletMap';
import StateMap from '../components/StateMap';
import EnhancedStateMap from '../components/EnhancedStateMap';

// Test page for new Leaflet mapping components
export default function SentinelMapTest() {
  const [selectedState, setSelectedState] = useState(null);
  const [mapType, setMapType] = useState('overview');
  const [dashboardStats, setDashboardStats] = useState(null);

  // Debug environment variables
  console.log('=== LEAFLET MAP DEBUG ===');
  console.log('MAP_CENTER_LAT:', process.env.REACT_APP_MAP_CENTER_LAT);
  console.log('MAP_CENTER_LNG:', process.env.REACT_APP_MAP_CENTER_LNG);
  console.log('All env vars:', {
    REACT_APP_API_BASE: process.env.REACT_APP_API_BASE,
    REACT_APP_MAP_CENTER_LAT: process.env.REACT_APP_MAP_CENTER_LAT,
    REACT_APP_MAP_CENTER_LNG: process.env.REACT_APP_MAP_CENTER_LNG,
    REACT_APP_MAP_DEFAULT_ZOOM: process.env.REACT_APP_MAP_DEFAULT_ZOOM,
  });

  const handleStateClick = (stateProperties) => {
    console.log('State clicked:', stateProperties);
    setSelectedState(stateProperties);
    setMapType('state');
  };

  const handleFeatureClick = (feature) => {
    console.log('Feature clicked:', feature);
  };

  const handleStatsUpdate = (stats) => {
    console.log('Stats updated:', stats);
    setDashboardStats(stats);
  };

  return (
    <div className="h-screen p-4">
      <h1 className="text-2xl font-bold mb-4">Sentinel Map Test</h1>
      
      {/* Map Type Selector */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setMapType('overview')}
          className={`px-4 py-2 rounded ${mapType === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          India Overview
        </button>
        <button
          onClick={() => setMapType('state')}
          className={`px-4 py-2 rounded ${mapType === 'state' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Enhanced State View
        </button>
        <button
          onClick={() => setMapType('basic-state')}
          className={`px-4 py-2 rounded ${mapType === 'basic-state' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          Basic State View
        </button>
      </div>

      {/* Debug Info */}
      <div className="mb-4 p-3 bg-gray-100 rounded text-sm">
        <h2 className="font-semibold mb-2">Debug Info:</h2>
        <p><strong>Map Type:</strong> {mapType}</p>
        <p><strong>Selected State:</strong> {selectedState?.name || 'None'}</p>
        <p><strong>Leaflet Version:</strong> Installed ✅</p>
        <p><strong>API Base:</strong> {process.env.REACT_APP_API_BASE}</p>
        {dashboardStats && (
          <div className="mt-2 p-2 bg-blue-50 rounded">
            <p><strong>Selected District:</strong> {dashboardStats.selectedDistrict}</p>
            <p><strong>Claims:</strong> {dashboardStats.totalClaims} total, {dashboardStats.approvedClaims} approved</p>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
        <h2 className="font-semibold mb-2">Features to Test:</h2>
        <ol className="list-decimal list-inside space-y-1">
          <li>Click on states in overview map to navigate to state view</li>
          <li>Switch between different basemaps (OSM, Satellite, Terrain)</li>
          <li>Toggle data layers on/off and adjust opacity sliders</li>
          <li>Use search and filter controls for claims</li>
          <li>Enable/disable marker clustering</li>
          <li>Use drawing tools to create Area of Interest (AOI)</li>
          <li>Click on FRA claim markers and districts for details</li>
          <li>Try heatmap visualization for claim density</li>
        </ol>
      </div>

      {/* Map Component */}
      <div className="border-2 border-gray-300 rounded" style={{ height: '500px' }}>
        {mapType === 'overview' ? (
          <LeafletMap 
            height="500px" 
            onStateClick={handleStateClick}
            showControls={true}
          />
        ) : mapType === 'state' ? (
          <EnhancedStateMap
            height="500px"
            stateCode={selectedState?.code || 'MP'}
            onFeatureClick={handleFeatureClick}
            onStatsUpdate={handleStatsUpdate}
            showControls={true}
          />
        ) : (
          <StateMap
            height="500px"
            stateCode={selectedState?.code || 'MP'}
            onFeatureClick={handleFeatureClick}
            showControls={true}
          />
        )}
      </div>
    </div>
  );
}

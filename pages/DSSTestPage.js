import React, { useState } from 'react';
import EnhancedStateMap from '../components/EnhancedStateMap';
import DSSDashboard from '../components/DSSDashboard';

const DSSTestPage = () => {
  const [selectedState, setSelectedState] = useState('MP');
  const [selectedVillage, setSelectedVillage] = useState('MP_001');
  const [mapFeature, setMapFeature] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);

  const handleFeatureClick = (feature) => {
    console.log('DSS Feature clicked:', feature);
    setMapFeature(feature);
    
    // Handle different types of DSS features
    switch (feature.type) {
      case 'priority_zone':
        setDashboardStats({
          type: 'priority_zone',
          priority: feature.priority,
          villages: feature.villages,
          message: `${feature.priority.toUpperCase()} priority zone with ${feature.villages.length} villages`
        });
        break;
      case 'village_eligibility':
        setSelectedVillage(feature.village_id);
        setDashboardStats({
          type: 'village_eligibility',
          village_id: feature.village_id,
          eligibility_rate: Math.round(feature.eligibility_rate * 100),
          message: `Village eligibility: ${Math.round(feature.eligibility_rate * 100)}%`
        });
        break;
      case 'intervention':
        setDashboardStats({
          type: 'intervention',
          intervention: feature.intervention,
          message: `Intervention: ${feature.intervention.description}`
        });
        break;
      case 'district':
        setDashboardStats({
          type: 'district',
          district: feature.properties.name,
          claims: feature.properties.claims_total,
          message: `District: ${feature.properties.name} (${feature.properties.claims_total} claims)`
        });
        break;
      default:
        setDashboardStats({
          type: 'general',
          message: `Feature clicked: ${feature.type}`
        });
    }
  };

  const handleStatsUpdate = (stats) => {
    console.log('Stats updated:', stats);
    setDashboardStats(prev => ({
      ...prev,
      ...stats
    }));
  };

  const handleRecommendationClick = (recommendation) => {
    console.log('Recommendation clicked:', recommendation);
    // You could navigate to a detailed view or show a modal
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Decision Support System</h1>
              <p className="text-gray-600">Comprehensive FRA scheme eligibility and recommendations</p>
            </div>
            <div className="flex gap-4">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="MP">Madhya Pradesh</option>
                <option value="OD">Odisha</option>
                <option value="TR">Tripura</option>
                <option value="TS">Telangana</option>
              </select>
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="MP_001">Khargone Village</option>
                <option value="MP_002">Dhar Forest Village</option>
                <option value="OD_001">Mayurbhanj Tribal Village</option>
                <option value="TR_001">Tripura Hills Village</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Status Bar */}
        {dashboardStats && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-blue-900">Current Selection</h3>
                <p className="text-blue-700">{dashboardStats.message}</p>
              </div>
              <button
                onClick={() => setDashboardStats(null)}
                className="text-blue-600 hover:text-blue-800"
              >
                ✕
              </button>
            </div>
            {dashboardStats.selectedDistrict && (
              <div className="mt-2 grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium">District:</span> {dashboardStats.selectedDistrict}
                </div>
                <div>
                  <span className="font-medium">Total Claims:</span> {dashboardStats.totalClaims}
                </div>
                <div>
                  <span className="font-medium">Approved:</span> {dashboardStats.approvedClaims}
                </div>
                <div>
                  <span className="font-medium">Pending:</span> {dashboardStats.pendingClaims}
                </div>
              </div>
            )}
          </div>
        )}


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">Enhanced State Map with DSS</h2>
                <p className="text-sm text-gray-600">
                  Interactive map showing FRA claims, priority zones, and intervention areas
                </p>
              </div>
              <div style={{ height: '600px' }}>
                <EnhancedStateMap
                  stateCode={selectedState}
                  height="600px"
                  onFeatureClick={handleFeatureClick}
                  onStatsUpdate={handleStatsUpdate}
                  showControls={true}
                />
              </div>
            </div>
          </div>

          {/* Dashboard Section */}
          <div className="lg:col-span-1">
            <DSSDashboard
              villageId={selectedVillage}
              stateCode={selectedState}
              onRecommendationClick={handleRecommendationClick}
            />
          </div>
        </div>

        {/* Feature Details */}
        {mapFeature && (
          <div className="mt-6 bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Selected Feature Details</h3>
            <div className="bg-gray-50 p-4 rounded">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(mapFeature, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* API Testing Section */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">DSS API Testing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => window.open('/api/dss/recommendations?state=' + selectedState, '_blank')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Test Recommendations API
            </button>
            <button
              onClick={() => window.open('/api/dss/village/' + selectedVillage + '/eligibility', '_blank')}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Test Village Eligibility API
            </button>
            <button
              onClick={() => window.open('/api/dss/schemes', '_blank')}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Test Schemes API
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DSSTestPage;

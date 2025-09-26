import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LeafletMap from '../components/LeafletMap';
import EnhancedStateMap from '../components/EnhancedStateMap';
import DSSDashboard from '../components/DSSDashboard';
import PriorityHotspots from '../components/PriorityHotspots';
import { ChevronLeftIcon, MapIcon, ChartBarIcon, DocumentTextIcon, CogIcon } from '@heroicons/react/24/outline';

const FRAAtlas = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [currentView, setCurrentView] = useState('national'); // national, state, village
  const [selectedState, setSelectedState] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [activePanel, setActivePanel] = useState('overview'); // overview, dss, analytics, documents
  const [mapFeature, setMapFeature] = useState(null);
  const [atlasData, setAtlasData] = useState({
    nationalStats: {
      totalClaims: 0,
      approvedClaims: 0,
      pendingClaims: 0,
      rejectedClaims: 0,
      totalArea: 0,
      statesCovered: 4
    },
    priorityHotspots: [],
    recentActivity: []
  });

  // Initialize from URL params
  useEffect(() => {
    const state = searchParams.get('state');
    const village = searchParams.get('village');
    const panel = searchParams.get('panel') || 'overview';
    
    if (village) {
      setCurrentView('village');
      setSelectedVillage(village);
    } else if (state) {
      setCurrentView('state');
      setSelectedState(state);
    } else {
      setCurrentView('national');
    }
    
    setActivePanel(panel);
  }, [searchParams]);

  // Load atlas data
  useEffect(() => {
    loadAtlasData();
  }, [currentView, selectedState, selectedVillage]);

  const loadAtlasData = async () => {
    // Always load mock data first for immediate display
    setAtlasData({
      nationalStats: {
        totalClaims: 456789,
        approvedClaims: 289341,
        pendingClaims: 124567,
        rejectedClaims: 42881,
        totalArea: 2345678,
        statesCovered: 4
      },
      priorityHotspots: [
        { id: 'MP_HOTSPOT_1', name: 'Bastar Forest Region', priority: 'high', villages: 23, state: 'MP' },
        { id: 'OD_HOTSPOT_1', name: 'Mayurbhanj Hills', priority: 'high', villages: 18, state: 'OD' },
        { id: 'TR_HOTSPOT_1', name: 'Dhalai Forest Area', priority: 'medium', villages: 12, state: 'TR' },
        { id: 'MP_HOTSPOT_2', name: 'Mandla Tribal Belt', priority: 'medium', villages: 15, state: 'MP' }
      ],
      recentActivity: [
        { id: 1, type: 'claim_approved', message: '45 individual forest rights claims approved in Balaghat district (MP)', timestamp: '2 hours ago' },
        { id: 2, type: 'hotspot_identified', message: 'High-priority intervention zone identified in Mayurbhanj hills (OD)', timestamp: '4 hours ago' },
        { id: 3, type: 'dss_recommendation', message: 'DSS recommends MGNREGA intervention in 12 villages of Dhalai (TR)', timestamp: '6 hours ago' },
        { id: 4, type: 'survey_completed', message: 'Comprehensive village survey completed in Khargone region (MP)', timestamp: '8 hours ago' },
        { id: 5, type: 'committee_formed', message: 'New Forest Rights Committee established in Koraput (OD)', timestamp: '12 hours ago' }
      ]
    });

    try {
      // Try to load real data from API
      const statsResponse = await fetch('/api/fra/national-stats');
      if (statsResponse.ok) {
        const stats = await statsResponse.json();
        if (stats.success && stats.data) {
          setAtlasData(prev => ({ ...prev, nationalStats: stats.data }));
        }
      }

      // Load priority hotspots
      const hotspotsResponse = await fetch('/api/fra/priority-hotspots');
      if (hotspotsResponse.ok) {
        const hotspots = await hotspotsResponse.json();
        if (hotspots.success && hotspots.data) {
          setAtlasData(prev => ({ ...prev, priorityHotspots: hotspots.data }));
        }
      }

      // Load recent activity
      const activityResponse = await fetch('/api/fra/recent-activity?limit=5');
      if (activityResponse.ok) {
        const activity = await activityResponse.json();
        if (activity.success && activity.data) {
          setAtlasData(prev => ({ ...prev, recentActivity: activity.data }));
        }
      }
    } catch (error) {
      console.warn('Could not load real-time atlas data, using mock data:', error);
      // Mock data is already loaded above
    }
  };

  const handleStateClick = (stateProperties) => {
    console.log('State clicked:', stateProperties);
    setSelectedState(stateProperties);
    setCurrentView('state');
    setSearchParams({ state: stateProperties.code || stateProperties.name, panel: activePanel });
  };

  const handleFeatureClick = (feature) => {
    console.log('Feature clicked:', feature);
    setMapFeature(feature);
    
    if (feature.type === 'village') {
      setSelectedVillage(feature.properties);
      setCurrentView('village');
      setSearchParams({ 
        state: selectedState?.code || 'MP', 
        village: feature.properties.id,
        panel: activePanel 
      });
    }
  };

  const handleBackToNational = () => {
    setCurrentView('national');
    setSelectedState(null);
    setSelectedVillage(null);
    setSearchParams({ panel: activePanel });
  };

  const handleBackToState = () => {
    setCurrentView('state');
    setSelectedVillage(null);
    setSearchParams({ state: selectedState?.code || 'MP', panel: activePanel });
  };

  const updatePanel = (panel) => {
    setActivePanel(panel);
    const params = { panel };
    if (selectedVillage) params.village = selectedVillage.id;
    if (selectedState) params.state = selectedState.code;
    setSearchParams(params);
  };

  const renderBreadcrumb = () => (
    <div className="flex items-center gap-2 mb-4 text-sm">
      <button
        onClick={handleBackToNational}
        className={`flex items-center gap-1 px-2 py-1 rounded ${
          currentView === 'national' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
        }`}
      >
        <MapIcon className="h-4 w-4" />
        National Atlas
      </button>
      
      {(currentView === 'state' || currentView === 'village') && (
        <>
          <span className="text-gray-500">/</span>
          <button
            onClick={handleBackToState}
            className={`flex items-center gap-1 px-2 py-1 rounded ${
              currentView === 'state' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {selectedState?.name || 'State View'}
          </button>
        </>
      )}
      
      {currentView === 'village' && (
        <>
          <span className="text-gray-500">/</span>
          <span className="px-2 py-1 bg-green-600 text-white rounded text-xs">
            {selectedVillage?.name || 'Village View'}
          </span>
        </>
      )}
    </div>
  );

  const renderNationalView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
      {/* Map Section */}
      <div className="lg:col-span-3 bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">National FRA Atlas</h2>
          <p className="text-sm text-gray-600">Click on states to explore detailed information</p>
        </div>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <LeafletMap
            height="100%"
            onStateClick={handleStateClick}
            showControls={true}
          />
        </div>
      </div>

      {/* Side Panel */}
      <div className="lg:col-span-1 space-y-4">
        {/* National Statistics */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">National Overview</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Claims</span>
              <span className="font-semibold text-blue-600">{atlasData.nationalStats.totalClaims.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Approved</span>
              <span className="font-semibold text-green-600">{atlasData.nationalStats.approvedClaims.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Pending</span>
              <span className="font-semibold text-yellow-600">{atlasData.nationalStats.pendingClaims.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Area</span>
              <span className="font-semibold text-purple-600">{atlasData.nationalStats.totalArea.toLocaleString()} ha</span>
            </div>
          </div>
        </div>

        {/* Priority Hotspots */}
        <PriorityHotspots 
          selectedState={null}
          onHotspotClick={(hotspot) => {
            console.log('Hotspot clicked:', hotspot);
            // Navigate to state view for the hotspot
            if (hotspot.state) {
              setSelectedState({ code: hotspot.state, name: hotspot.state });
              setCurrentView('state');
              setSearchParams({ state: hotspot.state, panel: 'dss' });
            }
          }}
        />

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {atlasData.recentActivity.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.type === 'claim_approved' ? 'bg-green-500' :
                  activity.type === 'hotspot_identified' ? 'bg-red-500' :
                  'bg-blue-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStateView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
      {/* Map Section */}
      <div className="lg:col-span-3 bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedState?.name || 'State'} Atlas
            </h2>
            <p className="text-sm text-gray-600">Enhanced view with DSS integration</p>
          </div>
          <button
            onClick={handleBackToNational}
            className="flex items-center gap-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Back to National
          </button>
        </div>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <EnhancedStateMap
            stateCode={selectedState?.code || 'MP'}
            height="100%"
            onFeatureClick={handleFeatureClick}
            showControls={true}
          />
        </div>
      </div>

      {/* Side Panel with Tabs */}
      <div className="lg:col-span-1 space-y-4">
        {/* Panel Tabs */}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="flex border-b">
            {[
              { key: 'overview', label: 'Overview', icon: ChartBarIcon },
              { key: 'dss', label: 'DSS', icon: CogIcon },
              { key: 'documents', label: 'Docs', icon: DocumentTextIcon }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => updatePanel(key)}
                className={`flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium ${
                  activePanel === key
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="p-4">
            {activePanel === 'overview' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">State Overview</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Districts</span>
                    <span className="font-semibold">12</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Villages</span>
                    <span className="font-semibold">1,234</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Claims</span>
                    <span className="font-semibold text-blue-600">15,678</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Approved</span>
                    <span className="font-semibold text-green-600">9,234</span>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'dss' && (
              <div className="space-y-4">
                <DSSDashboard
                  stateCode={selectedState?.code || 'MP'}
                  villageId={null}
                />
              </div>
            )}

            {activePanel === 'documents' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Documents</h3>
                <div className="space-y-2">
                  <div className="p-2 border border-gray-200 rounded text-sm">
                    <div className="font-medium">State FRA Report 2024</div>
                    <div className="text-gray-600">PDF • 2.3 MB</div>
                  </div>
                  <div className="p-2 border border-gray-200 rounded text-sm">
                    <div className="font-medium">District Wise Statistics</div>
                    <div className="text-gray-600">Excel • 1.1 MB</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderVillageView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Map Section */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Village Analysis</h2>
          <p className="text-sm text-gray-600">Detailed village-level FRA monitoring</p>
        </div>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <EnhancedStateMap
            stateCode={selectedState?.code || 'MP'}
            height="100%"
            showControls={true}
          />
        </div>
      </div>

      {/* DSS Dashboard */}
      <div className="lg:col-span-1">
        <DSSDashboard
          villageId={selectedVillage?.id || 'MP_001'}
          stateCode={selectedState?.code || 'MP'}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Government Header */}
      <div className="bg-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded flex items-center justify-center">
                  <span className="text-blue-900 font-bold text-sm">MTA</span>
                </div>
                <div>
                  <div className="font-semibold text-sm">Ministry of Tribal Affairs</div>
                  <div className="text-xs text-blue-200">Government of India</div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm">FRA Atlas • WebGIS Decision Support System</span>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-800 rounded-full flex items-center justify-center">
                  <span className="text-xs">👤</span>
                </div>
                <span className="text-sm">Admin</span>
                <button className="text-xs bg-blue-800 px-2 py-1 rounded">Logout</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-2">
            <nav className="flex items-center gap-1">
              <button
                onClick={() => navigate('/')}
                className="px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded"
              >
                Home
              </button>
              <span className="text-gray-400">•</span>
              <span className="px-3 py-2 text-sm font-medium text-gray-900">Fra-atlas</span>
            </nav>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-500">
                Last updated: 27/09/2025
              </span>
              <button
                onClick={() => navigate('/dss-test')}
                className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
              >
                DSS Test Page
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">FRA Atlas</h1>
              <p className="text-gray-600">Comprehensive Forest Rights Act monitoring and analysis</p>
            </div>
            
            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setCurrentView('national');
                  setSelectedState(null);
                  setSelectedVillage(null);
                  setSearchParams({});
                }}
                className={`px-3 py-1 rounded text-sm ${
                  currentView === 'national' 
                    ? 'bg-blue-100 text-blue-700 font-medium' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🌍 National Atlas
              </button>
              
              {selectedState && (
                <>
                  <span className="text-gray-400">→</span>
                  <button
                    onClick={() => {
                      setCurrentView('state');
                      setSelectedVillage(null);
                      setSearchParams({ state: selectedState.code });
                    }}
                    className={`px-3 py-1 rounded text-sm ${
                      currentView === 'state' 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    🗺️ {selectedState.name}
                  </button>
                </>
              )}
              
              {selectedVillage && (
                <>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 font-medium rounded text-sm">
                    🏘️ {selectedVillage.name}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {currentView === 'national' && renderNationalView()}
        {currentView === 'state' && renderStateView()}
        {currentView === 'village' && renderVillageView()}
      </div>
    </div>
  );
};

export default FRAAtlas;

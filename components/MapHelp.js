import React, { useState } from 'react';

const MapHelp = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('basics');

  const helpSections = {
    basics: {
      title: '🗺️ Map Basics',
      content: [
        '• Pan: Click and drag to move around',
        '• Zoom: Use mouse wheel or +/- buttons',
        '• Reset: Click "Reset View" to return to India',
        '• Mobile: Use pinch gestures to zoom'
      ]
    },
    layers: {
      title: '🛰️ Satellite Layers',
      content: [
        '• True Color: Natural color satellite imagery',
        '• NDVI: Vegetation health (green = healthy)',
        '• False Color: Highlights vegetation in red',
        '• SWIR: Shows moisture and minerals',
        '• Moisture: Water content visualization'
      ]
    },
    overlays: {
      title: '📍 Vector Overlays',
      content: [
        '• Villages: Click for FRA claim details',
        '• Forests: IFR/CFR/CR boundaries',
        '• Claims: Individual and community claims',
        '• Priority: DSS-identified focus areas',
        '• Schemes: Funding eligibility zones'
      ]
    },
    tools: {
      title: '🔧 Tools & Features',
      content: [
        '• Date Picker: Select imagery date',
        '• Cloud Filter: Adjust cloud cover threshold',
        '• Draw AOI: Create analysis polygons',
        '• Quick Nav: Jump to states (MP/OD/TR/TS)',
        '• Popups: Click features for details'
      ]
    },
    quota: {
      title: '📊 Free Tier Limits',
      content: [
        '• 1000 requests per month (resets monthly)',
        '• Rate limited: 5 seconds between changes',
        '• Fallback: OpenStreetMap when quota exceeded',
        '• Cache: Browser stores tiles to reduce usage',
        '• Tip: Minimize layer/date changes'
      ]
    },
    setup: {
      title: '🔧 Credentials Setup',
      content: [
        '• Currently in Demo Mode (OpenStreetMap only)',
        '• Get free Sentinel Hub account (1000 requests/month)',
        '• Register at sentinel-hub.com',
        '• Apply for EvalKit access',
        '• Add credentials to .env file',
        '• Restart app to enable satellite imagery'
      ]
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="absolute bottom-4 right-4 bg-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg hover:bg-blue-600 z-20"
        title="Map Help"
      >
        ❓
      </button>
    );
  }

  return (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">🗺️ Map Help & Instructions</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ×
          </button>
        </div>
        
        <div className="flex">
          {/* Tabs */}
          <div className="w-48 bg-gray-50 border-r">
            {Object.entries(helpSections).map(([key, section]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full text-left px-4 py-3 text-sm border-b hover:bg-gray-100 ${
                  activeTab === key ? 'bg-blue-50 text-blue-700 border-blue-200' : 'text-gray-700'
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>
          
          {/* Content */}
          <div className="flex-1 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {helpSections[activeTab].title}
            </h3>
            <div className="space-y-2">
              {helpSections[activeTab].content.map((item, index) => (
                <div key={index} className="text-sm text-gray-600">
                  {item}
                </div>
              ))}
            </div>
            
            {activeTab === 'quota' && (
              <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded">
                <div className="text-sm text-orange-700">
                  <strong>💡 Pro Tip:</strong> To get your own Sentinel Hub credentials:
                  <br />1. Visit <a href="https://www.sentinel-hub.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">sentinel-hub.com</a>
                  <br />2. Register for free EvalKit account
                  <br />3. Add credentials to your .env file
                </div>
              </div>
            )}

            {activeTab === 'setup' && (
              <div className="mt-4 space-y-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="text-sm text-blue-700">
                    <strong>📋 Step-by-Step Setup:</strong>
                    <br />1. Visit <a href="https://www.sentinel-hub.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">sentinel-hub.com</a>
                    <br />2. Click "Register" and create account
                    <br />3. Apply for EvalKit (free tier)
                    <br />4. Go to Dashboard → OAuth clients
                    <br />5. Create new client with "Client Credentials"
                  </div>
                </div>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="text-sm text-gray-700">
                    <strong>⚙️ Add to .env file:</strong>
                    <br />
                    <code className="text-xs bg-gray-200 p-1 rounded block mt-1">
                      REACT_APP_SENTINEL_CLIENT_ID=your_client_id<br />
                      REACT_APP_SENTINEL_CLIENT_SECRET=your_secret<br />
                      REACT_APP_SENTINEL_INSTANCE_ID=your_instance_id
                    </code>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'tools' && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <div className="text-sm text-blue-700">
                  <strong>🎯 Quick Start:</strong>
                  <br />1. Select a satellite layer (True Color recommended)
                  <br />2. Choose a recent date
                  <br />3. Click on villages/forests for details
                  <br />4. Use state buttons for quick navigation
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="border-t p-4 bg-gray-50">
          <div className="text-xs text-gray-500 text-center">
            FRA Atlas WebGIS • Powered by Sentinel Hub • Free Tier Active
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapHelp;

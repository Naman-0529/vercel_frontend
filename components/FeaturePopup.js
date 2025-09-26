import React from 'react';
import { getDocumentsByFeature, getDocumentStatus, getOCRQuality } from '../data/documentLinks';

const FeaturePopup = ({ feature, onClose, position }) => {
  if (!feature) return null;

  const props = feature.getProperties();
  const type = props.type;

  const renderContent = () => {
    switch (type) {
      case 'village':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{props.name}</h3>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">🏠 Village</span>
            </div>
            <div className="text-sm text-gray-600">
              <div>📍 {props.district}, {props.state}</div>
              <div>👥 Population: {props.population?.toLocaleString()}</div>
            </div>
            
            {props.claims && (
              <div className="bg-gray-50 p-2 rounded">
                <div className="text-xs font-medium text-gray-700 mb-1">FRA Claims</div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <div className="font-semibold text-blue-600">{props.claims.total}</div>
                    <div className="text-gray-500">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-green-600">{props.claims.approved}</div>
                    <div className="text-gray-500">Approved</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-orange-600">{props.claims.pending}</div>
                    <div className="text-gray-500">Pending</div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Linked Documents */}
            {(() => {
              const docs = getDocumentsByFeature('villages', props.name);
              if (docs.length > 0) {
                return (
                  <div className="bg-blue-50 p-2 rounded">
                    <div className="text-xs font-medium text-blue-700 mb-1">📄 Linked Documents ({docs.length})</div>
                    <div className="space-y-1">
                      {docs.slice(0, 2).map(doc => {
                        const status = getDocumentStatus(doc);
                        const quality = getOCRQuality(doc.ocr_confidence);
                        return (
                          <div key={doc.id} className="text-xs text-blue-600">
                            <div className="flex items-center gap-1">
                              <span>{status.icon}</span>
                              <span className="truncate">{doc.title}</span>
                            </div>
                            <div className="text-blue-500">
                              OCR: {quality.text} • {doc.entities_extracted?.length || 0} entities
                            </div>
                          </div>
                        );
                      })}
                      {docs.length > 2 && (
                        <div className="text-xs text-blue-500">+ {docs.length - 2} more documents</div>
                      )}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📄 View Documents
              </button>
              <button className="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600">
                📊 Analytics
              </button>
            </div>
          </div>
        );

      case 'forest':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{props.name}</h3>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">🌲 {props.category}</span>
            </div>
            <div className="text-sm text-gray-600">
              <div>📐 Area: {props.area_km2} km²</div>
              <div>🏷️ Category: {props.category}</div>
            </div>
            
            <div className="bg-green-50 p-2 rounded">
              <div className="text-xs font-medium text-green-700 mb-1">Forest Rights</div>
              <div className="text-xs text-green-600">
                <div>• Individual Forest Rights (IFR)</div>
                <div>• Community Forest Rights (CFR)</div>
                <div>• Community Resource Rights (CR)</div>
              </div>
            </div>
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">
                🗺️ View Claims
              </button>
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📈 Monitoring
              </button>
            </div>
          </div>
        );

      case 'claim':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Claim {props.claim_id}</h3>
              <span className={`text-xs px-2 py-0.5 rounded ${
                props.status === 'approved' ? 'bg-green-100 text-green-700' : 
                props.status === 'pending' ? 'bg-orange-100 text-orange-700' : 
                'bg-gray-100 text-gray-700'
              }`}>
                📋 {props.status?.toUpperCase()}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div>👤 Claimant: {props.claimant}</div>
              <div>📐 Area: {props.area_hectares} hectares</div>
            </div>
            
            <div className="bg-blue-50 p-2 rounded">
              <div className="text-xs font-medium text-blue-700 mb-1">Claim Details</div>
              <div className="text-xs text-blue-600">
                <div>• Type: Individual Forest Rights</div>
                <div>• Submitted: 2023-03-15</div>
                <div>• Last Updated: 2023-08-22</div>
              </div>
            </div>
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📄 Documents
              </button>
              <button className="text-xs bg-purple-500 text-white px-2 py-1 rounded hover:bg-purple-600">
                ⚖️ Legal Status
              </button>
            </div>
          </div>
        );

      case 'state':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{props.name}</h3>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">🏛️ State</span>
            </div>
            <div className="text-sm text-gray-600">
              <div>🏷️ Code: {props.code}</div>
            </div>
            
            <div className="bg-blue-50 p-2 rounded">
              <div className="text-xs font-medium text-blue-700 mb-1">FRA Implementation</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>Villages: 1,247</div>
                <div>Claims: 3,891</div>
                <div>Approved: 2,456</div>
                <div>Pending: 1,435</div>
              </div>
            </div>
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📊 Dashboard
              </button>
              <button className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">
                🗺️ Zoom In
              </button>
            </div>
          </div>
        );

      case 'priority_area':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Priority Area</h3>
              <span className={`text-xs px-2 py-0.5 rounded ${
                props.priority_level === 'high' ? 'bg-red-100 text-red-700' : 
                props.priority_level === 'medium' ? 'bg-orange-100 text-orange-700' : 
                'bg-yellow-100 text-yellow-700'
              }`}>
                🎯 {props.priority_level?.toUpperCase()}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div>📍 Reason: {props.reason}</div>
              <div>🏠 Villages: {props.villages_affected}</div>
              <div>📐 Area: {props.area_km2} km²</div>
            </div>
            
            <div className="bg-red-50 p-2 rounded">
              <div className="text-xs font-medium text-red-700 mb-1">Recommended Action</div>
              <div className="text-xs text-red-600">{props.recommended_action}</div>
            </div>
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
                🚨 Create Alert
              </button>
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📋 Action Plan
              </button>
            </div>
          </div>
        );

      case 'scheme_eligible':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Scheme Eligibility</h3>
              <span className={`text-xs px-2 py-0.5 rounded ${
                props.eligibility_status === 'eligible' ? 'bg-green-100 text-green-700' : 
                'bg-orange-100 text-orange-700'
              }`}>
                💰 {props.eligibility_status?.toUpperCase()}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div>🏷️ Scheme: {props.scheme_name}</div>
              <div>👥 Beneficiaries: {props.beneficiaries}</div>
              <div>💵 Funding: {props.funding_available}</div>
              {props.deadline && <div>📅 Deadline: {props.deadline}</div>}
            </div>
            
            {props.conditions && (
              <div className="bg-orange-50 p-2 rounded">
                <div className="text-xs font-medium text-orange-700 mb-1">Conditions</div>
                <div className="text-xs text-orange-600">{props.conditions}</div>
              </div>
            )}
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">
                📝 Apply
              </button>
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                📄 Details
              </button>
            </div>
          </div>
        );

      case 'intervention_zone':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Intervention Zone</h3>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                🔧 {props.intervention_type?.replace('_', ' ').toUpperCase()}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div>👥 Target: {props.target_audience}</div>
              <div>⏱️ Duration: {props.duration_months} months</div>
              <div>💵 Budget: {props.budget}</div>
              <div>🏢 Agency: {props.implementing_agency}</div>
            </div>
            
            <div className="bg-purple-50 p-2 rounded">
              <div className="text-xs font-medium text-purple-700 mb-1">Implementation Status</div>
              <div className="text-xs text-purple-600">
                <div>• Planning Phase: Complete</div>
                <div>• Resource Allocation: In Progress</div>
                <div>• Execution: Pending</div>
              </div>
            </div>
            
            <div className="flex gap-1 pt-2">
              <button className="text-xs bg-purple-500 text-white px-2 py-1 rounded hover:bg-purple-600">
                📊 Progress
              </button>
              <button className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                👥 Team
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-900">Feature Details</h3>
            <div className="text-sm text-gray-600">
              {Object.entries(props).map(([key, value]) => (
                <div key={key}>
                  <span className="font-medium">{key}:</span> {String(value)}
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className="absolute z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-64 max-w-sm"
      style={{
        left: position?.x || 0,
        top: position?.y || 0,
        transform: 'translate(-50%, -100%)',
        marginTop: '-10px'
      }}
    >
      <button
        onClick={onClose}
        className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-lg leading-none"
      >
        ×
      </button>
      
      {renderContent()}
      
      {/* Arrow pointing down */}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2">
        <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white"></div>
      </div>
    </div>
  );
};

export default FeaturePopup;

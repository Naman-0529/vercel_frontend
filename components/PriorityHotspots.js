import React, { useState, useEffect } from 'react';
import { MapPinIcon, ExclamationTriangleIcon, ClockIcon, UsersIcon } from '@heroicons/react/24/outline';

const PriorityHotspots = ({ selectedState, onHotspotClick }) => {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, high, medium, low

  useEffect(() => {
    loadHotspots();
  }, [selectedState]);

  const loadHotspots = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedState) params.append('state', selectedState);
      
      const response = await fetch(`/api/fra/priority-hotspots?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setHotspots(data.data);
      }
    } catch (error) {
      console.error('Error loading hotspots:', error);
      // Use mock data
      setHotspots([
        {
          id: 'MP_HOTSPOT_1',
          name: 'Bastar Forest Region',
          state: 'MP',
          district: 'Bastar',
          priority: 'high',
          villages: 23,
          totalClaims: 456,
          pendingClaims: 234,
          issues: ['delayed_processing', 'documentation_gaps', 'boundary_disputes'],
          coordinates: [19.0728, 81.9804],
          interventionNeeded: 'Immediate survey and documentation support',
          estimatedBeneficiaries: 1250,
          lastAssessed: '2024-01-10'
        },
        {
          id: 'OD_HOTSPOT_1',
          name: 'Mayurbhanj Hills',
          state: 'OD',
          district: 'Mayurbhanj',
          priority: 'high',
          villages: 18,
          totalClaims: 342,
          pendingClaims: 198,
          issues: ['tribal_displacement', 'mining_conflicts', 'forest_degradation'],
          coordinates: [21.9288, 86.7378],
          interventionNeeded: 'Conflict resolution and livelihood support',
          estimatedBeneficiaries: 890,
          lastAssessed: '2024-01-08'
        },
        {
          id: 'TR_HOTSPOT_1',
          name: 'Dhalai Forest Area',
          state: 'TR',
          district: 'Dhalai',
          priority: 'medium',
          villages: 12,
          totalClaims: 234,
          pendingClaims: 89,
          issues: ['infrastructure_access', 'capacity_building'],
          coordinates: [23.8315, 91.8687],
          interventionNeeded: 'Training and infrastructure development',
          estimatedBeneficiaries: 567,
          lastAssessed: '2024-01-12'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[priority] || colors.medium;
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'high') return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
    if (priority === 'medium') return <ClockIcon className="h-4 w-4 text-yellow-500" />;
    return <MapPinIcon className="h-4 w-4 text-green-500" />;
  };

  const formatIssues = (issues) => {
    return issues.map(issue => 
      issue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    ).join(', ');
  };

  const filteredHotspots = filter === 'all' 
    ? hotspots 
    : hotspots.filter(h => h.priority === filter);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            🔥 Priority Hotspots
            {selectedState && (
              <span className="text-sm font-normal text-gray-600">
                ({selectedState})
              </span>
            )}
          </h3>
          <div className="text-sm text-gray-500">
            {filteredHotspots.length} hotspot{filteredHotspots.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1">
          {['all', 'high', 'medium', 'low'].map(priority => (
            <button
              key={priority}
              onClick={() => setFilter(priority)}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                filter === priority
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {priority === 'all' ? 'All' : priority.charAt(0).toUpperCase() + priority.slice(1)}
              {priority !== 'all' && (
                <span className="ml-1 text-xs">
                  ({hotspots.filter(h => h.priority === priority).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Hotspots List */}
      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {filteredHotspots.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MapPinIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>No hotspots found</p>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="text-blue-600 hover:text-blue-700 text-sm mt-1"
              >
                View all hotspots
              </button>
            )}
          </div>
        ) : (
          filteredHotspots.map(hotspot => (
            <div
              key={hotspot.id}
              onClick={() => onHotspotClick && onHotspotClick(hotspot)}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getPriorityIcon(hotspot.priority)}
                  <h4 className="font-semibold text-gray-900">{hotspot.name}</h4>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(hotspot.priority)}`}>
                  {hotspot.priority.toUpperCase()}
                </span>
              </div>

              {/* Location */}
              <div className="text-sm text-gray-600 mb-2">
                📍 {hotspot.district}, {hotspot.state}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-3 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-blue-600">{hotspot.villages}</div>
                  <div className="text-gray-500 text-xs">Villages</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-orange-600">{hotspot.pendingClaims}</div>
                  <div className="text-gray-500 text-xs">Pending</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-green-600">{hotspot.estimatedBeneficiaries}</div>
                  <div className="text-gray-500 text-xs">Beneficiaries</div>
                </div>
              </div>

              {/* Issues */}
              <div className="mb-3">
                <div className="text-xs font-medium text-gray-700 mb-1">Key Issues:</div>
                <div className="text-xs text-gray-600 bg-gray-50 rounded px-2 py-1">
                  {formatIssues(hotspot.issues)}
                </div>
              </div>

              {/* Intervention */}
              <div className="mb-2">
                <div className="text-xs font-medium text-gray-700 mb-1">Intervention Needed:</div>
                <div className="text-xs text-gray-600">
                  {hotspot.interventionNeeded}
                </div>
              </div>

              {/* Last Assessed */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Last assessed: {new Date(hotspot.lastAssessed).toLocaleDateString()}</span>
                <button className="text-blue-600 hover:text-blue-700 font-medium">
                  View Details →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary Footer */}
      {filteredHotspots.length > 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-gray-900">
                {filteredHotspots.reduce((sum, h) => sum + h.villages, 0)}
              </div>
              <div className="text-gray-600 text-xs">Total Villages</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-gray-900">
                {filteredHotspots.reduce((sum, h) => sum + h.pendingClaims, 0)}
              </div>
              <div className="text-gray-600 text-xs">Pending Claims</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-gray-900">
                {filteredHotspots.reduce((sum, h) => sum + h.estimatedBeneficiaries, 0).toLocaleString()}
              </div>
              <div className="text-gray-600 text-xs">Beneficiaries</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriorityHotspots;

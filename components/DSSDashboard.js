import React, { useState, useEffect } from 'react';
import { ChartBarIcon, MapIcon, CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const DSSDashboard = ({ villageId, stateCode, onRecommendationClick }) => {
  const [recommendations, setRecommendations] = useState(null);
  const [villageEligibility, setVillageEligibility] = useState(null);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedScheme, setSelectedScheme] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    fetchDSSData();
  }, [villageId, stateCode]);

  const fetchDSSData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch area recommendations
      const recResponse = await fetch(`/api/dss/recommendations?state=${stateCode || 'MP'}`);
      const recData = await recResponse.json();
      
      if (recData.success) {
        setRecommendations(recData.data);
      }

      // Fetch village-specific eligibility if villageId provided
      if (villageId) {
        const eligResponse = await fetch(`/api/dss/village/${villageId}/eligibility`);
        const eligData = await eligResponse.json();
        
        if (eligData.success) {
          setVillageEligibility(eligData.data);
        }
      }

      // Fetch available schemes
      const schemesResponse = await fetch('/api/dss/schemes');
      const schemesData = await schemesResponse.json();
      
      if (schemesData.success) {
        setSchemes(schemesData.data.schemes);
      }

    } catch (err) {
      console.error('Error fetching DSS data:', err);
      setError('Failed to load DSS recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (recommendationId, feedbackType, notes = '') => {
    try {
      await fetch('/api/dss/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          village_id: villageId,
          recommendation_id: recommendationId,
          feedback_type: feedbackType,
          notes,
          user_id: 'current_user' // In real app, get from auth context
        })
      });
      
      // Refresh data after feedback
      fetchDSSData();
    } catch (err) {
      console.error('Error submitting feedback:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            <div className="h-3 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      </div>
    );
  }

  const getSchemeIcon = (schemeId) => {
    const icons = {
      'PM_KISAN': '🌾',
      'JAL_JEEVAN_MISSION': '💧',
      'MGNREGA': '🔨',
      'DAJGUA': '🏘️'
    };
    return icons[schemeId] || '📋';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (eligible) => {
    return eligible ? (
      <CheckCircleIcon className="h-5 w-5 text-green-500" />
    ) : (
      <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <ChartBarIcon className="h-6 w-6 mr-2 text-blue-600" />
            Decision Support System
          </h2>
          <div className="flex gap-2">
            <select
              value={selectedScheme}
              onChange={(e) => setSelectedScheme(e.target.value)}
              className="text-sm border border-gray-300 rounded px-3 py-1"
            >
              <option value="all">All Schemes</option>
              {schemes.map(scheme => (
                <option key={scheme.id} value={scheme.id}>{scheme.name}</option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded px-3 py-1"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        {recommendations && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{recommendations.summary.total_villages}</div>
              <div className="text-sm text-blue-600">Villages Analyzed</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Object.values(recommendations.by_scheme).reduce((sum, scheme) => sum + scheme.total_eligible, 0)}
              </div>
              <div className="text-sm text-green-600">Total Eligible</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{recommendations.interventions.length}</div>
              <div className="text-sm text-yellow-600">Interventions</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{recommendations.priority_zones.high.length}</div>
              <div className="text-sm text-red-600">High Priority Zones</div>
            </div>
          </div>
        )}
      </div>

      {/* Village-Specific Eligibility */}
      {villageEligibility && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Village Eligibility Analysis</h3>
          <div className="grid gap-4">
            {Object.entries(villageEligibility.scheme_evaluations).map(([schemeId, evaluation]) => {
              if (selectedScheme !== 'all' && schemeId !== selectedScheme) return null;
              if (priorityFilter !== 'all' && evaluation.eligibility?.priority_level !== priorityFilter) return null;

              return (
                <div key={schemeId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getSchemeIcon(schemeId)}</span>
                      <div>
                        <h4 className="font-semibold">{evaluation.scheme_name}</h4>
                        <p className="text-sm text-gray-600">
                          Confidence: {Math.round((evaluation.eligibility?.confidence || 0) * 100)}%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(evaluation.eligibility?.priority_level)}`}>
                        {evaluation.eligibility?.priority_level?.toUpperCase()}
                      </span>
                      {getStatusIcon(evaluation.eligibility?.eligible)}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-2">Eligibility Reasons:</div>
                    <ul className="text-sm space-y-1">
                      {evaluation.eligibility?.reasons?.map((reason, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-gray-400 mr-2">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {evaluation.eligibility?.eligible && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleFeedback(schemeId, 'accept')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleFeedback(schemeId, 'reject')}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => onRecommendationClick && onRecommendationClick(evaluation)}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Area-wide Recommendations */}
      {recommendations && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Area Recommendations</h3>
          
          {/* Scheme-wise Summary */}
          <div className="mb-6">
            <h4 className="font-medium mb-3">Scheme Eligibility Summary</h4>
            <div className="grid gap-3">
              {Object.entries(recommendations.by_scheme).map(([schemeId, schemeData]) => {
                if (selectedScheme !== 'all' && schemeId !== selectedScheme) return null;

                const eligibilityRate = Math.round((schemeData.total_eligible / schemeData.total_evaluated) * 100);
                
                return (
                  <div key={schemeId} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center">
                      <span className="text-xl mr-3">{getSchemeIcon(schemeId)}</span>
                      <div>
                        <div className="font-medium">{schemeData.scheme_name}</div>
                        <div className="text-sm text-gray-600">
                          {schemeData.total_eligible} of {schemeData.total_evaluated} villages eligible
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-green-600">{eligibilityRate}%</div>
                      <div className="text-xs text-gray-500">Eligibility Rate</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority Interventions */}
          <div>
            <h4 className="font-medium mb-3">Recommended Interventions</h4>
            <div className="space-y-3">
              {recommendations.interventions.map((intervention, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <MapIcon className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="font-medium">{intervention.description}</span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(intervention.priority)}`}>
                      {intervention.priority.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 grid grid-cols-2 gap-4">
                    <div>Target Villages: {intervention.target_villages}</div>
                    {intervention.estimated_beneficiaries && (
                      <div>Est. Beneficiaries: {intervention.estimated_beneficiaries}</div>
                    )}
                    {intervention.eligibility_rate && (
                      <div>Eligibility Rate: {intervention.eligibility_rate}%</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Available Schemes Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Available Schemes</h3>
        <div className="grid gap-3">
          {schemes.map(scheme => (
            <div key={scheme.id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
              <div className="flex items-center">
                <span className="text-xl mr-3">{getSchemeIcon(scheme.id)}</span>
                <div>
                  <div className="font-medium">{scheme.name}</div>
                  <div className="text-sm text-gray-600">{scheme.description}</div>
                  <div className="text-xs text-gray-500 mt-1">{scheme.ministry}</div>
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="text-green-600 font-medium">{scheme.benefit}</div>
                <div className="text-gray-500">
                  {scheme.eligibility_criteria_count.primary} primary criteria
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DSSDashboard;

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const DSSMapLayers = ({ 
  map, 
  dssData, 
  visibleLayers = {}, 
  onFeatureClick,
  layerOpacity = 0.7 
}) => {
  const layerGroupsRef = useRef({});

  useEffect(() => {
    if (!map || !dssData) return;

    // Clear existing DSS layers
    Object.values(layerGroupsRef.current).forEach(layer => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
    layerGroupsRef.current = {};

    // Add priority zones layer
    if (visibleLayers.priorityZones && dssData.priority_zones) {
      const priorityLayer = createPriorityZonesLayer(dssData.priority_zones);
      layerGroupsRef.current.priorityZones = priorityLayer;
      priorityLayer.addTo(map);
    }

    // Add scheme eligibility layer
    if (visibleLayers.schemeEligibility && dssData.by_village) {
      const eligibilityLayer = createSchemeEligibilityLayer(dssData.by_village);
      layerGroupsRef.current.schemeEligibility = eligibilityLayer;
      eligibilityLayer.addTo(map);
    }

    // Add intervention zones layer
    if (visibleLayers.interventions && dssData.interventions) {
      const interventionLayer = createInterventionLayer(dssData.interventions);
      layerGroupsRef.current.interventions = interventionLayer;
      interventionLayer.addTo(map);
    }

    // Cleanup function
    return () => {
      Object.values(layerGroupsRef.current).forEach(layer => {
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      });
    };
  }, [map, dssData, visibleLayers, layerOpacity, onFeatureClick]);

  const createPriorityZonesLayer = (priorityZones) => {
    const layer = L.layerGroup();

    // Sample coordinates for priority zones (in real app, get from village coordinates)
    const zoneCoordinates = {
      high: [
        { center: [23.2599, 77.4126], radius: 15000, villages: priorityZones.high },
        { center: [20.9517, 85.0985], radius: 12000, villages: priorityZones.high }
      ],
      medium: [
        { center: [23.8315, 91.8687], radius: 10000, villages: priorityZones.medium }
      ],
      low: [
        { center: [22.5985, 75.2975], radius: 8000, villages: priorityZones.low }
      ]
    };

    const colors = {
      high: { color: '#dc2626', fillColor: '#fca5a5', fillOpacity: 0.3 },
      medium: { color: '#d97706', fillColor: '#fcd34d', fillOpacity: 0.25 },
      low: { color: '#059669', fillColor: '#86efac', fillOpacity: 0.2 }
    };

    Object.entries(zoneCoordinates).forEach(([priority, zones]) => {
      zones.forEach((zone, idx) => {
        if (zone.villages.length > 0) {
          const circle = L.circle(zone.center, {
            radius: zone.radius,
            ...colors[priority],
            weight: 2,
            opacity: layerOpacity
          });

          circle.bindPopup(`
            <div class="p-3">
              <h4 class="font-semibold text-lg capitalize">${priority} Priority Zone</h4>
              <div class="mt-2 space-y-1 text-sm">
                <p><strong>Villages:</strong> ${zone.villages.length}</p>
                <p><strong>Priority Level:</strong> <span class="capitalize font-medium">${priority}</span></p>
                <p><strong>Intervention Required:</strong> ${priority === 'high' ? 'Immediate' : priority === 'medium' ? 'Within 6 months' : 'Within 1 year'}</p>
              </div>
              <div class="mt-3">
                <button class="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700" onclick="window.dssMapHandler && window.dssMapHandler('priority_zone', '${priority}')">
                  View Details
                </button>
              </div>
            </div>
          `);

          circle.on('click', () => {
            if (onFeatureClick) {
              onFeatureClick({
                type: 'priority_zone',
                priority,
                villages: zone.villages,
                coordinates: zone.center
              });
            }
          });

          layer.addLayer(circle);
        }
      });
    });

    return layer;
  };

  const createSchemeEligibilityLayer = (villageData) => {
    const layer = L.layerGroup();

    // Sample village coordinates (in real app, get from village database)
    const villageCoords = {
      'MP_001': [21.8234, 75.6102],
      'MP_002': [22.5985, 75.2975],
      'OD_001': [21.9288, 86.7378],
      'TR_001': [23.8315, 91.8687]
    };

    Object.entries(villageData).forEach(([villageId, schemes]) => {
      const coords = villageCoords[villageId];
      if (!coords) return;

      // Calculate overall eligibility score
      const eligibleSchemes = Object.values(schemes).filter(s => s.eligibility?.eligible);
      const totalSchemes = Object.keys(schemes).length;
      const eligibilityRate = eligibleSchemes.length / totalSchemes;

      // Determine marker color based on eligibility
      let markerColor = '#ef4444'; // Red for low eligibility
      if (eligibilityRate >= 0.7) markerColor = '#10b981'; // Green for high eligibility
      else if (eligibilityRate >= 0.4) markerColor = '#f59e0b'; // Yellow for medium eligibility

      const marker = L.circleMarker(coords, {
        radius: 8 + (eligibilityRate * 12), // Size based on eligibility
        fillColor: markerColor,
        color: '#ffffff',
        weight: 2,
        opacity: layerOpacity,
        fillOpacity: 0.8
      });

      // Create detailed popup
      const eligibleList = eligibleSchemes.map(s => `
        <div class="flex items-center justify-between py-1">
          <span class="text-sm">${s.scheme_name}</span>
          <span class="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">${Math.round(s.eligibility.confidence * 100)}%</span>
        </div>
      `).join('');

      marker.bindPopup(`
        <div class="p-3 max-w-xs">
          <h4 class="font-semibold text-lg">${schemes[Object.keys(schemes)[0]]?.village_name || villageId}</h4>
          <div class="mt-2">
            <div class="text-sm font-medium mb-2">Scheme Eligibility: ${eligibleSchemes.length}/${totalSchemes}</div>
            <div class="space-y-1 max-h-32 overflow-y-auto">
              ${eligibleList}
            </div>
          </div>
          <div class="mt-3 pt-2 border-t">
            <div class="text-xs text-gray-600">Overall Rate: ${Math.round(eligibilityRate * 100)}%</div>
            <button class="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700" onclick="window.dssMapHandler && window.dssMapHandler('village_eligibility', '${villageId}')">
              View Full Analysis
            </button>
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onFeatureClick) {
          onFeatureClick({
            type: 'village_eligibility',
            village_id: villageId,
            schemes,
            eligibility_rate: eligibilityRate,
            coordinates: coords
          });
        }
      });

      layer.addLayer(marker);
    });

    return layer;
  };

  const createInterventionLayer = (interventions) => {
    const layer = L.layerGroup();

    // Sample intervention zone coordinates
    const interventionZones = [
      { center: [23.0, 77.0], radius: 20000, type: 'infrastructure' },
      { center: [21.5, 85.5], radius: 15000, type: 'livelihood' },
      { center: [23.5, 91.5], radius: 12000, type: 'scheme_implementation' }
    ];

    interventions.forEach((intervention, idx) => {
      const zone = interventionZones[idx % interventionZones.length];
      if (!zone) return;

      const colors = {
        infrastructure_development: { color: '#7c3aed', fillColor: '#c4b5fd' },
        scheme_implementation: { color: '#059669', fillColor: '#86efac' },
        livelihood_support: { color: '#dc2626', fillColor: '#fca5a5' }
      };

      const style = colors[intervention.type] || colors.scheme_implementation;

      const polygon = L.circle(zone.center, {
        radius: zone.radius,
        ...style,
        fillOpacity: 0.2,
        weight: 2,
        opacity: layerOpacity,
        dashArray: '5, 5' // Dashed border for interventions
      });

      polygon.bindPopup(`
        <div class="p-3">
          <h4 class="font-semibold text-lg">Intervention Zone</h4>
          <div class="mt-2 space-y-2 text-sm">
            <div><strong>Type:</strong> ${intervention.type.replace('_', ' ').toUpperCase()}</div>
            <div><strong>Priority:</strong> <span class="capitalize font-medium">${intervention.priority}</span></div>
            <div><strong>Target Villages:</strong> ${intervention.target_villages}</div>
            ${intervention.estimated_beneficiaries ? `<div><strong>Est. Beneficiaries:</strong> ${intervention.estimated_beneficiaries}</div>` : ''}
            <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
              ${intervention.description}
            </div>
          </div>
          <div class="mt-3">
            <button class="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700" onclick="window.dssMapHandler && window.dssMapHandler('intervention', '${idx}')">
              Plan Intervention
            </button>
          </div>
        </div>
      `);

      polygon.on('click', () => {
        if (onFeatureClick) {
          onFeatureClick({
            type: 'intervention',
            intervention,
            coordinates: zone.center
          });
        }
      });

      layer.addLayer(polygon);
    });

    return layer;
  };

  // Set up global handler for popup buttons
  useEffect(() => {
    window.dssMapHandler = (type, id) => {
      if (onFeatureClick) {
        onFeatureClick({ type: 'popup_action', action_type: type, id });
      }
    };

    return () => {
      delete window.dssMapHandler;
    };
  }, [onFeatureClick]);

  return null; // This component doesn't render anything directly
};

export default DSSMapLayers;

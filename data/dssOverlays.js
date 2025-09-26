// DSS (Decision Support System) overlays for priority areas and scheme eligibility

export const priorityAreas = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "priority_area",
        priority_level: "high",
        reason: "High pending claims density",
        villages_affected: 15,
        area_km2: 45.2,
        recommended_action: "Expedite claim processing"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [77.8, 22.0],
          [78.0, 22.0],
          [78.0, 22.2],
          [77.8, 22.2],
          [77.8, 22.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "priority_area",
        priority_level: "medium",
        reason: "Forest degradation detected",
        villages_affected: 8,
        area_km2: 28.7,
        recommended_action: "Conservation measures needed"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [86.0, 21.4],
          [86.3, 21.4],
          [86.3, 21.7],
          [86.0, 21.7],
          [86.0, 21.4]
        ]]
      }
    }
  ]
};

export const schemeEligibility = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "scheme_eligible",
        scheme_name: "PM-KISAN Forest Rights",
        eligibility_status: "eligible",
        beneficiaries: 156,
        funding_available: "₹2.5 Cr",
        deadline: "2024-03-31"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [80.4, 22.1],
          [80.8, 22.1],
          [80.8, 22.5],
          [80.4, 22.5],
          [80.4, 22.1]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "scheme_eligible",
        scheme_name: "Tribal Development Fund",
        eligibility_status: "conditional",
        beneficiaries: 89,
        funding_available: "₹1.8 Cr",
        conditions: "Requires community consent documentation"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [85.8, 21.3],
          [86.4, 21.3],
          [86.4, 21.8],
          [85.8, 21.8],
          [85.8, 21.3]
        ]]
      }
    }
  ]
};

export const interventionZones = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "intervention_zone",
        intervention_type: "capacity_building",
        target_audience: "Gram Sabha members",
        duration_months: 6,
        budget: "₹15 Lakh",
        implementing_agency: "State Forest Department"
      },
      geometry: {
        type: "Point",
        coordinates: [77.9, 22.1]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "intervention_zone",
        intervention_type: "technology_support",
        target_audience: "Claims processing officers",
        duration_months: 3,
        budget: "₹8 Lakh",
        implementing_agency: "NIC"
      },
      geometry: {
        type: "Point",
        coordinates: [86.1, 21.6]
      }
    }
  ]
};

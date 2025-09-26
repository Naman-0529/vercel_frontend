// Sample GeoJSON data for demonstration
// In production, this would come from your backend API

export const sampleVillages = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "village",
        name: "Jharia Village",
        state: "Madhya Pradesh",
        district: "Betul",
        population: 1250,
        claims: { total: 45, approved: 32, pending: 13 }
      },
      geometry: {
        type: "Point",
        coordinates: [77.9, 22.1]
      }
    },
    {
      type: "Feature", 
      properties: {
        type: "village",
        name: "Kanha Village",
        state: "Madhya Pradesh", 
        district: "Mandla",
        population: 890,
        claims: { total: 28, approved: 25, pending: 3 }
      },
      geometry: {
        type: "Point",
        coordinates: [80.6, 22.3]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "village", 
        name: "Simlipal Village",
        state: "Odisha",
        district: "Mayurbhanj",
        population: 1100,
        claims: { total: 67, approved: 45, pending: 22 }
      },
      geometry: {
        type: "Point",
        coordinates: [86.1, 21.6]
      }
    }
  ]
};

export const sampleForests = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "forest",
        name: "Kanha National Park Buffer",
        category: "IFR",
        area_km2: 125.4
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [80.5, 22.2],
          [80.7, 22.2], 
          [80.7, 22.4],
          [80.5, 22.4],
          [80.5, 22.2]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "forest",
        name: "Simlipal Reserve Forest",
        category: "CFR", 
        area_km2: 89.7
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [86.0, 21.5],
          [86.2, 21.5],
          [86.2, 21.7], 
          [86.0, 21.7],
          [86.0, 21.5]
        ]]
      }
    }
  ]
};

export const sampleClaims = {
  type: "FeatureCollection", 
  features: [
    {
      type: "Feature",
      properties: {
        type: "claim",
        claim_id: "MP-BT-2023-001",
        status: "approved",
        area_hectares: 2.5,
        claimant: "Jharia Gram Sabha"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [77.88, 22.08],
          [77.92, 22.08],
          [77.92, 22.12], 
          [77.88, 22.12],
          [77.88, 22.08]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "claim", 
        claim_id: "OD-MY-2023-045",
        status: "pending",
        area_hectares: 4.2,
        claimant: "Simlipal Tribal Committee"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [86.08, 21.58],
          [86.14, 21.58],
          [86.14, 21.64],
          [86.08, 21.64], 
          [86.08, 21.58]
        ]]
      }
    }
  ]
};

export const sampleStates = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        type: "state",
        name: "Madhya Pradesh",
        code: "MP"
      },
      geometry: {
        type: "Polygon", 
        coordinates: [[
          [74.0, 21.0],
          [82.0, 21.0],
          [82.0, 26.0],
          [74.0, 26.0],
          [74.0, 21.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        type: "state",
        name: "Odisha", 
        code: "OD"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [81.0, 17.5],
          [87.5, 17.5], 
          [87.5, 22.5],
          [81.0, 22.5],
          [81.0, 17.5]
        ]]
      }
    }
  ]
};

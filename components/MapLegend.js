import React from 'react';

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-2 text-xs">
    <span className="inline-block w-3.5 h-3.5 rounded-full" style={{ backgroundColor: color }} />
    <span className="text-dark-300">{label}</span>
  </div>
);

const MapLegend = () => {
  return (
    <div className="absolute bottom-3 left-3 bg-white/90 text-gray-900 border border-gray-200 rounded-md shadow px-3 py-2 space-y-1">
      <div className="text-xs font-semibold">Legend</div>
      <LegendItem color="#22c55e" label="Approved" />
      <LegendItem color="#f59e0b" label="Pending" />
      <LegendItem color="#3b82f6" label="Other" />
    </div>
  );
};

export default MapLegend;

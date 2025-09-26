import React from 'react';

const MapFilters = ({
  states = [],
  statuses = [],
  assetTypes = [],
  filters,
  onChange,
}) => {
  return (
    <div className="bg-dark-900/70 backdrop-blur rounded-lg border border-dark-800 p-3 flex flex-col md:flex-row gap-3">
      <div className="flex-1">
        <label className="block text-xs text-dark-400 mb-1">State</label>
        <select
          value={filters.state}
          onChange={(e) => onChange({ ...filters, state: e.target.value })}
          className="w-full bg-dark-800 text-white border border-dark-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-600"
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <label className="block text-xs text-dark-400 mb-1">Claim Status</label>
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="w-full bg-dark-800 text-white border border-dark-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-success-600"
        >
          <option value="">All</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <label className="block text-xs text-dark-400 mb-1">Asset Type</label>
        <select
          value={filters.assetType}
          onChange={(e) => onChange({ ...filters, assetType: e.target.value })}
          className="w-full bg-dark-800 text-white border border-dark-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-warning-600"
        >
          <option value="">All</option>
          {assetTypes.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>
      <div className="self-end">
        <button
          onClick={() => onChange({ state: '', status: '', assetType: '' })}
          className="px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-dark-700 rounded-md text-sm"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default MapFilters;

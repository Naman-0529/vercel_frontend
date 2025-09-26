import React from 'react';

const Toggle = ({ label, checked, onChange, color }) => (
  <label className="inline-flex items-center gap-2 text-xs mr-3 select-none">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-3.5 w-3.5 rounded border-dark-600 bg-dark-900 text-primary-600 focus:ring-primary-600"
    />
    <span className="inline-flex items-center gap-1">
      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-dark-300">{label}</span>
    </span>
  </label>
);

const MapLayerToggles = ({
  visible,
  onChange
}) => {
  return (
    <div className="absolute top-3 right-3 bg-white/95 text-gray-900 border border-gray-200 rounded-md shadow px-3 py-2">
      <div className="text-xs font-semibold mb-1">Layers</div>
      <div className="flex flex-wrap items-center">
        <Toggle label="IFR" checked={visible.IFR} onChange={(v) => onChange({ ...visible, IFR: v })} color="#8b5cf6" />
        <Toggle label="CR" checked={visible.CR} onChange={(v) => onChange({ ...visible, CR: v })} color="#ec4899" />
        <Toggle label="CFR" checked={visible.CFR} onChange={(v) => onChange({ ...visible, CFR: v })} color="#f97316" />
        <Toggle label="Assets" checked={visible.ASSETS} onChange={(v) => onChange({ ...visible, ASSETS: v })} color="#06b6d4" />
      </div>
    </div>
  );
};

export default MapLayerToggles;

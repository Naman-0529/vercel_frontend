import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import villagesData from '../data/villages.json';
import CompositionDonut from '../components/CompositionDonut';

const AssetMapping = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stateFilter, setStateFilter] = useState('');
  const [villageId, setVillageId] = useState('');

  // Initialize selection from URL if available
  useEffect(() => {
    const id = searchParams.get('id');
    const v = villagesData.villages.find(x => x.id === id) || villagesData.villages[0];
    if (v) {
      setVillageId(v.id);
      setStateFilter(v.state);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const states = useMemo(() => {
    const set = new Set(villagesData.villages.map(v => v.state));
    return Array.from(set).sort();
  }, []);

  const villagesForState = useMemo(() => (
    villagesData.villages.filter(v => !stateFilter || v.state === stateFilter)
  ), [stateFilter]);

  const selectedVillage = useMemo(() => (
    villagesData.villages.find(v => v.id === villageId) || villagesForState[0] || null
  ), [villageId, villagesForState]);

  useEffect(() => {
    if (selectedVillage) {
      const next = {};
      next.id = selectedVillage.id;
      next.state = selectedVillage.state;
      setSearchParams(next);
    }
  }, [selectedVillage, setSearchParams]);

  const agri = selectedVillage?.assets.agricultureAreaSqKm || 0;
  const forest = selectedVillage?.assets.forestCoverSqKm || 0;
  const water = selectedVillage?.assets.waterBodiesSqKm || 0;
  const totalArea = agri + forest + water;
  const approvalRate = selectedVillage ? Math.round((selectedVillage.claims.approved / Math.max(1, selectedVillage.claims.total)) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Asset Mapping</h1>
        {selectedVillage && (
          <Link
            to={`/atlas?id=${selectedVillage.id}&state=${encodeURIComponent(selectedVillage.state)}`}
            className="text-sm px-3 py-1.5 rounded-md border border-dark-700 bg-dark-800 hover:bg-dark-700"
          >
            View on Map
          </Link>
        )}
      </div>

      {/* Controls */}
      <div className="bg-dark-900/70 backdrop-blur rounded-lg border border-dark-800 p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-dark-400 mb-1">State</label>
          <select
            value={stateFilter}
            onChange={(e) => { setStateFilter(e.target.value); setVillageId(''); }}
            className="w-full bg-dark-800 text-white border border-dark-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-600"
          >
            <option value="">All States</option>
            {states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-dark-400 mb-1">Village</label>
          <select
            value={selectedVillage?.id || ''}
            onChange={(e) => setVillageId(e.target.value)}
            className="w-full bg-dark-800 text-white border border-dark-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-success-600"
          >
            {villagesForState.map(v => (
              <option key={v.id} value={v.id}>{v.name}, {v.district} ({v.state})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analysis Panel */}
      {!selectedVillage ? (
        <div className="text-dark-400">No village selected.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Key stats */}
          <div className="space-y-3">
            <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
              <div className="text-sm text-dark-300">Location</div>
              <div className="text-white font-semibold mt-1">{selectedVillage.name}</div>
              <div className="text-xs text-dark-400">{selectedVillage.district}, {selectedVillage.state}</div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
                <div className="text-[11px] text-dark-400">Agri Area</div>
                <div className="text-primary-400 text-xl font-semibold">{agri} km²</div>
              </div>
              <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
                <div className="text-[11px] text-dark-400">Forest Cover</div>
                <div className="text-success-400 text-xl font-semibold">{forest} km²</div>
              </div>
              <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
                <div className="text-[11px] text-dark-400">Water Bodies</div>
                <div className="text-sky-400 text-xl font-semibold">{water} km²</div>
              </div>
            </div>

            <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
              <div className="text-[11px] text-dark-400">Total Area (tracked)</div>
              <div className="text-white text-xl font-semibold">{totalArea.toFixed(1)} km²</div>
            </div>

            <div className="bg-dark-800 rounded-lg border border-dark-700 p-4">
              <div className="text-[11px] text-dark-400">Approval Rate</div>
              <div className="text-success-400 text-2xl font-semibold">{approvalRate}%</div>
              <div className="text-xs text-dark-400">{selectedVillage.claims.approved}/{selectedVillage.claims.total} approved</div>
            </div>
          </div>

          {/* Right: Composition donut */}
          <div className="lg:col-span-2 bg-dark-800 rounded-lg border border-dark-700 p-4">
            <div className="text-white font-semibold mb-2">Asset Composition</div>
            <CompositionDonut agri={agri} forest={forest} water={water} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetMapping;

import React from 'react';
import { useNavigate } from 'react-router-dom';
// Legacy Landing page - Dashboard is now the home page
import statesData from '../data/states.json';
import NewsPanel from '../components/NewsPanel';
import StateCharts from '../components/StateCharts';
import dssData from '../data/dss.json';
import { useAppState } from '../context/AppState';
import FRAAtlas from './FRAAtlas';

const stateCodeToName = Object.fromEntries(statesData.states.map(s => [s.code, s.name]));

const Landing = () => {
  const navigate = useNavigate();
  const { setSelectedState } = useAppState();

  const totals = statesData.states.reduce(
    (acc, s) => {
      acc.totalClaims += s.stats.totalClaims;
      acc.approvedPattas += s.stats.approvedPattas;
      acc.pending += s.stats.pending;
      return acc;
    },
    { totalClaims: 0, approvedPattas: 0, pending: 0 }
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">FRA Atlas • National Overview</h1>
        <div className="text-sm text-dark-400">Four target states highlighted</div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-6 gap-4">
        {/* Left summary panel */}
        <div className="xl:col-span-1 space-y-3">
          <div className="card p-4">
            <div className="text-sm text-dark-300">Combined Claims</div>
            <div className="mt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-dark-300">Total</span>
                <span className="text-primary-400 font-semibold">{totals.totalClaims.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-dark-300">Approved Pattas</span>
                <span className="text-success-400 font-semibold">{totals.approvedPattas.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-dark-300">Pending</span>
                <span className="text-warning-400 font-semibold">{totals.pending.toLocaleString()}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Center map */}
        <div className="xl:col-span-4 panel overflow-hidden relative" style={{ height: '65vh' }}>
          <div className="absolute inset-0">
            <FRAAtlas hideDetailsPanel />
          </div>
        </div>

        {/* Right news panel */}
        <div className="xl:col-span-1">
          <NewsPanel />
        </div>
      </div>

      {/* Comparative stats */}
      <div className="card p-4">
        <div className="text-white font-semibold mb-3">Comparative State Statistics</div>
        <StateCharts states={statesData.states} />
      </div>

      {/* DSS National Summary */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-white font-semibold">DSS Summary • National Priorities</div>
          <div className="text-xs text-dark-400">Mock data for demo</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="text-sm text-dark-300 mb-2">Top Priority Hotspots</div>
            <ul className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {dssData.national.hotspots.map(h => (
                <li key={`${h.stateCode}-${h.district}`} className="panel p-3">
                  <div className="text-white font-medium">{h.district}</div>
                  <div className="text-xs text-dark-400">State: {stateCodeToName[h.stateCode] || h.stateCode}</div>
                  <div className="text-xs mt-1">Priority: <span className="text-warning-400 font-semibold">{h.priority}</span></div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-sm text-dark-300 mb-2">Criteria & Weights</div>
            <ul className="space-y-2">
              {dssData.national.criteria.map(c => (
                <li key={c.key} className="flex items-center justify-between panel px-3 py-2">
                  <span className="text-dark-200 text-sm">{c.label}</span>
                  <span className="text-xs text-primary-300">{Math.round(c.weight * 100)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;

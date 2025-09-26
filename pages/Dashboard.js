import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import ActivitiesList from '../components/ActivitiesList';
import statesData from '../data/states.json';
import activitiesData from '../data/activities.json';
import StateCharts from '../components/StateCharts';
import Loading from '../components/Loading';
import { api } from '../api/client';
import SimpleIndiaMap from '../components/SimpleIndiaMap';

const Dashboard = () => {
  const [remoteStates, setRemoteStates] = useState(null);

  useEffect(() => {
    let active = true;
    if (api.isConfigured) {
      api.getStates().then((arr) => {
        if (!active) return;
        // Map backend -> frontend shape minimally
        const mapped = arr.map(s => ({ code: s.code, name: s.name, stats: { totalClaims: 0, approvedPattas: 0, pending: 0 } }));
        setRemoteStates(mapped);
      }).catch(() => {});
    }
    return () => { active = false; };
  }, []);

  const allStates = remoteStates || statesData.states;

  const totals = allStates.reduce(
    (acc, s) => {
      acc.totalClaims += s.stats.totalClaims;
      acc.approvedPattas += s.stats.approvedPattas;
      acc.pending += s.stats.pending;
      return acc;
    },
    { totalClaims: 0, approvedPattas: 0, pending: 0 }
  );

  const activities = activitiesData.activities
    .slice()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <div className="text-sm text-dark-400">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {loading && <Loading label="Loading dashboard..." />}

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity" style={{ opacity: loading ? 0.5 : 1 }}>
        <StatCard title="Total Claims" value={totals.totalClaims.toLocaleString()} accent="primary" />
        <StatCard title="Approved Pattas" value={totals.approvedPattas.toLocaleString()} accent="success" />
        <StatCard title="Pending Cases" value={totals.pending.toLocaleString()} accent="warning" />
        <StatCard title="States Covered" value={allStates.length} subtitle="MP • OD • TR • TS" accent="primary" />
      </div>

      {/* Two-column layout: global map and activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 transition-opacity" style={{ opacity: loading ? 0.6 : 1 }}>
        <div className="lg:col-span-2 panel overflow-hidden relative" style={{ minHeight: '60vh' }}>
          <div className="absolute inset-0 p-4">
            <SimpleIndiaMap height="100%" onStateClick={(state) => {
              console.log('State clicked:', state);
              // You can add navigation logic here
            }} />
          </div>
        </div>
        <div>
          <ActivitiesList activities={activities} />
        </div>
      </div>

      {/* Quick state access */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-semibold">States</h2>
          <div className="text-xs text-dark-400">Jump to state dashboards</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {allStates.map(st => {
            const approvalRate = Math.round((st.stats.approvedPattas / Math.max(1, st.stats.totalClaims)) * 100);
            return (
              <Link key={st.code} to={`/state/${st.code}?tab=overview`} className="panel p-3 hover:bg-dark-800 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="text-white font-medium">{st.name}</div>
                  <span className="text-xs text-dark-400">{st.code}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-dark-400">Total</div>
                    <div className="text-primary-300 font-semibold">{st.stats.totalClaims.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-dark-400">Approved</div>
                    <div className="text-success-300 font-semibold">{st.stats.approvedPattas.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-dark-400">Pending</div>
                    <div className="text-warning-300 font-semibold">{st.stats.pending.toLocaleString()}</div>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-dark-900 rounded">
                    <div className="h-1.5 bg-success-500 rounded" style={{ width: `${approvalRate}%` }} />
                  </div>
                  <span className="text-[11px] text-success-300">{approvalRate}% approval</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

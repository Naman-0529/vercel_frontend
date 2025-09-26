import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      labels: { color: '#cbd5e1', boxWidth: 12, boxHeight: 12 }
    },
    title: { display: false },
    tooltip: { enabled: true }
  },
  scales: {
    x: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148,163,184,0.1)' }
    },
    y: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148,163,184,0.1)' }
    }
  }
};

const StateCharts = ({ states = [] }) => {
  const labels = useMemo(() => states.map(s => s.name), [states]);

  const barData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Total Claims',
        data: states.map(s => s.stats.totalClaims),
        backgroundColor: 'rgba(59,130,246,0.6)', // primary-500
        borderColor: 'rgba(59,130,246,0.9)',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Approved Pattas',
        data: states.map(s => s.stats.approvedPattas),
        backgroundColor: 'rgba(34,197,94,0.6)', // success-500
        borderColor: 'rgba(34,197,94,0.9)',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Pending',
        data: states.map(s => s.stats.pending),
        backgroundColor: 'rgba(245,158,11,0.6)', // warning-500
        borderColor: 'rgba(245,158,11,0.9)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ]
  }), [states, labels]);

  const lineData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Approval Rate %',
        data: states.map(s => Math.round((s.stats.approvedPattas / Math.max(1, s.stats.totalClaims)) * 100)),
        borderColor: 'rgba(34,197,94,1)',
        backgroundColor: 'rgba(34,197,94,0.2)',
        tension: 0.35,
        pointRadius: 3,
        yAxisID: 'y',
      },
    ]
  }), [states, labels]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="bg-dark-800 rounded-lg border border-dark-700 p-5 h-80">
        <div className="text-white font-semibold mb-3">State-wise Claims Breakdown</div>
        <Bar data={barData} options={baseOptions} />
      </div>
      <div className="bg-dark-800 rounded-lg border border-dark-700 p-5 h-80">
        <div className="text-white font-semibold mb-3">Approval Rate by State</div>
        <Line data={lineData} options={baseOptions} />
      </div>
    </div>
  );
};

export default StateCharts;

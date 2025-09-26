import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const CompositionDonut = ({ agri = 0, forest = 0, water = 0 }) => {
  const data = useMemo(() => ({
    labels: ['Agriculture', 'Forest', 'Water'],
    datasets: [
      {
        data: [agri, forest, water],
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',   // primary
          'rgba(34, 197, 94, 0.7)',    // success
          'rgba(56, 189, 248, 0.7)'    // sky
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(56, 189, 248, 1)'
        ],
        borderWidth: 1,
        hoverOffset: 6,
      }
    ]
  }), [agri, forest, water]);

  const options = {
    plugins: {
      legend: { position: 'bottom', labels: { color: '#cbd5e1' } },
      tooltip: { enabled: true },
    },
    maintainAspectRatio: false,
    cutout: '60%'
  };

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default CompositionDonut;

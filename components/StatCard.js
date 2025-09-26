import React from 'react';
import clsx from 'clsx';

const StatCard = ({ title, value, subtitle, accent = 'primary' }) => {
  const accentMap = {
    primary: 'text-primary-400',
    success: 'text-success-400',
    warning: 'text-warning-400',
  };

  return (
    <div className="card p-5">
      <div className="text-sm text-dark-300 mb-1">{title}</div>
      <div className={clsx('text-3xl font-bold', accentMap[accent])}>{value}</div>
      {subtitle && <div className="text-xs text-dark-400 mt-2">{subtitle}</div>}
    </div>
  );
};

export default StatCard;

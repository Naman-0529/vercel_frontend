import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const toTitle = (seg) => {
  if (!seg) return '';
  if (seg.length <= 4) return seg.toUpperCase();
  return seg.charAt(0).toUpperCase() + seg.slice(1);
};

const Breadcrumbs = () => {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);

  const crumbs = [
    { name: 'Home', to: '/' },
    ...parts.map((seg, idx) => ({
      name: toTitle(seg),
      to: '/' + parts.slice(0, idx + 1).join('/'),
    }))
  ];

  return (
    <nav className="text-xs text-dark-400" aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 flex-wrap">
        {crumbs.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1">
            {i > 0 && <span className="text-dark-600">/</span>}
            {i < crumbs.length - 1 ? (
              <Link to={c.to} className="hover:text-white">{c.name}</Link>
            ) : (
              <span className="text-white">{c.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;

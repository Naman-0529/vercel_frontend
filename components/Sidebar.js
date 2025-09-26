import React from 'react';
import { NavLink } from 'react-router-dom';
import { MapIcon, Squares2X2Icon, ChartBarIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const navItems = [
  { name: 'Dashboard', to: '/dashboard', icon: Squares2X2Icon },
  { name: 'FRA Atlas', to: '/fra-atlas', icon: MapIcon },
  { name: 'Asset Mapping', to: '/asset-mapping', icon: ChartBarIcon },
  { name: 'Analysis', to: '/analysis', icon: ChartBarIcon },
  { name: 'DSS Test', to: '/dss-test', icon: ChartBarIcon },
  { name: 'Sentinel Test', to: '/sentinel-test', icon: MapIcon },
  { name: 'About', to: '/about', icon: InformationCircleIcon },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 bg-dark-900 border-r border-dark-800 z-50">
        <div className="flex items-center h-16 px-4 border-b border-dark-800">
          <div className="h-9 w-9 rounded bg-primary-600 flex items-center justify-center mr-3">F</div>
          <div>
            <div className="text-white font-semibold leading-tight">FRA Atlas</div>
            <div className="text-xs text-dark-400">MoTA • Govt. of India</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(({ name, to, icon: Icon }) => (
            <NavLink
              key={name}
              to={to}
              className={({ isActive }) => `
                group flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium outline-none
                ${isActive ? 'bg-dark-800 text-white ring-1 ring-dark-700' : 'text-dark-300 hover:text-white hover:bg-dark-800 focus:ring-1 focus:ring-primary-600'}
              `}
            >
              <Icon className="h-5 w-5 text-primary-400" />
              <span className="truncate">{name}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-dark-800 text-xs text-dark-400">
          v1.0 • Prototype
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full w-72 bg-dark-900 border-r border-dark-800 shadow-xl">
          <div className="flex items-center justify-between h-16 px-4 border-b border-dark-800">
            <div className="flex items-center">
              <div className="h-9 w-9 rounded bg-primary-600 flex items-center justify-center mr-3">F</div>
              <div>
                <div className="text-white font-semibold leading-tight">FRA Atlas</div>
                <div className="text-xs text-dark-400">MoTA • Govt. of India</div>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-dark-800">
              <XMarkIcon className="h-6 w-6 text-dark-300" />
            </button>
          </div>
          <nav className="px-3 py-4 space-y-1">
            {navItems.map(({ name, to, icon: Icon }) => (
              <NavLink
                key={name}
                to={to}
                onClick={onClose}
                className={({ isActive }) => `
                  group flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium outline-none
                  ${isActive ? 'bg-dark-800 text-white ring-1 ring-dark-700' : 'text-dark-300 hover:text-white hover:bg-dark-800 focus:ring-1 focus:ring-primary-600'}
                `}
              >
                <Icon className="h-5 w-5 text-primary-400" />
                <span className="truncate">{name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
};

export default Sidebar;

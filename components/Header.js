import React from 'react';
import { Bars3Icon, BellIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 bg-dark-950/80 backdrop-blur border-b border-dark-800">
      <div className="h-16 px-4 flex items-center justify-between">
        {/* Left: Mobile menu button */}
        <div className="flex items-center gap-3">
          <button
            className="lg:hidden p-2 rounded-md hover:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-600"
            onClick={onMenuClick}
            aria-label="Open Menu"
          >
            <Bars3Icon className="h-6 w-6 text-white" />
          </button>
          <div className="hidden lg:flex items-center gap-3">
            {/* Ministry logo placeholder */}
            <div className="h-8 w-8 rounded bg-primary-600 flex items-center justify-center text-sm font-bold">IN</div>
            <div className="leading-tight">
              <div className="text-white font-semibold">Ministry of Tribal Affairs</div>
              <div className="text-xs text-dark-400">Government of India</div>
            </div>
          </div>
        </div>

        {/* Center: Title */}
        <div className="text-sm md:text-base font-medium text-dark-300">
          FRA Atlas • WebGIS Decision Support System
        </div>

        {/* Right: Auth + Notifications */}
        <div className="flex items-center gap-2">
          <button className="relative p-2 rounded-md hover:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-600" aria-label="Notifications">
            <BellIcon className="h-6 w-6 text-dark-300" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-warning-500 rounded-full"></span>
          </button>
          {!user ? (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Login</Link>
              <Link to="/signup" className="px-3 py-1.5 rounded bg-primary-600 hover:bg-primary-500 text-sm">Sign up</Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="text-sm text-dark-300 hidden md:block">{user.name || user.email}</div>
              <button onClick={() => { logout(); navigate('/login'); }} className="px-3 py-1.5 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

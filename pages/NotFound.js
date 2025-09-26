import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
      <div className="text-6xl font-black text-dark-600">404</div>
      <div className="text-xl text-white font-semibold">Page not found</div>
      <div className="text-sm text-dark-400 max-w-md">
        The page you are looking for doesn’t exist or has moved. Use the navigation or return to the landing page.
      </div>
      <div className="flex items-center gap-2">
        <Link to="/" className="px-4 py-2 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Go to Overview</Link>
        <Link to="/dashboard" className="px-4 py-2 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Open Dashboard</Link>
      </div>
    </div>
  );
};

export default NotFound;

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import FRAAtlas from './pages/FRAAtlas';
import AssetMapping from './pages/AssetMapping';
import About from './pages/About';
import StateDashboard from './pages/StateDashboard';
import { AppStateProvider } from './context/AppState';
import Analysis from './pages/Analysis';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import { AuthProvider } from './context/AuthContext';
import Signup from './pages/Signup';
import SentinelMapTest from './pages/SentinelMapTest';
import DSSTestPage from './pages/DSSTestPage';

function App() {
  return (
    <div className="App min-h-screen bg-dark-950 text-white">
      <Router>
        <AuthProvider>
          <AppStateProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/asset-mapping" element={<AssetMapping />} />
                <Route path="/analysis" element={<Analysis />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/about" element={<About />} />
                {/* <Route path="/sentinel-test" element={<SentinelMapTest />} /> */}
                <Route path="/dss-test" element={<DSSTestPage />} />
                <Route path="/fra-atlas" element={<FRAAtlas />} />
                {/* State routes */}
                <Route path="/state/:code" element={<StateDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </AppStateProvider>
        </AuthProvider>
      </Router>
    </div>
  );
}

export default App;

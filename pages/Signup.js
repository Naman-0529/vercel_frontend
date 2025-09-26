import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('viewer');
  const [stateCode, setStateCode] = useState('');
  const [district, setDistrict] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.register({ email, password, role, name, stateCode, district });
      // Auto login
      const res = await api.login(email, password);
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError('Signup failed. Try a different email or check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 card p-6">
      <h1 className="text-2xl text-white font-semibold mb-4">Create account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-dark-400 mb-1">Full Name</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-dark-400 mb-1">Email</label>
          <input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" required className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-dark-400 mb-1">Password</label>
          <input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" required className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div>
            <label className="block text-xs text-dark-400 mb-1">Role</label>
            <select value={role} onChange={(e)=>setRole(e.target.value)} className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white">
              <option value="viewer">Viewer</option>
              <option value="state_official">State Official</option>
              <option value="district_official">District Official</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">State Code (optional)</label>
            <input value={stateCode} onChange={(e)=>setStateCode(e.target.value)} placeholder="MP/OD/TR/TS" className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" />
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">District (optional)</label>
            <input value={district} onChange={(e)=>setDistrict(e.target.value)} className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" />
          </div>
        </div>
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button disabled={loading} className="px-4 py-2 rounded bg-primary-600 hover:bg-primary-500 disabled:opacity-50">{loading ? 'Creating...' : 'Sign up'}</button>
      </form>
    </div>
  );
};

export default Signup;

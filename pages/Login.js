import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError('Login failed. Check credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 card p-6">
      <h1 className="text-2xl text-white font-semibold mb-4">Sign in</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-dark-400 mb-1">Email</label>
          <input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" required />
        </div>
        <div>
          <label className="block text-xs text-dark-400 mb-1">Password</label>
          <input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" className="w-full bg-dark-900 border border-dark-700 rounded px-3 py-2 text-white" required />
        </div>
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button disabled={loading} className="px-4 py-2 rounded bg-primary-600 hover:bg-primary-500 disabled:opacity-50">{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  );
};

export default Login;

import { useState } from 'react';
import { Bug, Mail, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-brand"><span className="brand-mark"><Bug size={24} /></span><strong>BugTracker</strong></div>
        <h1>Welcome back</h1>
        <p>Sign in to manage projects and issues.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Email address
            <div className="input-with-icon"><Mail size={17} /><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com" /></div>
          </label>
          <label>Password
            <div className="input-with-icon"><Lock size={17} /><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required placeholder="Enter your password" /></div>
          </label>
          <button className="primary-button full-button" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New to BugTracker? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}


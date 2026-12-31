import { useState } from 'react';
import { Bug, User, Mail, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'Tester' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account');
    } finally {
      setLoading(false);
    }
  }

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  return (
    <div className="auth-page">
      <div className="auth-panel auth-panel-wide">
        <div className="auth-brand"><span className="brand-mark"><Bug size={24} /></span><strong>BugTracker</strong></div>
        <h1>Create your account</h1>
        <p>Join your team and start tracking issues.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Full name
            <div className="input-with-icon"><User size={17} /><input value={form.name} onChange={(e) => update('name', e.target.value)} required placeholder="Jane Smith" /></div>
          </label>
          <label>Email address
            <div className="input-with-icon"><Mail size={17} /><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required placeholder="you@example.com" /></div>
          </label>
          <div className="form-grid">
            <label>Password
              <div className="input-with-icon"><Lock size={17} /><input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required minLength={6} /></div>
            </label>
            <label>Confirm password
              <div className="input-with-icon"><Lock size={17} /><input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required /></div>
            </label>
          </div>
          <label>Role
            <select value={form.role} onChange={(e) => update('role', e.target.value)}>
              <option>Admin</option><option>Developer</option><option>Tester</option>
            </select>
          </label>
          <button className="primary-button full-button" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function hasMeaningfulText(value) {
  return value.replace(/['"]/g, '').trim().length > 0;
}

export default function CreateBug() {
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', category: 'General', assignedTo: '', dueDate: '' });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/users').then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  }, []);

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  async function submit(event) {
    event.preventDefault();
    setError('');
    const title = form.title.trim();
    const description = form.description.trim();
    if (!hasMeaningfulText(title)) {
      setError('Bug name must contain text, not only spaces or quotation marks.');
      return;
    }
    if (!hasMeaningfulText(description)) {
      setError('Description must contain text, not only spaces or quotation marks.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/bugs', { ...form, title, description });
      setSuccess(data.message);
      setTimeout(() => navigate(`/bugs/${data.bug._id}`), 500);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create bug');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header"><div><h1>Create Bug</h1><p>Add a new issue to the tracking workspace</p></div></div>
      <form className="form-panel" onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <label>Bug title<input value={form.title} onChange={(e) => update('title', e.target.value)} required maxLength={120} placeholder="Short, descriptive title" /></label>
        <label>Description<textarea value={form.description} onChange={(e) => update('description', e.target.value)} required rows={6} placeholder="Explain the issue and steps to reproduce" /></label>
        <div className="form-grid">
          <label>Priority<select value={form.priority} onChange={(e) => update('priority', e.target.value)}>{['Low','Medium','High','Critical'].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Category<input value={form.category} onChange={(e) => update('category', e.target.value)} placeholder="Authentication" /></label>
          <label>Assign developer<select value={form.assignedTo} onChange={(e) => update('assignedTo', e.target.value)}><option value="">Unassigned</option>{users.filter((u) => u.role === 'Developer').map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}</select></label>
          <label>Due date<input type="date" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} /></label>
        </div>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate('/bugs')}>Cancel</button><button className="primary-button" disabled={loading}>{loading ? 'Creating...' : 'Create Bug'}</button></div>
      </form>
    </div>
  );
}

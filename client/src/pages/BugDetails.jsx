import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Pencil, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

export default function BugDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bug, setBug] = useState(null);
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get(`/bugs/${id}`).then(({ data }) => setBug(data.bug)).catch((err) => setError(err.response?.data?.message || 'Unable to load bug'));
    api.get('/auth/users').then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  }, [id]);

  function update(field, value) { setBug((current) => ({ ...current, [field]: value })); }

  async function save(event) {
    event.preventEvent?.();
    event.preventDefault();
    setError('');
    try {
      const payload = {
        title: bug.title, description: bug.description, priority: bug.priority, status: bug.status,
        category: bug.category, assignedTo: bug.assignedTo?._id || '', dueDate: bug.dueDate ? bug.dueDate.slice(0, 10) : ''
      };
      const { data } = await api.put(`/bugs/${id}`, payload);
      setBug(data.bug);
      setEditing(false);
      setSuccess(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update bug');
    }
  }

  async function removeBug() {
    if (!window.confirm('Delete this bug permanently?')) return;
    try {
      await api.delete(`/bugs/${id}`);
      navigate('/bugs');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete bug');
    }
  }

  if (error && !bug) return <div className="alert alert-error">{error}</div>;
  if (!bug) return <LoadingSpinner label="Loading bug details..." />;

  const canEdit = user?.role === 'Admin' || user?.role === 'Developer' || String(bug.reportedBy?._id) === String(user?.id);

  return (
    <div>
      <button className="back-button" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Back</button>
      <div className="details-grid">
        <section className="panel details-main">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          {editing ? (
            <form onSubmit={save} className="edit-form">
              <label>Title<input value={bug.title} onChange={(e) => update('title', e.target.value)} required /></label>
              <label>Description<textarea rows={7} value={bug.description} onChange={(e) => update('description', e.target.value)} required /></label>
              <div className="form-grid">
                <label>Priority<select value={bug.priority} onChange={(e) => update('priority', e.target.value)}>{['Low','Medium','High','Critical'].map((v) => <option key={v}>{v}</option>)}</select></label>
                <label>Status<select value={bug.status} onChange={(e) => update('status', e.target.value)}>{['Open','In Progress','Resolved','Closed'].map((v) => <option key={v}>{v}</option>)}</select></label>
                <label>Category<input value={bug.category || ''} onChange={(e) => update('category', e.target.value)} /></label>
                <label>Assigned developer<select value={bug.assignedTo?._id || ''} onChange={(e) => update('assignedTo', users.find((u) => u._id === e.target.value) || null)}><option value="">Unassigned</option>{users.filter((u) => u.role === 'Developer').map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}</select></label>
                <label>Due date<input type="date" value={bug.dueDate ? bug.dueDate.slice(0, 10) : ''} onChange={(e) => update('dueDate', e.target.value)} /></label>
              </div>
              <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditing(false)}>Cancel</button><button className="primary-button"><Save size={17} /> Save Changes</button></div>
            </form>
          ) : (
            <>
              <div className="detail-title-row"><div><StatusBadge value={bug.priority} type="priority" /><StatusBadge value={bug.status} /></div>{canEdit && <button className="secondary-button" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>}</div>
              <h1>{bug.title}</h1>
              <p className="detail-description">{bug.description}</p>
              {user?.role === 'Admin' && <button className="danger-button" onClick={removeBug}><Trash2 size={16} /> Delete Bug</button>}
            </>
          )}
        </section>
        <aside className="panel details-sidebar">
          <h2>Bug Information</h2>
          <dl>
            <dt>Status</dt><dd><StatusBadge value={bug.status} /></dd>
            <dt>Priority</dt><dd><StatusBadge value={bug.priority} type="priority" /></dd>
            <dt>Category</dt><dd>{bug.category || 'General'}</dd>
            <dt>Assigned to</dt><dd>{bug.assignedTo?.name || 'Unassigned'}</dd>
            <dt>Reported by</dt><dd>{bug.reportedBy?.name || 'Unknown'}</dd>
            <dt>Due date</dt><dd>{bug.dueDate ? new Date(bug.dueDate).toLocaleDateString() : 'No due date'}</dd>
            <dt>Created</dt><dd>{new Date(bug.createdAt).toLocaleString()}</dd>
          </dl>
        </aside>
      </div>
    </div>
  );
}

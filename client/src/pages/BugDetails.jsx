import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Pencil, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

function hasMeaningfulText(value) {
  return value.replace(/[\'"]/g, '').trim().length > 0;
}

export default function BugDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bug, setBug] = useState(null);
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState('');
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');

  async function loadActivity() {
    setActivityLoading(true);
    setActivityError('');
    try {
      const { data } = await api.get(`/bugs/${id}/activity`);
      setActivities(data.activities);
    } catch (err) {
      setActivityError(err.response?.data?.message || 'Unable to load activity history');
    } finally {
      setActivityLoading(false);
    }
  }

  useEffect(() => {
    setBug(null);
    setError('');
    setComments([]);
    setCommentsLoading(true);
    setCommentsError('');
    api.get(`/bugs/${id}`).then(({ data }) => setBug(data.bug)).catch((err) => setError(err.response?.data?.message || 'Unable to load bug'));
    api.get(`/bugs/${id}/comments`)
      .then(({ data }) => setComments(data.comments))
      .catch((err) => setCommentsError(err.response?.data?.message || 'Unable to load comments'))
      .finally(() => setCommentsLoading(false));
    setActivities([]);
    loadActivity();
    api.get('/auth/users').then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  }, [id]);

  function update(field, value) { setBug((current) => ({ ...current, [field]: value })); }

  async function save(event) {
    event.preventEvent?.();
    event.preventDefault();
    setError('');
    const title = bug.title.trim();
    const description = bug.description.trim();
    if (!hasMeaningfulText(title)) {
      setError('Bug name must contain text, not only spaces or quotation marks.');
      return;
    }
    if (!hasMeaningfulText(description)) {
      setError('Description must contain text, not only spaces or quotation marks.');
      return;
    }

    try {
      const payload = {
        title, description, priority: bug.priority, status: bug.status,
        category: bug.category, assignedTo: bug.assignedTo?._id || '', dueDate: bug.dueDate ? bug.dueDate.slice(0, 10) : ''
      };
      const { data } = await api.put(`/bugs/${id}`, payload);
      setBug(data.bug);
      setEditing(false);
      setSuccess(data.message);
      loadActivity();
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

  async function submitComment(event) {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) {
      setCommentsError('Write a comment before posting.');
      setCommentSuccess('');
      return;
    }

    setCommentSubmitting(true);
    setCommentsError('');
    setCommentSuccess('');
    try {
      const { data } = await api.post(`/bugs/${id}/comments`, { text });
      setComments((current) => [...current, data.comment]);
      setCommentText('');
      setCommentSuccess(data.message || 'Comment posted successfully.');
    } catch (err) {
      setCommentsError(err.response?.data?.message || 'Unable to post comment');
    } finally {
      setCommentSubmitting(false);
    }
  }

  if (error && !bug) return <div className="alert alert-error">{error}</div>;
  if (!bug) return <LoadingSpinner label="Loading bug details..." />;

  const canEdit = user?.role === 'Admin' || user?.role === 'Developer' || String(bug.reportedBy?._id) === String(user?.id);
  const isAdmin = user?.role === 'Admin';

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
              <div className="form-actions">
                {isAdmin && <button type="button" className="danger-button" onClick={removeBug}><Trash2 size={16} /> Delete Bug</button>}
                <button type="button" className="secondary-button" onClick={() => setEditing(false)}>Cancel</button>
                <button className="primary-button"><Save size={17} /> Save Changes</button>
              </div>
            </form>
          ) : (
            <>
              <div className="detail-title-row"><div><StatusBadge value={bug.priority} type="priority" /><StatusBadge value={bug.status} /></div>{canEdit && <button className="secondary-button" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>}</div>
              <h1>{bug.title}</h1>
              <p className="detail-description">{bug.description}</p>
              {isAdmin && <button className="danger-button" onClick={removeBug}><Trash2 size={16} /> Delete Bug</button>}
            </>
          )}
          <section className="discussion" aria-labelledby="discussion-heading">
            <div className="panel-heading discussion-heading">
              <h2 id="discussion-heading">Discussion</h2>
              <span>{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</span>
            </div>
            {commentsError && <div className="alert alert-error" role="alert">{commentsError}</div>}
            {commentSuccess && <div className="alert alert-success" role="status">{commentSuccess}</div>}
            {commentsLoading ? (
              <div className="discussion-loading"><LoadingSpinner label="Loading comments..." /></div>
            ) : commentsError && comments.length === 0 ? null : comments.length === 0 ? (
              <div className="empty-state small-empty"><h3>No comments yet</h3><p>Start the discussion with a comment.</p></div>
            ) : (
              <div className="comment-list">
                {comments.map((comment) => (
                  <article className="comment-item" key={comment._id}>
                    <div className="comment-meta">
                      <strong>{comment.author?.name || 'Unknown user'}</strong>
                      <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleString()}</time>
                    </div>
                    <p>{comment.text}</p>
                  </article>
                ))}
              </div>
            )}
            <form className="comment-form" onSubmit={submitComment}>
              <label htmlFor="comment-text">Add to the discussion</label>
              <textarea
                id="comment-text"
                rows={3}
                maxLength={5000}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Share an update or ask a question..."
                disabled={commentSubmitting}
              />
              <div className="comment-form-actions">
                <span>{commentText.length}/5000</span>
                <button className="primary-button" disabled={commentSubmitting || !commentText.trim()}>
                  {commentSubmitting ? 'Posting...' : 'Post comment'}
                </button>
              </div>
            </form>
          </section>
          <section className="activity-history" aria-labelledby="activity-heading">
            <div className="panel-heading activity-heading">
              <h2 id="activity-heading">Activity History</h2>
              <span>{activities.length} {activities.length === 1 ? 'event' : 'events'}</span>
            </div>
            {activityError && <div className="alert alert-error" role="alert">{activityError}</div>}
            {activityLoading ? (
              <div className="activity-loading"><LoadingSpinner label="Loading activity history..." /></div>
            ) : activityError && activities.length === 0 ? null : activities.length === 0 ? (
              <div className="empty-state small-empty"><h3>No activity yet</h3><p>Bug changes will appear here.</p></div>
            ) : (
              <div className="activity-list">
                {activities.map((activity) => (
                  <article className="activity-item" key={activity._id}>
                    <p>{activity.description}</p>
                    <div className="activity-meta">
                      <strong>{activity.user?.name || 'Unknown user'}</strong>
                      <time dateTime={activity.timestamp}>{new Date(activity.timestamp).toLocaleString()}</time>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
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

import { useEffect, useState } from 'react';
import api from '../services/api';
import BugCard from '../components/BugCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MyTasks() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bugs/my-tasks')
      .then(({ data }) => setBugs(data.bugs))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load assigned tasks'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header"><div><h1>My Tasks</h1><p>Bugs assigned directly to you</p></div></div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? <LoadingSpinner label="Loading your tasks..." /> : bugs.length ? <div className="bugs-grid">{bugs.map((bug) => <BugCard key={bug._id} bug={bug} />)}</div> : <div className="empty-state"><h3>No assigned bugs</h3><p>You do not currently have any tasks assigned.</p></div>}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bug, CircleDot, LoaderCircle, CheckCircle2, XCircle, Flame, Plus } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import BugCard from '../components/BugCard';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bugs/stats').then(({ data }) => setData(data)).catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <LoadingSpinner label="Loading dashboard..." />;

  const cards = [
    { label: 'Total Bugs', value: data.stats.total, icon: Bug, color: 'blue' },
    { label: 'Open', value: data.stats.open, icon: CircleDot, color: 'orange' },
    { label: 'In Progress', value: data.stats.inProgress, icon: LoaderCircle, color: 'purple' },
    { label: 'Resolved', value: data.stats.resolved, icon: CheckCircle2, color: 'green' },
    { label: 'Closed', value: data.stats.closed, icon: XCircle, color: 'gray' },
    { label: 'Critical', value: data.stats.critical, icon: Flame, color: 'red' }
  ];

  return (
    <div>
      <div className="page-header">
        <div><h1>Dashboard</h1><p>Overview of your bug tracking workspace</p></div>
        <Link className="primary-button" to="/create-bug"><Plus size={18} /> Quick Create</Link>
      </div>
      <div className="stat-grid">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon stat-${color}`}><Icon size={20} /></div>
            <div><strong>{value}</strong><span>{label}</span></div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><h2>Recent Bugs</h2><Link to="/bugs">View all</Link></div>
          {data.recent.length ? <div className="bug-list">{data.recent.map((bug) => <BugCard key={bug._id} bug={bug} />)}</div> : <div className="empty-state">No bugs have been created yet.</div>}
        </section>
        <section className="panel">
          <div className="panel-heading"><h2>Status Summary</h2></div>
          {[
            ['Open', data.stats.open, '#f59e0b'], ['In Progress', data.stats.inProgress, '#8b5cf6'],
            ['Resolved', data.stats.resolved, '#22c55e'], ['Closed', data.stats.closed, '#64748b']
          ].map(([label, value, color]) => (
            <div className="summary-row" key={label}>
              <div><span className="summary-dot" style={{ background: color }} />{label}<strong>{value}</strong></div>
              <div className="progress-track"><span style={{ width: `${data.stats.total ? (value / data.stats.total) * 100 : 0}%`, background: color }} /></div>
            </div>
          ))}
          <div className="panel-heading my-task-heading"><h2>My Assigned Tasks</h2><Link to="/my-tasks">View all</Link></div>
          {data.myTasks.length ? data.myTasks.slice(0, 3).map((bug) => <Link className="task-row" key={bug._id} to={`/bugs/${bug._id}`}><span>{bug.title}</span><strong>{bug.status}</strong></Link>) : <div className="empty-state small-empty">No assigned tasks.</div>}
        </section>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import BugCard from '../components/BugCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Bugs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bugs, setBugs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = {
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    category: searchParams.get('category') || '',
    assignedTo: searchParams.get('assignedTo') || '',
    sort: searchParams.get('sort') || 'newest'
  };

  useEffect(() => {
    setLoading(true);
    api.get('/bugs', { params: filters })
      .then(({ data }) => setBugs(data.bugs))
      .catch((err) => setError(err.response?.data?.message || 'Unable to fetch bugs'))
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    api.get('/auth/users').then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  }, []);

  const categories = useMemo(() => [...new Set(bugs.map((bug) => bug.category).filter(Boolean))], [bugs]);

  function updateFilter(field, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(field, value); else next.delete(field);
    setSearchParams(next);
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>All Bugs</h1><p>{bugs.length} {bugs.length === 1 ? 'issue' : 'issues'} found</p></div>
        <Link className="primary-button" to="/create-bug"><Plus size={18} /> Create Bug</Link>
      </div>
      <div className="filter-bar">
        <div className="filter-title"><SlidersHorizontal size={18} /> Filters</div>
        <input value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} placeholder="Search title..." />
        <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}><option value="">All statuses</option>{['Open','In Progress','Resolved','Closed'].map((v) => <option key={v}>{v}</option>)}</select>
        <select value={filters.priority} onChange={(e) => updateFilter('priority', e.target.value)}><option value="">All priorities</option>{['Low','Medium','High','Critical'].map((v) => <option key={v}>{v}</option>)}</select>
        <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}><option value="">All categories</option>{categories.map((v) => <option key={v}>{v}</option>)}</select>
        <select value={filters.assignedTo} onChange={(e) => updateFilter('assignedTo', e.target.value)}><option value="">All assignees</option>{users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}</select>
        <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? <LoadingSpinner label="Loading bugs..." /> : bugs.length ? <div className="bugs-grid">{bugs.map((bug) => <BugCard key={bug._id} bug={bug} />)}</div> : <div className="empty-state"><h3>No bugs found</h3><p>Try changing your filters or create a new bug.</p></div>}
    </div>
  );
}

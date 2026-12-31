import { CalendarDays, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function BugCard({ bug }) {
  return (
    <Link className="bug-card" to={`/bugs/${bug._id}`}>
      <div className="bug-card-heading">
        <h3>{bug.title}</h3>
        <StatusBadge value={bug.priority} type="priority" />
      </div>
      <p>{bug.description}</p>
      <div className="bug-card-footer">
        <StatusBadge value={bug.status} />
        <span><UserRound size={14} /> {bug.assignedTo?.name || 'Unassigned'}</span>
        {bug.dueDate && <span><CalendarDays size={14} /> {new Date(bug.dueDate).toLocaleDateString()}</span>}
      </div>
    </Link>
  );
}

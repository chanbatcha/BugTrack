import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="not-found">
      <SearchX size={48} />
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link className="primary-button" to="/dashboard">Go to dashboard</Link>
    </div>
  );
}

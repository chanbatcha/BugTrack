import { useState } from 'react';
import { Search, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenu }) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/bugs${search ? `?search=${encodeURIComponent(search)}` : ''}`);
  }

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation">
        <Menu size={22} />
      </button>
      <strong className="topbar-brand">BugTracker</strong>
      <form className="topbar-search" onSubmit={submitSearch}>
        <Search size={18} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bugs..." aria-label="Search bugs" />
      </form>
      <div className="user-profile">
        <div className="avatar">{initials}</div>
        <div>
          <strong>{user?.name}</strong>
          <span>{user?.role}</span>
        </div>
      </div>
    </header>
  );
}


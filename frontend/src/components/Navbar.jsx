import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false);
  const [query,     setQuery]     = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner container">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🍳</span>
          <span className="logo-text">Dishcraft</span>
        </Link>

        <form className="nav-search" onSubmit={handleSearch}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search recipes, cuisines, ingredients..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="nav-links">
          <Link to="/"       className={`nav-link ${isActive('/')       ? 'active' : ''}`}>Home</Link>
          <Link to="/search" className={`nav-link ${isActive('/search') ? 'active' : ''}`}>Explore</Link>
          <Link to="/create" className="btn btn-primary btn-sm">+ Add Recipe</Link>
        </div>
      </div>
    </nav>
  );
}

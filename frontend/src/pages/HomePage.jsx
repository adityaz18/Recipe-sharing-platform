import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard';
import { useFeatured, useCategories, useRecipeSearch } from '../hooks/useRecipes';
import '../styles/HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');
  const { recipes: featured, loading: featLoading } = useFeatured();
  const { categories } = useCategories();
  const { recipes: recent } = useRecipeSearch({ limit: 6, sortBy: 'createdAt' });

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroQuery.trim()) navigate(`/search?q=${encodeURIComponent(heroQuery)}`);
    else navigate('/search');
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-circle c1" />
          <div className="hero-circle c2" />
          <div className="hero-pattern" />
        </div>
        <div className="container hero-content">
          <div className="hero-text fade-up">
            <p className="hero-tag">✨ Community Recipe Platform</p>
            <h1>Discover & Share<br /><em>Extraordinary</em> Recipes</h1>
            <p className="hero-sub">
              Search thousands of community recipes with powerful filters.
              Find exactly what you're craving — from 15-minute weeknight dinners to weekend feasts.
            </p>
            <form className="hero-search" onSubmit={handleHeroSearch}>
              <span className="hs-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by ingredient, dish, cuisine..."
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>
            <div className="hero-tags">
              {['Italian', 'Vegan', 'Quick Meals', 'Desserts', 'Asian'].map((t) => (
                <button key={t} className="hero-tag-btn" onClick={() => navigate(`/search?q=${t}`)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="hero-image-wrap fade-up" style={{ animationDelay: '0.2s' }}>
            <div className="hero-card-float">
              <div className="float-recipe">
                <span className="float-emoji">🍝</span>
                <div>
                  <p className="float-title">Pasta Carbonara</p>
                  <div className="float-stars">★★★★★ <span>4.9</span></div>
                </div>
              </div>
              <div className="float-stat">
                <span className="stat-num">12K+</span>
                <span className="stat-label">Recipes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="section categories-section">
          <div className="container">
            <div className="section-header">
              <h2>Browse by Category</h2>
              <Link to="/search" className="btn btn-ghost">View all →</Link>
            </div>
            <div className="categories-grid">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/search?category=${cat._id}`}
                  className="category-card"
                  style={{ '--cat-color': cat.color + '22', '--cat-border': cat.color }}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-name">{cat.name}</span>
                  {cat.recipeCount > 0 && <span className="cat-count">{cat.recipeCount}</span>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured */}
      {(featured.length > 0 || featLoading) && (
        <section className="section featured-section">
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-eyebrow">⭐ Editor's picks</p>
                <h2>Featured Recipes</h2>
              </div>
              <Link to="/search?sortBy=avgRating" className="btn btn-ghost">See all →</Link>
            </div>
            <div className="recipe-grid">
              {featLoading
                ? Array(6).fill(null).map((_, i) => <SkeletonCard key={i} />)
                : featured.map((r, i) => (
                    <RecipeCard key={r._id} recipe={r} style={{ animationDelay: `${i * 0.08}s` }} />
                  ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent */}
      {recent.length > 0 && (
        <section className="section recent-section">
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-eyebrow">🕐 Just added</p>
                <h2>Recently Added</h2>
              </div>
              <Link to="/search" className="btn btn-ghost">Explore all →</Link>
            </div>
            <div className="recipe-grid">
              {recent.map((r) => <RecipeCard key={r._id} recipe={r} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Share Your Culinary Creations</h2>
            <p>Join thousands of home chefs sharing their favorite recipes with the world.</p>
            <Link to="/create" className="btn btn-primary btn-lg">+ Add Your Recipe</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="skeleton" style={{ aspectRatio: '4/3' }} />
      <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="skeleton" style={{ height: '20px', width: '70%', borderRadius: '4px' }} />
        <div className="skeleton" style={{ height: '14px', width: '100%', borderRadius: '4px' }} />
        <div className="skeleton" style={{ height: '14px', width: '60%', borderRadius: '4px' }} />
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useCategories } from '../hooks/useRecipes';
import '../styles/SearchFilters.css';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];
const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'avgRating', label: 'Top Rated' },
  { value: 'viewCount', label: 'Most Viewed' },
  { value: 'totalTime', label: 'Quickest' },
];
const DIETARY = [
  { key: 'isVegan',      label: '🌱 Vegan' },
  { key: 'isVegetarian', label: '🥦 Vegetarian' },
  { key: 'isGlutenFree', label: '🌾 Gluten-Free' },
  { key: 'isDairyFree',  label: '🥛 Dairy-Free' },
  { key: 'isKeto',       label: '🥑 Keto' },
  { key: 'isPaleo',      label: '🦴 Paleo' },
];

export default function SearchFilters({ params, onChange }) {
  const { categories } = useCategories();
  const [expanded, setExpanded] = useState(false);

  const set = (key, value) => onChange({ [key]: value });

  const toggleDietary = (key) => {
    onChange({ [key]: params[key] === 'true' ? undefined : 'true' });
  };

  return (
    <aside className="search-filters">
      {/* Sort */}
      <div className="filter-section">
        <label className="filter-label">Sort By</label>
        <div className="sort-tabs">
          {SORT_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={`sort-tab ${params.sortBy === o.value ? 'active' : ''}`}
              onClick={() => set('sortBy', o.value)}
            >{o.label}</button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="filter-section">
        <label className="filter-label">Category</label>
        <div className="category-list">
          <button
            className={`category-chip ${!params.category ? 'active' : ''}`}
            onClick={() => set('category', '')}
          >All</button>
          {categories.map((c) => (
            <button
              key={c._id}
              className={`category-chip ${params.category === c._id ? 'active' : ''}`}
              onClick={() => set('category', c._id)}
              style={{ '--cat-color': c.color }}
            >
              <span>{c.icon}</span> {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div className="filter-section">
        <label className="filter-label">Difficulty</label>
        <div className="pill-group">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              className={`pill ${params.difficulty === d ? 'active' : ''}`}
              onClick={() => set('difficulty', params.difficulty === d ? '' : d)}
            >{d}</button>
          ))}
        </div>
      </div>

      {/* Max Time */}
      <div className="filter-section">
        <label className="filter-label">
          Max Cook Time: <strong>{params.maxTime ? `${params.maxTime} min` : 'Any'}</strong>
        </label>
        <input
          type="range" min="15" max="180" step="15"
          value={params.maxTime || 180}
          onChange={(e) => set('maxTime', parseInt(e.target.value) < 180 ? e.target.value : '')}
          className="time-slider"
        />
        <div className="slider-labels">
          <span>15 min</span><span>3 hrs</span>
        </div>
      </div>

      {/* Min Rating */}
      <div className="filter-section">
        <label className="filter-label">Minimum Rating</label>
        <div className="pill-group">
          {[0, 3, 3.5, 4, 4.5].map((r) => (
            <button
              key={r}
              className={`pill ${(params.minRating || 0) == r ? 'active' : ''}`}
              onClick={() => set('minRating', r === 0 ? '' : r)}
            >{r === 0 ? 'Any' : `★ ${r}+`}</button>
          ))}
        </div>
      </div>

      {/* Dietary */}
      <div className="filter-section">
        <button className="filter-expand-btn" onClick={() => setExpanded(!expanded)}>
          Dietary Filters {expanded ? '▲' : '▼'}
        </button>
        {expanded && (
          <div className="dietary-chips">
            {DIETARY.map(({ key, label }) => (
              <label key={key} className={`toggle-chip ${params[key] === 'true' ? 'active' : ''}`}>
                <input type="checkbox" hidden checked={params[key] === 'true'} onChange={() => toggleDietary(key)} />
                {label}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Clear */}
      <button
        className="btn btn-outline btn-sm clear-btn"
        onClick={() => onChange({ category: '', difficulty: '', maxTime: '', minRating: '', sortBy: 'createdAt', isVegan: undefined, isVegetarian: undefined, isGlutenFree: undefined, isDairyFree: undefined, isKeto: undefined, isPaleo: undefined })}
      >Clear All Filters</button>
    </aside>
  );
}

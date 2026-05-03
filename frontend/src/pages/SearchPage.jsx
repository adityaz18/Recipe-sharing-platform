import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard';
import SearchFilters from '../components/SearchFilters';
import { useRecipeSearch, useDebounce } from '../hooks/useRecipes';
import '../styles/SearchPage.css';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [inputVal, setInputVal] = useState(searchParams.get('q') || '');
  const debouncedQ = useDebounce(inputVal, 450);

  const { recipes, pagination, loading, error, params, updateParams } = useRecipeSearch({
    q:        searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    sortBy:   'createdAt',
  });

  // Sync debounced input → params
  useEffect(() => {
    updateParams({ q: debouncedQ });
  }, [debouncedQ]);

  const handleFilterChange = (changes) => {
    updateParams(changes);
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => {
      if (v) next.set(k, v); else next.delete(k);
    });
    setSearchParams(next, { replace: true });
  };

  const goToPage = (p) => {
    updateParams({ page: p });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resultText = pagination
    ? `${pagination.total} recipe${pagination.total !== 1 ? 's' : ''} found`
    : '';

  return (
    <div className="search-page">
      <div className="search-header">
        <div className="container">
          <h1>Explore Recipes</h1>
          <div className="search-bar-wrap">
            <span className="sb-icon">🔍</span>
            <input
              className="search-bar"
              type="text"
              placeholder="Search by name, ingredient, cuisine, tag..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            {inputVal && (
              <button className="clear-input" onClick={() => setInputVal('')}>✕</button>
            )}
          </div>
          {params.q && (
            <p className="search-context">
              Results for: <strong>"{params.q}"</strong>
              {resultText && <span> — {resultText}</span>}
            </p>
          )}
        </div>
      </div>

      <div className="container search-layout">
        <SearchFilters params={params} onChange={handleFilterChange} />

        <div className="search-results">
          <div className="results-header">
            <p className="results-count">{resultText}</p>
            <select
              className="input-field sort-select"
              value={params.order || 'desc'}
              onChange={(e) => updateParams({ order: e.target.value })}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          {loading ? (
            <div className="recipe-grid">
              {Array(9).fill(null).map((_, i) => (
                <div key={i} className="card" style={{ overflow: 'hidden' }}>
                  <div className="skeleton" style={{ aspectRatio: '4/3' }} />
                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="skeleton" style={{ height: 20, width: '70%', borderRadius: 4 }} />
                    <div className="skeleton" style={{ height: 14, width: '100%', borderRadius: 4 }} />
                    <div className="skeleton" style={{ height: 14, width: '50%', borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="empty-state">
              <div className="icon">⚠️</div>
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🍽️</div>
              <h3>No recipes found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="recipe-grid">
                {recipes.map((r, i) => (
                  <RecipeCard key={r._id} recipe={r} style={{ animationDelay: `${i * 0.05}s` }} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="page-btn"
                    onClick={() => goToPage(pagination.page - 1)}
                    disabled={!pagination.hasPrev}
                  >←</button>

                  {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        className={`page-btn ${p === pagination.page ? 'active' : ''}`}
                        onClick={() => goToPage(p)}
                      >{p}</button>
                    );
                  })}

                  <button
                    className="page-btn"
                    onClick={() => goToPage(pagination.page + 1)}
                    disabled={!pagination.hasNext}
                  >→</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/RecipeCard.css';

const Stars = ({ rating }) => (
  <div className="stars">
    {[1, 2, 3, 4, 5].map((s) => (
      <span key={s} className={s <= Math.round(rating) ? 'star-filled' : 'star-empty'}>★</span>
    ))}
  </div>
);

export default function RecipeCard({ recipe, style = {} }) {
  if (!recipe) return null;

  const {
    slug, title, description, images, category,
    author, difficulty, totalTime, servings,
    avgRating, ratingCount, dietaryInfo, tags,
  } = recipe;

  const dietaryBadges = Object.entries(dietaryInfo || {})
    .filter(([, v]) => v)
    .map(([k]) => ({ isVegan: '🌱', isVegetarian: '🥦', isGlutenFree: '🌾', isDairyFree: '🥛', isKeto: '🥑', isPaleo: '🦴' }[k]))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <article className="recipe-card card" style={style}>
      <Link to={`/recipe/${slug}`} className="card-image-wrap">
        {images?.[0] ? (
          <img src={images[0]} alt={title} loading="lazy" />
        ) : (
          <div className="img-placeholder card-placeholder">
            <span>🍽️</span>
          </div>
        )}
        <div className="card-overlay">
          {difficulty && (
            <span className={`badge diff-${difficulty}`}>{difficulty}</span>
          )}
          {dietaryBadges.map((b, i) => <span key={i} className="diet-badge">{b}</span>)}
        </div>
        {category && (
          <div className="card-category">
            <span>{category.icon}</span>
            <span>{category.name}</span>
          </div>
        )}
      </Link>

      <div className="card-body">
        <Link to={`/recipe/${slug}`}>
          <h3 className="card-title">{title}</h3>
        </Link>
        <p className="card-desc">{description?.slice(0, 100)}{description?.length > 100 ? '…' : ''}</p>

        <div className="card-meta">
          {totalTime > 0 && (
            <span className="meta-item">⏱ {totalTime} min</span>
          )}
          {servings && (
            <span className="meta-item">👥 {servings} servings</span>
          )}
        </div>

        <div className="card-footer">
          <div className="card-rating">
            <Stars rating={avgRating || 0} />
            <span className="rating-count">({ratingCount || 0})</span>
          </div>
          {author && (
            <div className="card-author">
              <div className="author-avatar">
                {author.avatar ? (
                  <img src={author.avatar} alt={author.displayName || author.username} />
                ) : (
                  <span>{(author.displayName || author.username || 'U')[0].toUpperCase()}</span>
                )}
              </div>
              <span className="author-name">{author.displayName || author.username}</span>
            </div>
          )}
        </div>

        {tags?.length > 0 && (
          <div className="card-tags">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

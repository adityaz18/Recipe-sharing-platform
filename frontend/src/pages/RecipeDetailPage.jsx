import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useRecipe } from '../hooks/useRecipes';
import RecipeCard from '../components/RecipeCard';
import { recipeAPI } from '../utils/api';
import '../styles/RecipeDetail.css';

const Stars = ({ rating, interactive = false, onRate }) => (
  <div className="stars">
    {[1,2,3,4,5].map((s) => (
      <span
        key={s}
        className={s <= Math.round(rating) ? 'star-filled' : 'star-empty'}
        style={interactive ? { cursor: 'pointer', fontSize: '1.4rem' } : {}}
        onClick={() => interactive && onRate && onRate(s)}
      >★</span>
    ))}
  </div>
);

export default function RecipeDetailPage() {
  const { slug } = useParams();
  const { recipe, loading, error } = useRecipe(slug, 'slug');
  const [activeTab, setActiveTab]   = useState('ingredients');
  const [servings, setServings]     = useState(null);
  const [ratingScore, setRating]    = useState(0);
  const [ratingComment, setComment] = useState('');
  const [ratingSuccess, setSuccess] = useState(false);

  if (loading) return <div className="detail-loading"><div className="spinner" /></div>;
  if (error || !recipe) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <h2>Recipe not found</h2>
      <Link to="/search" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Recipes</Link>
    </div>
  );

  const currentServings = servings || recipe.servings;
  const ratio = currentServings / recipe.servings;

  const scaleQty = (qty) => {
    const num = parseFloat(qty);
    if (isNaN(num)) return qty;
    const scaled = num * ratio;
    return scaled % 1 === 0 ? scaled : scaled.toFixed(1);
  };

  const submitRating = async () => {
    if (!ratingScore) return;
    try {
      await recipeAPI.rate(recipe._id, {
        userId: '000000000000000000000001',  // Placeholder user
        score: ratingScore, comment: ratingComment,
      });
      setSuccess(true);
    } catch (e) { console.error(e); }
  };

  const { title, description, author, category, cuisine, difficulty,
          prepTime, cookTime, totalTime, ingredients, steps,
          nutrition, tags, dietaryInfo, avgRating, ratingCount,
          images, servings: origServings } = recipe;

  const dietLabels = {
    isVegan: '🌱 Vegan', isVegetarian: '🥦 Vegetarian',
    isGlutenFree: '🌾 Gluten-Free', isDairyFree: '🥛 Dairy-Free',
    isKeto: '🥑 Keto', isPaleo: '🦴 Paleo',
  };

  return (
    <div className="recipe-detail">
      {/* Hero */}
      <div className="detail-hero">
        {images?.[0] ? (
          <img src={images[0]} alt={title} className="detail-hero-img" />
        ) : (
          <div className="detail-hero-img img-placeholder">🍽️</div>
        )}
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content container">
          {category && (
            <Link to={`/search?category=${category._id}`} className="detail-category">
              {category.icon} {category.name}
            </Link>
          )}
          <h1 className="detail-title">{title}</h1>
          <div className="detail-meta-row">
            <div className="detail-rating">
              <Stars rating={avgRating || 0} />
              <span>{avgRating?.toFixed(1) || 0} ({ratingCount || 0} ratings)</span>
            </div>
            {cuisine && <span className="detail-cuisine">🌍 {cuisine}</span>}
            {difficulty && <span className={`badge diff-${difficulty}`}>{difficulty}</span>}
          </div>
        </div>
      </div>

      <div className="container detail-body">
        {/* Quick stats */}
        <div className="detail-stats">
          {[
            { icon: '⏱', label: 'Prep', value: `${prepTime} min` },
            { icon: '🔥', label: 'Cook', value: `${cookTime} min` },
            { icon: '⏰', label: 'Total', value: `${totalTime} min` },
            { icon: '👥', label: 'Servings', value: origServings },
          ].map(({ icon, label, value }) => (
            <div key={label} className="stat-pill">
              <span className="stat-icon">{icon}</span>
              <div><p className="stat-val">{value}</p><p className="stat-lbl">{label}</p></div>
            </div>
          ))}
        </div>

        <div className="detail-grid">
          {/* Main content */}
          <div className="detail-main">
            <p className="detail-desc">{description}</p>

            {/* Dietary */}
            {dietaryInfo && (
              <div className="dietary-row">
                {Object.entries(dietaryInfo).filter(([,v]) => v).map(([k]) => (
                  <span key={k} className="badge badge-sage">{dietLabels[k]}</span>
                ))}
              </div>
            )}

            {/* Tabs */}
            <div className="detail-tabs">
              {['ingredients', 'steps', 'nutrition'].map((t) => (
                <button
                  key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`}
                  onClick={() => setActiveTab(t)}
                >{t.charAt(0).toUpperCase() + t.slice(1)}</button>
              ))}
            </div>

            {activeTab === 'ingredients' && (
              <div className="ingredients-panel">
                <div className="servings-adjuster">
                  <span>Adjust servings:</span>
                  <button onClick={() => setServings(Math.max(1, currentServings - 1))}>−</button>
                  <span className="servings-num">{currentServings}</span>
                  <button onClick={() => setServings(currentServings + 1)}>+</button>
                </div>
                <ul className="ingredient-list">
                  {ingredients.map((ing, i) => (
                    <li key={i} className="ingredient-item">
                      <span className="ing-qty">{scaleQty(ing.quantity)} {ing.unit}</span>
                      <span className="ing-name">{ing.name}</span>
                      {ing.notes && <span className="ing-note">{ing.notes}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'steps' && (
              <ol className="steps-list">
                {steps.map((step) => (
                  <li key={step.order} className="step-item">
                    <div className="step-num">{step.order}</div>
                    <div className="step-content">
                      <p className="step-instruction">{step.instruction}</p>
                      {step.duration > 0 && <span className="step-time">⏱ {step.duration} min</span>}
                      {step.tip && <p className="step-tip">💡 {step.tip}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {activeTab === 'nutrition' && nutrition && (
              <div className="nutrition-grid">
                {[
                  { label: 'Calories', value: nutrition.calories, unit: 'kcal' },
                  { label: 'Protein',  value: nutrition.protein,  unit: 'g' },
                  { label: 'Carbs',    value: nutrition.carbohydrates, unit: 'g' },
                  { label: 'Fat',      value: nutrition.fat,  unit: 'g' },
                  { label: 'Fiber',    value: nutrition.fiber, unit: 'g' },
                  { label: 'Sugar',    value: nutrition.sugar, unit: 'g' },
                ].map(({ label, value, unit }) => (
                  <div key={label} className="nutrition-item">
                    <p className="nutr-val">{value}<span>{unit}</span></p>
                    <p className="nutr-lbl">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Rate */}
            <div className="rate-section">
              <h3>Rate this Recipe</h3>
              {ratingSuccess ? (
                <p className="rating-success">✅ Thanks for rating!</p>
              ) : (
                <>
                  <Stars rating={ratingScore} interactive onRate={setRating} />
                  <textarea
                    className="input-field" rows={3} placeholder="Share your experience (optional)"
                    value={ratingComment} onChange={(e) => setComment(e.target.value)}
                    style={{ marginTop: 12, resize: 'vertical' }}
                  />
                  <button
                    className="btn btn-primary" onClick={submitRating}
                    disabled={!ratingScore} style={{ marginTop: 12 }}
                  >Submit Rating</button>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="detail-sidebar">
            {author && (
              <div className="author-card">
                <div className="author-av-lg">
                  {author.avatar ? <img src={author.avatar} alt={author.username} /> : (
                    <span>{(author.displayName || author.username || 'C')[0].toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <p className="author-by">Recipe by</p>
                  <p className="author-nm">{author.displayName || author.username}</p>
                  {author.bio && <p className="author-bio">{author.bio.slice(0, 80)}…</p>}
                </div>
              </div>
            )}

            {tags?.length > 0 && (
              <div className="sidebar-section">
                <p className="sidebar-label">Tags</p>
                <div className="tags-wrap">
                  {tags.map((t) => (
                    <Link key={t} to={`/search?tags=${t}`} className="tag">#{t}</Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '../hooks/useRecipes';
import { recipeAPI } from '../utils/api';
import '../styles/CreateRecipe.css';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];
const DIETARY_FIELDS = [
  { key: 'isVegan',      label: '🌱 Vegan' },
  { key: 'isVegetarian', label: '🥦 Vegetarian' },
  { key: 'isGlutenFree', label: '🌾 Gluten-Free' },
  { key: 'isDairyFree',  label: '🥛 Dairy-Free' },
  { key: 'isKeto',       label: '🥑 Keto' },
  { key: 'isPaleo',      label: '🦴 Paleo' },
];

const defaultIngredient = () => ({ name: '', quantity: '', unit: '', notes: '' });
const defaultStep       = () => ({ instruction: '', duration: 0, tip: '' });

export default function CreateRecipePage() {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const [step, setStep]     = useState(1);
  const [errors, setErrors] = useState({});
  const [submitting, setSub] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', category: '', cuisine: '', difficulty: 'Medium',
    prepTime: '', cookTime: '', servings: '',
    ingredients: [defaultIngredient()],
    steps: [defaultStep()],
    tags: '', images: '',
    dietaryInfo: { isVegan: false, isVegetarian: false, isGlutenFree: false, isDairyFree: false, isKeto: false, isPaleo: false },
    nutrition: { calories: '', protein: '', carbohydrates: '', fat: '', fiber: '', sugar: '' },
    // Hardcoded demo author/user
    author: '000000000000000000000001',
  });

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const setIngredient = (i, field, val) => {
    const updated = [...form.ingredients];
    updated[i] = { ...updated[i], [field]: val };
    set('ingredients', updated);
  };
  const addIngredient    = () => set('ingredients', [...form.ingredients, defaultIngredient()]);
  const removeIngredient = (i) => set('ingredients', form.ingredients.filter((_, idx) => idx !== i));

  const setStepField = (i, field, val) => {
    const updated = [...form.steps];
    updated[i] = { ...updated[i], [field]: val };
    set('steps', updated);
  };
  const addStep    = () => set('steps', [...form.steps, defaultStep()]);
  const removeStep = (i) => set('steps', form.steps.filter((_, idx) => idx !== i));

  const toggleDietary = (key) =>
    set('dietaryInfo', { ...form.dietaryInfo, [key]: !form.dietaryInfo[key] });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.category) e.category = 'Category is required';
    if (!form.prepTime) e.prepTime = 'Prep time is required';
    if (!form.cookTime) e.cookTime = 'Cook time is required';
    if (!form.servings) e.servings = 'Servings is required';
    if (form.ingredients.some((i) => !i.name || !i.quantity)) e.ingredients = 'All ingredients need name and quantity';
    if (form.steps.some((s) => !s.instruction)) e.steps = 'All steps need instructions';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSub(true);
    try {
      const payload = {
        ...form,
        prepTime:  parseInt(form.prepTime),
        cookTime:  parseInt(form.cookTime),
        servings:  parseInt(form.servings),
        tags:      form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
        images:    form.images.split(',').map((u) => u.trim()).filter(Boolean),
        steps:     form.steps.map((s, i) => ({ ...s, order: i + 1, duration: parseInt(s.duration) || 0 })),
        nutrition: Object.fromEntries(
          Object.entries(form.nutrition).map(([k, v]) => [k, parseFloat(v) || 0])
        ),
      };
      const res = await recipeAPI.create(payload);
      navigate(`/recipe/${res.data.slug}`);
    } catch (e) {
      setErrors({ submit: e.message || 'Failed to create recipe' });
    } finally {
      setSub(false);
    }
  };

  const STEPS_LABELS = ['Basic Info', 'Ingredients', 'Method', 'Details'];

  return (
    <div className="create-page">
      <div className="create-header">
        <div className="container">
          <h1>Share Your Recipe</h1>
          <p>Fill in the details and share your culinary creation with the community.</p>
        </div>
      </div>

      <div className="container create-body">
        {/* Step indicator */}
        <div className="step-indicator">
          {STEPS_LABELS.map((label, i) => (
            <div key={i} className={`step-dot ${step === i+1 ? 'active' : step > i+1 ? 'done' : ''}`}>
              <div className="dot-circle">{step > i+1 ? '✓' : i+1}</div>
              <span className="dot-label">{label}</span>
            </div>
          ))}
        </div>

        <div className="create-form">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="form-panel fade-up">
              <h2>Basic Information</h2>

              <div className="form-group">
                <label className="form-label">Recipe Title *</label>
                <input className="input-field" placeholder="e.g. Grandma's Classic Lasagna"
                  value={form.title} onChange={(e) => set('title', e.target.value)} />
                {errors.title && <p className="form-error">{errors.title}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="input-field" rows={4}
                  placeholder="Describe your recipe, its origin, what makes it special..."
                  value={form.description} onChange={(e) => set('description', e.target.value)} />
                {errors.description && <p className="form-error">{errors.description}</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="input-field" value={form.category} onChange={(e) => set('category', e.target.value)}>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                  </select>
                  {errors.category && <p className="form-error">{errors.category}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Cuisine</label>
                  <input className="input-field" placeholder="e.g. Italian, Mexican, Indian"
                    value={form.cuisine} onChange={(e) => set('cuisine', e.target.value)} />
                </div>
              </div>

              <div className="form-row three">
                <div className="form-group">
                  <label className="form-label">Prep Time (min) *</label>
                  <input type="number" min="0" className="input-field"
                    value={form.prepTime} onChange={(e) => set('prepTime', e.target.value)} />
                  {errors.prepTime && <p className="form-error">{errors.prepTime}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Cook Time (min) *</label>
                  <input type="number" min="0" className="input-field"
                    value={form.cookTime} onChange={(e) => set('cookTime', e.target.value)} />
                  {errors.cookTime && <p className="form-error">{errors.cookTime}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Servings *</label>
                  <input type="number" min="1" className="input-field"
                    value={form.servings} onChange={(e) => set('servings', e.target.value)} />
                  {errors.servings && <p className="form-error">{errors.servings}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Difficulty</label>
                <div className="pill-row">
                  {DIFFICULTIES.map((d) => (
                    <button key={d} type="button"
                      className={`pill ${form.difficulty === d ? 'active' : ''}`}
                      onClick={() => set('difficulty', d)}>{d}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Ingredients */}
          {step === 2 && (
            <div className="form-panel fade-up">
              <h2>Ingredients</h2>
              {errors.ingredients && <p className="form-error">{errors.ingredients}</p>}
              <div className="ingredients-builder">
                {form.ingredients.map((ing, i) => (
                  <div key={i} className="ing-row">
                    <span className="ing-num">{i+1}</span>
                    <input className="input-field" placeholder="Ingredient name *"
                      value={ing.name} onChange={(e) => setIngredient(i, 'name', e.target.value)} />
                    <input className="input-field qty" placeholder="Qty *"
                      value={ing.quantity} onChange={(e) => setIngredient(i, 'quantity', e.target.value)} />
                    <input className="input-field unit" placeholder="Unit"
                      value={ing.unit} onChange={(e) => setIngredient(i, 'unit', e.target.value)} />
                    <input className="input-field" placeholder="Notes (optional)"
                      value={ing.notes} onChange={(e) => setIngredient(i, 'notes', e.target.value)} />
                    {form.ingredients.length > 1 && (
                      <button type="button" className="remove-btn" onClick={() => removeIngredient(i)}>✕</button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addIngredient}>
                + Add Ingredient
              </button>
            </div>
          )}

          {/* Step 3: Method */}
          {step === 3 && (
            <div className="form-panel fade-up">
              <h2>Cooking Method</h2>
              {errors.steps && <p className="form-error">{errors.steps}</p>}
              <div className="steps-builder">
                {form.steps.map((s, i) => (
                  <div key={i} className="step-builder-item">
                    <div className="step-b-num">{i+1}</div>
                    <div className="step-b-fields">
                      <textarea className="input-field" rows={3} placeholder={`Step ${i+1} instruction *`}
                        value={s.instruction} onChange={(e) => setStepField(i, 'instruction', e.target.value)} />
                      <div className="step-b-row">
                        <input type="number" min="0" className="input-field" placeholder="Duration (min)"
                          value={s.duration} onChange={(e) => setStepField(i, 'duration', e.target.value)} />
                        <input className="input-field" placeholder="Pro tip (optional)"
                          value={s.tip} onChange={(e) => setStepField(i, 'tip', e.target.value)} />
                        {form.steps.length > 1 && (
                          <button type="button" className="remove-btn" onClick={() => removeStep(i)}>✕</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addStep}>+ Add Step</button>
            </div>
          )}

          {/* Step 4: Details */}
          {step === 4 && (
            <div className="form-panel fade-up">
              <h2>Additional Details</h2>

              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input className="input-field" placeholder="e.g. quick, family-friendly, comfort food"
                  value={form.tags} onChange={(e) => set('tags', e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Image URLs (comma-separated)</label>
                <input className="input-field" placeholder="https://example.com/image.jpg, ..."
                  value={form.images} onChange={(e) => set('images', e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Dietary Information</label>
                <div className="dietary-toggles">
                  {DIETARY_FIELDS.map(({ key, label }) => (
                    <label key={key} className={`toggle-chip ${form.dietaryInfo[key] ? 'active' : ''}`}>
                      <input type="checkbox" hidden checked={form.dietaryInfo[key]} onChange={() => toggleDietary(key)} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Nutrition (per serving, optional)</label>
                <div className="nutrition-inputs">
                  {Object.keys(form.nutrition).map((key) => (
                    <div key={key} className="nutr-input-wrap">
                      <label className="nutr-label">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                      <input type="number" min="0" className="input-field"
                        placeholder="0"
                        value={form.nutrition[key]}
                        onChange={(e) => set('nutrition', { ...form.nutrition, [key]: e.target.value })} />
                    </div>
                  ))}
                </div>
              </div>

              {errors.submit && <p className="form-error" style={{ fontSize: '0.95rem' }}>{errors.submit}</p>}
            </div>
          )}

          {/* Navigation */}
          <div className="form-nav">
            {step > 1 && (
              <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)}>← Back</button>
            )}
            {step < 4 ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>
                Continue →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Publishing…' : '🚀 Publish Recipe'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

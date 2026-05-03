import { useState, useEffect, useCallback, useRef } from 'react';
import { recipeAPI, categoryAPI } from '../utils/api';

// ─── useRecipeSearch ──────────────────────────────────────────────────────────
export const useRecipeSearch = (initialParams = {}) => {
  const [recipes,    setRecipes]    = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [params,     setParams]     = useState({ page: 1, limit: 12, sortBy: 'createdAt', order: 'desc', ...initialParams });

  const abortRef = useRef(null);

  const search = useCallback(async (overrides = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      // Clean empty params
      const cleanParams = Object.fromEntries(
        Object.entries({ ...params, ...overrides }).filter(([, v]) => v !== '' && v !== null && v !== undefined)
      );
      const res = await recipeAPI.search(cleanParams);
      setRecipes(res.data);
      setPagination(res.pagination);
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [params]);

  const updateParams = useCallback((updates) => {
    setParams((prev) => ({ ...prev, ...updates, page: updates.page ?? 1 }));
  }, []);

  useEffect(() => { search(); }, [params]);

  return { recipes, pagination, loading, error, params, updateParams, refetch: search };
};

// ─── useRecipe ────────────────────────────────────────────────────────────────
export const useRecipe = (idOrSlug, mode = 'id') => {
  const [recipe,  setRecipe]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!idOrSlug) return;
    setLoading(true);
    const fn = mode === 'slug' ? recipeAPI.getBySlug : recipeAPI.getById;
    fn(idOrSlug)
      .then((res) => setRecipe(res.data))
      .catch((e)  => setError(e.message))
      .finally(() => setLoading(false));
  }, [idOrSlug, mode]);

  return { recipe, loading, error };
};

// ─── useCategories ────────────────────────────────────────────────────────────
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    categoryAPI.getAll()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return { categories, loading };
};

// ─── useFeatured ─────────────────────────────────────────────────────────────
export const useFeatured = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recipeAPI.getFeatured()
      .then((res) => setRecipes(res.data))
      .catch(() => setRecipes([]))
      .finally(() => setLoading(false));
  }, []);

  return { recipes, loading };
};

// ─── useDebounce ──────────────────────────────────────────────────────────────
export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor ──────────────────────────────────────────────────────
API.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// ─── Response interceptor ─────────────────────────────────────────────────────
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject({ message, errors: error.response?.data?.errors, status: error.response?.status });
  }
);

// ─── Recipe API ───────────────────────────────────────────────────────────────
export const recipeAPI = {
  search:     (params) => API.get('/recipes', { params }),
  getById:    (id)     => API.get(`/recipes/${id}`),
  getBySlug:  (slug)   => API.get(`/recipes/slug/${slug}`),
  getFeatured:()       => API.get('/recipes/featured'),
  getStats:   ()       => API.get('/recipes/stats'),
  getSimilar: (id)     => API.get(`/recipes/${id}/similar`),
  create:     (data)   => API.post('/recipes', data),
  update:     (id, data) => API.put(`/recipes/${id}`, data),
  delete:     (id)     => API.delete(`/recipes/${id}`),
  rate:       (id, data) => API.post(`/recipes/${id}/rate`, data),
};

// ─── User API ─────────────────────────────────────────────────────────────────
export const userAPI = {
  getAll:       (params) => API.get('/users', { params }),
  getById:      (id)     => API.get(`/users/${id}`),
  create:       (data)   => API.post('/users', data),
  update:       (id, data) => API.put(`/users/${id}`, data),
  getUserRecipes: (id, params) => API.get(`/users/${id}/recipes`, { params }),
  getSaved:     (id)     => API.get(`/users/${id}/saved`),
  toggleSave:   (id, recipeId) => API.post(`/users/${id}/save`, { recipeId }),
};

// ─── Category API ─────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll:  ()       => API.get('/categories'),
  getById: (id)     => API.get(`/categories/${id}`),
  create:  (data)   => API.post('/categories', data),
  update:  (id, data) => API.put(`/categories/${id}`, data),
};

export default API;

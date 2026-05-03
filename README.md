# 🍳 Dishcraft — Recipe Sharing Platform

A full-stack recipe sharing platform built with **React**, **Node.js/Express**, and **MongoDB**. Features advanced search with query parameters, data validation, RESTful APIs, and a polished UI.

---

## 🗂 Project Structure

```
recipe-platform/
├── backend/
│   ├── controllers/
│   │   ├── recipeController.js     # Full CRUD + search, rating, stats
│   │   ├── userController.js       # User CRUD + saved recipes
│   │   └── categoryController.js  # Category management
│   ├── middleware/
│   │   ├── errorHandler.js        # Global error handling
│   │   └── rateLimiter.js         # In-memory rate limiting
│   ├── models/
│   │   ├── Recipe.js              # Recipe schema with text indexes
│   │   ├── User.js                # User schema
│   │   └── Category.js            # Category schema
│   ├── routes/
│   │   ├── recipes.js             # /api/recipes routes
│   │   ├── users.js               # /api/users routes
│   │   └── categories.js          # /api/categories routes
│   ├── validators/
│   │   └── index.js               # Joi schemas + middleware factory
│   ├── seed.js                    # Database seeder (8 recipes, 3 users, 8 categories)
│   ├── server.js                  # Express app entry point
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx          # Sticky nav with inline search
│       │   ├── Footer.jsx          # Links to filtered searches
│       │   ├── RecipeCard.jsx      # Card with rating, dietary badges
│       │   └── SearchFilters.jsx   # Full sidebar filter panel
│       ├── hooks/
│       │   └── useRecipes.js       # useRecipeSearch, useRecipe, useCategories, useDebounce
│       ├── pages/
│       │   ├── HomePage.jsx        # Hero, categories, featured, recent
│       │   ├── SearchPage.jsx      # Search + filter + pagination
│       │   ├── RecipeDetailPage.jsx # Full recipe with tabbed view, rating
│       │   └── CreateRecipePage.jsx # 4-step recipe creation form
│       ├── styles/                 # Modular CSS per component
│       └── utils/
│           └── api.js              # Axios service layer for all endpoints
└── package.json                   # Root scripts (dev, seed, install:all)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# 1. Clone the repo
git clone <repo-url>
cd recipe-platform

# 2. Install all dependencies
npm run install:all

# 3. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your MONGO_URI

# 4. Seed the database
npm run seed

# 5. Start development servers
npm run dev
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

---

## 📡 API Reference

### Recipes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/recipes` | Search & filter recipes (query params) |
| `POST` | `/api/recipes` | Create a new recipe |
| `GET` | `/api/recipes/featured` | Get featured recipes |
| `GET` | `/api/recipes/stats` | Platform statistics |
| `GET` | `/api/recipes/slug/:slug` | Get recipe by slug |
| `GET` | `/api/recipes/:id` | Get recipe by ID |
| `PUT` | `/api/recipes/:id` | Update recipe |
| `DELETE` | `/api/recipes/:id` | Delete recipe |
| `POST` | `/api/recipes/:id/rate` | Rate a recipe |
| `GET` | `/api/recipes/:id/similar` | Similar recipes |

### Advanced Search Query Parameters

```
GET /api/recipes?q=pasta&category=<id>&cuisine=Italian&difficulty=Easy
  &minRating=4&maxTime=30&servings=2
  &isVegan=true&isVegetarian=true&isGlutenFree=true&isDairyFree=true&isKeto=true&isPaleo=true
  &tags=quick,healthy&sortBy=avgRating&order=desc&page=1&limit=12
```

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Full-text search (title, description, tags) |
| `category` | ObjectId | Filter by category |
| `cuisine` | string | Filter by cuisine (regex) |
| `difficulty` | Easy/Medium/Hard/Expert | Filter by difficulty |
| `minRating` | 0-5 | Minimum average rating |
| `maxTime` | number | Max total cook time (minutes) |
| `servings` | number | Minimum servings |
| `isVegan` | boolean | Vegan filter |
| `isVegetarian` | boolean | Vegetarian filter |
| `isGlutenFree` | boolean | Gluten-free filter |
| `isDairyFree` | boolean | Dairy-free filter |
| `isKeto` | boolean | Keto filter |
| `isPaleo` | boolean | Paleo filter |
| `tags` | string/array | Filter by tags |
| `sortBy` | createdAt/avgRating/viewCount/totalTime | Sort field |
| `order` | asc/desc | Sort direction |
| `page` | number | Page number (default: 1) |
| `limit` | 1-50 | Results per page (default: 12) |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/users` | List all users |
| `POST` | `/api/users` | Create user |
| `GET` | `/api/users/:id` | Get user profile |
| `PUT` | `/api/users/:id` | Update user |
| `DELETE` | `/api/users/:id` | Deactivate user |
| `GET` | `/api/users/:id/recipes` | User's recipes |
| `GET` | `/api/users/:id/saved` | Saved recipes |
| `POST` | `/api/users/:id/save` | Toggle save recipe |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/categories` | All active categories |
| `POST` | `/api/categories` | Create category |
| `GET` | `/api/categories/:id` | Get category |
| `PUT` | `/api/categories/:id` | Update category |
| `DELETE` | `/api/categories/:id` | Soft-delete category |

---

## 🏗 Architecture Highlights

### Backend

- **Modular MVC** — controllers, routes, models, middleware fully separated
- **Joi Validation** — all request bodies and query strings validated before hitting controllers
- **Text Search** — MongoDB `$text` index on `title`, `description`, and `tags`
- **Compound Indexes** — on `category`, `author`, `avgRating`, `cuisine`, `difficulty`, dietary flags
- **Static `buildSearchQuery`** — clean query-building logic on the Recipe model
- **Pre-save Hooks** — auto-slug generation, `totalTime` computation
- **Aggregation** — stats endpoint uses MongoDB aggregation pipeline
- **Rate Limiting** — in-memory per-IP limiter (swap for `express-rate-limit` + Redis in prod)
- **Centralized Error Handler** — Mongoose errors, cast errors, duplicates all normalized

### Frontend

- **Custom Hooks** — `useRecipeSearch` with abort controller, `useDebounce`, `useCategories`, `useFeatured`
- **Axios Interceptors** — normalized error format across all API calls
- **URL Sync** — search filters sync with `URLSearchParams` for shareable search links
- **Servings Scaler** — ingredient quantities scale dynamically on the detail page
- **4-Step Form** — recipe creation split into logical steps with client-side validation
- **Responsive Design** — CSS Grid and media queries for mobile/tablet/desktop

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| `--terracotta` | `#C2593A` — primary actions |
| `--sage` | `#5C7A5F` — dietary/success states |
| `--cream` | `#FDF6EC` — page background |
| `--charcoal` | `#2C2C2C` — headings/text |
| `--gold` | `#D4A853` — star ratings |
| Font Display | Playfair Display (serif) |
| Font Body | DM Sans (sans-serif) |

---

## 🌱 Seeded Data

Running `npm run seed` creates:
- **8 Categories**: Breakfast, Lunch, Dinner, Desserts, Soups, Snacks, Beverages, Vegan
- **3 Users**: Chef Maria, Raj K., Sophie Bakes
- **8 Recipes**: Carbonara, Butter Chicken, Avocado Toast, Lava Cake, Vegan Tikka, French Onion Soup, Smoothie Bowl, Crispy Wings

---

## 🔧 Production Checklist

- [ ] Replace in-memory rate limiter with `express-rate-limit` + Redis
- [ ] Add JWT authentication middleware
- [ ] Add image upload with Cloudinary/S3
- [ ] Enable MongoDB Atlas for cloud hosting
- [ ] Add `helmet` CSP configuration
- [ ] Set up PM2 or Docker for process management
- [ ] Add API documentation with Swagger/OpenAPI

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const recipeRoutes   = require('./routes/recipes');
const userRoutes     = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { rateLimiter }            = require('./middleware/rateLimiter');

const app = express();

// ─── Security & Logging ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(morgan('dev'));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate Limiting ────────────────────────────────────────────────────────────
app.use('/api', rateLimiter(200, 15 * 60 * 1000));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/recipes',    recipeRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/categories', categoryRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', message: 'Recipe Platform API is running', timestamp: new Date().toISOString() })
);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Database + Server ────────────────────────────────────────────────────────
const PORT      = process.env.PORT      || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/recipe_platform';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;

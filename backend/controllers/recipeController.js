const Recipe = require('../models/Recipe');
const Category = require('../models/Category');

// ─── Helpers ──────────────────────────────────────────────────────────────────
const sendSuccess = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, ...data });

const sendError = (res, message, statusCode = 500, errors = null) =>
  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });

// ─── GET /api/recipes (Advanced Search) ──────────────────────────────────────
exports.getRecipes = async (req, res) => {
  try {
    const params = req.validatedQuery;
    const { sortBy, order, page, limit } = params;

    const filter = Recipe.buildSearchQuery(params);
    const skip   = (page - 1) * limit;
    const sort   = { [sortBy === 'createdAt' ? 'createdAt' : sortBy]: order === 'asc' ? 1 : -1 };

    // If text search, add score sort
    const projection = params.q ? { score: { $meta: 'textScore' } } : {};
    if (params.q) sort.score = { $meta: 'textScore' };

    const [recipes, total] = await Promise.all([
      Recipe.find(filter, projection)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('author', 'username displayName avatar')
        .populate('category', 'name slug icon color')
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    sendSuccess(res, {
      data: recipes,
      pagination: {
        total, page, limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── GET /api/recipes/:id ─────────────────────────────────────────────────────
exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username displayName avatar bio')
      .populate('category', 'name slug icon color')
      .populate('ratings.userId', 'username displayName avatar');

    if (!recipe) return sendError(res, 'Recipe not found', 404);

    // Increment view count
    recipe.viewCount += 1;
    await recipe.save();

    sendSuccess(res, { data: recipe });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── GET /api/recipes/slug/:slug ─────────────────────────────────────────────
exports.getRecipeBySlug = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({ slug: req.params.slug, isPublished: true })
      .populate('author', 'username displayName avatar bio')
      .populate('category', 'name slug icon color')
      .populate('ratings.userId', 'username displayName avatar');

    if (!recipe) return sendError(res, 'Recipe not found', 404);

    recipe.viewCount += 1;
    await recipe.save();

    sendSuccess(res, { data: recipe });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── POST /api/recipes ────────────────────────────────────────────────────────
exports.createRecipe = async (req, res) => {
  try {
    // Normalize steps order
    if (req.body.steps) {
      req.body.steps = req.body.steps.map((s, i) => ({ ...s, order: i + 1 }));
    }

    const recipe = await Recipe.create(req.body);

    // Increment category recipe count
    await Category.findByIdAndUpdate(req.body.category, { $inc: { recipeCount: 1 } });

    const populated = await recipe.populate([
      { path: 'author', select: 'username displayName avatar' },
      { path: 'category', select: 'name slug icon color' },
    ]);

    sendSuccess(res, { data: populated, message: 'Recipe created successfully' }, 201);
  } catch (err) {
    if (err.code === 11000) return sendError(res, 'Recipe with this title already exists', 409);
    sendError(res, err.message);
  }
};

// ─── PUT /api/recipes/:id ─────────────────────────────────────────────────────
exports.updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return sendError(res, 'Recipe not found', 404);

    const oldCategory = recipe.category.toString();
    const newCategory = req.body.category;

    Object.assign(recipe, req.body);
    if (req.body.steps) {
      recipe.steps = req.body.steps.map((s, i) => ({ ...s, order: i + 1 }));
    }
    await recipe.save();

    // Update category counts if changed
    if (newCategory && newCategory !== oldCategory) {
      await Category.findByIdAndUpdate(oldCategory, { $inc: { recipeCount: -1 } });
      await Category.findByIdAndUpdate(newCategory, { $inc: { recipeCount: 1 } });
    }

    const populated = await recipe.populate([
      { path: 'author', select: 'username displayName avatar' },
      { path: 'category', select: 'name slug icon color' },
    ]);

    sendSuccess(res, { data: populated, message: 'Recipe updated successfully' });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── DELETE /api/recipes/:id ──────────────────────────────────────────────────
exports.deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) return sendError(res, 'Recipe not found', 404);

    await Category.findByIdAndUpdate(recipe.category, { $inc: { recipeCount: -1 } });

    sendSuccess(res, { message: 'Recipe deleted successfully' });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── POST /api/recipes/:id/rate ───────────────────────────────────────────────
exports.rateRecipe = async (req, res) => {
  try {
    const { userId, score, comment } = req.body;
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return sendError(res, 'Recipe not found', 404);

    const existingIdx = recipe.ratings.findIndex((r) => r.userId.toString() === userId);
    if (existingIdx > -1) {
      recipe.ratings[existingIdx].score   = score;
      recipe.ratings[existingIdx].comment = comment || '';
    } else {
      recipe.ratings.push({ userId, score, comment });
    }

    recipe.recalcRating();
    await recipe.save();

    sendSuccess(res, { data: { avgRating: recipe.avgRating, ratingCount: recipe.ratingCount } });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── GET /api/recipes/featured ────────────────────────────────────────────────
exports.getFeatured = async (req, res) => {
  try {
    const recipes = await Recipe.find({ isPublished: true, isFeatured: true })
      .sort({ avgRating: -1 })
      .limit(6)
      .populate('author', 'username displayName avatar')
      .populate('category', 'name slug icon color')
      .lean();

    sendSuccess(res, { data: recipes });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── GET /api/recipes/:id/similar ────────────────────────────────────────────
exports.getSimilar = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).lean();
    if (!recipe) return sendError(res, 'Recipe not found', 404);

    const similar = await Recipe.find({
      _id:         { $ne: recipe._id },
      isPublished: true,
      $or: [
        { category: recipe.category },
        { tags: { $in: recipe.tags } },
        { cuisine: recipe.cuisine },
      ],
    })
      .sort({ avgRating: -1 })
      .limit(4)
      .populate('author', 'username displayName avatar')
      .populate('category', 'name slug icon color')
      .lean();

    sendSuccess(res, { data: similar });
  } catch (err) {
    sendError(res, err.message);
  }
};

// ─── GET /api/recipes/stats ───────────────────────────────────────────────────
exports.getStats = async (req, res) => {
  try {
    const [totalRecipes, avgRating, topCuisines, difficultyBreakdown] = await Promise.all([
      Recipe.countDocuments({ isPublished: true }),

      Recipe.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, avg: { $avg: '$avgRating' } } },
      ]),

      Recipe.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$cuisine', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),

      Recipe.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      ]),
    ]);

    sendSuccess(res, {
      data: {
        totalRecipes,
        avgPlatformRating: avgRating[0]?.avg?.toFixed(1) || 0,
        topCuisines,
        difficultyBreakdown,
      },
    });
  } catch (err) {
    sendError(res, err.message);
  }
};

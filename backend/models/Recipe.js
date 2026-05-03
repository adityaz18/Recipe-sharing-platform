const mongoose = require('mongoose');
const slugify = require('slugify');

// ─── Sub-schemas ──────────────────────────────────────────────────────────────
const IngredientSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  quantity: { type: String, required: true, trim: true },
  unit:     { type: String, trim: true, default: '' },
  notes:    { type: String, trim: true, default: '' },
}, { _id: false });

const StepSchema = new mongoose.Schema({
  order:       { type: Number, required: true },
  instruction: { type: String, required: true, trim: true },
  duration:    { type: Number, default: 0 }, // minutes
  tip:         { type: String, trim: true, default: '' },
}, { _id: false });

const NutritionSchema = new mongoose.Schema({
  calories:      { type: Number, default: 0 },
  protein:       { type: Number, default: 0 },  // grams
  carbohydrates: { type: Number, default: 0 },  // grams
  fat:           { type: Number, default: 0 },  // grams
  fiber:         { type: Number, default: 0 },  // grams
  sugar:         { type: Number, default: 0 },  // grams
}, { _id: false });

const RatingSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score:     { type: Number, required: true, min: 1, max: 5 },
  comment:   { type: String, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

// ─── Main Recipe Schema ───────────────────────────────────────────────────────
const RecipeSchema = new mongoose.Schema(
  {
    title: {
      type: String, required: [true, 'Title is required'],
      trim: true, minlength: 3, maxlength: 100,
    },
    slug: { type: String, unique: true, lowercase: true },

    description: {
      type: String, required: [true, 'Description is required'],
      trim: true, minlength: 10, maxlength: 1000,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId, ref: 'User',
      required: [true, 'Author is required'],
    },

    category: {
      type: mongoose.Schema.Types.ObjectId, ref: 'Category',
      required: [true, 'Category is required'],
    },

    cuisine:     { type: String, trim: true, default: 'International' },
    difficulty:  { type: String, enum: ['Easy', 'Medium', 'Hard', 'Expert'], default: 'Medium' },

    prepTime:  { type: Number, required: true, min: 0 },  // minutes
    cookTime:  { type: Number, required: true, min: 0 },  // minutes
    totalTime: { type: Number },                           // auto-computed

    servings: { type: Number, required: true, min: 1, max: 100 },

    ingredients: {
      type: [IngredientSchema],
      validate: { validator: v => v.length >= 1, message: 'At least one ingredient required' },
    },
    steps: {
      type: [StepSchema],
      validate: { validator: v => v.length >= 1, message: 'At least one step required' },
    },

    nutrition: { type: NutritionSchema, default: () => ({}) },

    tags:   { type: [String], default: [] },
    images: { type: [String], default: [] },    // URLs

    dietaryInfo: {
      isVegan:       { type: Boolean, default: false },
      isVegetarian:  { type: Boolean, default: false },
      isGlutenFree:  { type: Boolean, default: false },
      isDairyFree:   { type: Boolean, default: false },
      isKeto:        { type: Boolean, default: false },
      isPaleo:       { type: Boolean, default: false },
    },

    ratings:     { type: [RatingSchema], default: [] },
    avgRating:   { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },

    viewCount:    { type: Number, default: 0 },
    saveCount:    { type: Number, default: 0 },
    isPublished:  { type: Boolean, default: true },
    isFeatured:   { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes for search performance ──────────────────────────────────────────
RecipeSchema.index({ title: 'text', description: 'text', tags: 'text' });
RecipeSchema.index({ slug: 1 });
RecipeSchema.index({ category: 1 });
RecipeSchema.index({ author: 1 });
RecipeSchema.index({ avgRating: -1 });
RecipeSchema.index({ createdAt: -1 });
RecipeSchema.index({ cuisine: 1 });
RecipeSchema.index({ difficulty: 1 });
RecipeSchema.index({ 'dietaryInfo.isVegan': 1 });
RecipeSchema.index({ 'dietaryInfo.isVegetarian': 1 });
RecipeSchema.index({ 'dietaryInfo.isGlutenFree': 1 });

// ─── Pre-save hooks ───────────────────────────────────────────────────────────
RecipeSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  this.totalTime = (this.prepTime || 0) + (this.cookTime || 0);
  next();
});

// ─── Methods ──────────────────────────────────────────────────────────────────
RecipeSchema.methods.recalcRating = function () {
  if (this.ratings.length === 0) {
    this.avgRating = 0;
    this.ratingCount = 0;
  } else {
    const sum = this.ratings.reduce((acc, r) => acc + r.score, 0);
    this.avgRating = Math.round((sum / this.ratings.length) * 10) / 10;
    this.ratingCount = this.ratings.length;
  }
};

// ─── Statics ──────────────────────────────────────────────────────────────────
RecipeSchema.statics.buildSearchQuery = function (params) {
  const {
    q, category, cuisine, difficulty,
    minRating, maxTime, servings,
    isVegan, isVegetarian, isGlutenFree, isDairyFree, isKeto, isPaleo,
    tags, author,
  } = params;

  const filter = { isPublished: true };

  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (cuisine) filter.cuisine = new RegExp(cuisine, 'i');
  if (difficulty) filter.difficulty = difficulty;
  if (minRating) filter.avgRating = { $gte: parseFloat(minRating) };
  if (maxTime) filter.totalTime = { $lte: parseInt(maxTime) };
  if (servings) filter.servings = { $gte: parseInt(servings) };
  if (author) filter.author = author;
  if (tags) filter.tags = { $in: Array.isArray(tags) ? tags : [tags] };

  const dietaryMap = { isVegan, isVegetarian, isGlutenFree, isDairyFree, isKeto, isPaleo };
  for (const [key, val] of Object.entries(dietaryMap)) {
    if (val === 'true' || val === true) filter[`dietaryInfo.${key}`] = true;
  }

  return filter;
};

module.exports = mongoose.model('Recipe', RecipeSchema);

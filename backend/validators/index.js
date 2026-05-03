const Joi = require('joi');

// ─── Recipe Validators ────────────────────────────────────────────────────────
const ingredientSchema = Joi.object({
  name:     Joi.string().trim().required(),
  quantity: Joi.string().trim().required(),
  unit:     Joi.string().trim().allow('').default(''),
  notes:    Joi.string().trim().allow('').default(''),
});

const stepSchema = Joi.object({
  order:       Joi.number().integer().min(1).required(),
  instruction: Joi.string().trim().required(),
  duration:    Joi.number().min(0).default(0),
  tip:         Joi.string().trim().allow('').default(''),
});

const nutritionSchema = Joi.object({
  calories:      Joi.number().min(0).default(0),
  protein:       Joi.number().min(0).default(0),
  carbohydrates: Joi.number().min(0).default(0),
  fat:           Joi.number().min(0).default(0),
  fiber:         Joi.number().min(0).default(0),
  sugar:         Joi.number().min(0).default(0),
});

const dietaryInfoSchema = Joi.object({
  isVegan:      Joi.boolean().default(false),
  isVegetarian: Joi.boolean().default(false),
  isGlutenFree: Joi.boolean().default(false),
  isDairyFree:  Joi.boolean().default(false),
  isKeto:       Joi.boolean().default(false),
  isPaleo:      Joi.boolean().default(false),
});

const createRecipeSchema = Joi.object({
  title:       Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  author:      Joi.string().hex().length(24).required(),
  category:    Joi.string().hex().length(24).required(),
  cuisine:     Joi.string().trim().max(50).default('International'),
  difficulty:  Joi.string().valid('Easy', 'Medium', 'Hard', 'Expert').default('Medium'),
  prepTime:    Joi.number().min(0).required(),
  cookTime:    Joi.number().min(0).required(),
  servings:    Joi.number().min(1).max(100).required(),
  ingredients: Joi.array().items(ingredientSchema).min(1).required(),
  steps:       Joi.array().items(stepSchema).min(1).required(),
  nutrition:   nutritionSchema.default({}),
  tags:        Joi.array().items(Joi.string().trim().lowercase()).default([]),
  images:      Joi.array().items(Joi.string().uri()).default([]),
  dietaryInfo: dietaryInfoSchema.default({}),
  isPublished: Joi.boolean().default(true),
});

const updateRecipeSchema = createRecipeSchema.fork(
  ['title', 'description', 'author', 'category', 'prepTime', 'cookTime', 'servings', 'ingredients', 'steps'],
  (schema) => schema.optional()
);

const searchQuerySchema = Joi.object({
  q:            Joi.string().trim().max(100).allow(''),
  category:     Joi.string().hex().length(24),
  cuisine:      Joi.string().trim().max(50),
  difficulty:   Joi.string().valid('Easy', 'Medium', 'Hard', 'Expert'),
  minRating:    Joi.number().min(0).max(5),
  maxTime:      Joi.number().min(1),
  servings:     Joi.number().min(1),
  author:       Joi.string().hex().length(24),
  tags:         Joi.alternatives().try(Joi.array().items(Joi.string()), Joi.string()),
  isVegan:      Joi.boolean(),
  isVegetarian: Joi.boolean(),
  isGlutenFree: Joi.boolean(),
  isDairyFree:  Joi.boolean(),
  isKeto:       Joi.boolean(),
  isPaleo:      Joi.boolean(),
  sortBy:       Joi.string().valid('createdAt', 'avgRating', 'viewCount', 'totalTime', 'title').default('createdAt'),
  order:        Joi.string().valid('asc', 'desc').default('desc'),
  page:         Joi.number().integer().min(1).default(1),
  limit:        Joi.number().integer().min(1).max(50).default(12),
}).options({ allowUnknown: false });

const ratingSchema = Joi.object({
  userId:  Joi.string().hex().length(24).required(),
  score:   Joi.number().min(1).max(5).required(),
  comment: Joi.string().trim().max(500).allow(''),
});

// ─── User Validators ──────────────────────────────────────────────────────────
const createUserSchema = Joi.object({
  username:    Joi.string().alphanum().min(3).max(30).required(),
  email:       Joi.string().email().lowercase().required(),
  displayName: Joi.string().trim().max(60).allow(''),
  bio:         Joi.string().trim().max(300).allow(''),
  avatar:      Joi.string().uri().allow(''),
});

const updateUserSchema = createUserSchema.fork(
  ['username', 'email'],
  (schema) => schema.optional()
);

// ─── Category Validators ──────────────────────────────────────────────────────
const createCategorySchema = Joi.object({
  name:        Joi.string().trim().max(50).required(),
  description: Joi.string().trim().max(200).allow(''),
  icon:        Joi.string().default('🍽️'),
  color:       Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#FF6B35'),
});

// ─── Validation Middleware Factory ────────────────────────────────────────────
const validate = (schema, source = 'body') => (req, res, next) => {
  const data = source === 'query' ? req.query : req.body;
  const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });

  if (error) {
    const errors = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/['"]/g, ''),
    }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  if (source === 'query') req.validatedQuery = value;
  else req.body = value;

  next();
};

module.exports = {
  validate,
  schemas: {
    createRecipe: createRecipeSchema,
    updateRecipe: updateRecipeSchema,
    searchQuery:  searchQuerySchema,
    rating:       ratingSchema,
    createUser:   createUserSchema,
    updateUser:   updateUserSchema,
    createCategory: createCategorySchema,
  },
};

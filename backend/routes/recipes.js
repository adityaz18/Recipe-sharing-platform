const router = require('express').Router();
const ctrl   = require('../controllers/recipeController');
const { validate, schemas } = require('../validators');

// Special routes first
router.get('/featured', ctrl.getFeatured);
router.get('/stats',    ctrl.getStats);

// Main CRUD
router.get('/',    validate(schemas.searchQuery, 'query'), ctrl.getRecipes);
router.post('/',   validate(schemas.createRecipe),         ctrl.createRecipe);

router.get('/slug/:slug', ctrl.getRecipeBySlug);

router.get('/:id',    ctrl.getRecipeById);
router.put('/:id',    validate(schemas.updateRecipe), ctrl.updateRecipe);
router.delete('/:id', ctrl.deleteRecipe);

// Sub-resources
router.post('/:id/rate',   validate(schemas.rating), ctrl.rateRecipe);
router.get('/:id/similar', ctrl.getSimilar);

module.exports = router;

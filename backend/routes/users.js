const router = require('express').Router();
const ctrl   = require('../controllers/userController');
const { validate, schemas } = require('../validators');

router.get('/',    ctrl.getAllUsers);
router.post('/',   validate(schemas.createUser), ctrl.createUser);

router.get('/:id',    ctrl.getUserById);
router.put('/:id',    validate(schemas.updateUser), ctrl.updateUser);
router.delete('/:id', ctrl.deleteUser);

router.get('/:id/recipes', ctrl.getUserRecipes);
router.get('/:id/saved',   ctrl.getSavedRecipes);
router.post('/:id/save',   ctrl.saveRecipe);

module.exports = router;

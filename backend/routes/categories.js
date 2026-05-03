const router = require('express').Router();
const ctrl   = require('../controllers/categoryController');
const { validate, schemas } = require('../validators');

router.get('/',    ctrl.getAll);
router.post('/',   validate(schemas.createCategory), ctrl.create);
router.get('/:id',    ctrl.getById);
router.put('/:id',    ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

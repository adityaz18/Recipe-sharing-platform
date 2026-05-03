const Category = require('../models/Category');

const ok  = (res, data, code = 200) => res.status(code).json({ success: true, ...data });
const err = (res, msg, code = 500) => res.status(code).json({ success: false, message: msg });

exports.getAll = async (req, res) => {
  try {
    const cats = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
    ok(res, { data: cats });
  } catch (e) { err(res, e.message); }
};

exports.getById = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return err(res, 'Category not found', 404);
    ok(res, { data: cat });
  } catch (e) { err(res, e.message); }
};

exports.create = async (req, res) => {
  try {
    const cat = await Category.create(req.body);
    ok(res, { data: cat, message: 'Category created' }, 201);
  } catch (e) {
    if (e.code === 11000) return err(res, 'Category already exists', 409);
    err(res, e.message);
  }
};

exports.update = async (req, res) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!cat) return err(res, 'Category not found', 404);
    ok(res, { data: cat, message: 'Category updated' });
  } catch (e) { err(res, e.message); }
};

exports.remove = async (req, res) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!cat) return err(res, 'Category not found', 404);
    ok(res, { message: 'Category removed' });
  } catch (e) { err(res, e.message); }
};

const User = require('../models/User');
const Recipe = require('../models/Recipe');

const sendSuccess = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, ...data });
const sendError = (res, message, statusCode = 500) =>
  res.status(statusCode).json({ success: false, message });

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find({ isActive: true }).select('-__v').skip(skip).limit(parseInt(limit)).lean(),
      User.countDocuments({ isActive: true }),
    ]);
    sendSuccess(res, { data: users, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) { sendError(res, err.message); }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) return sendError(res, 'User not found', 404);
    sendSuccess(res, { data: user });
  } catch (err) { sendError(res, err.message); }
};

exports.createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    sendSuccess(res, { data: user, message: 'User created' }, 201);
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return sendError(res, `${field} already exists`, 409);
    }
    sendError(res, err.message);
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return sendError(res, 'User not found', 404);
    sendSuccess(res, { data: user, message: 'User updated' });
  } catch (err) { sendError(res, err.message); }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return sendError(res, 'User not found', 404);
    sendSuccess(res, { message: 'User deactivated' });
  } catch (err) { sendError(res, err.message); }
};

exports.getUserRecipes = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;
    const filter = { author: req.params.id, isPublished: true };
    const [recipes, total] = await Promise.all([
      Recipe.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .populate('category', 'name slug icon color').lean(),
      Recipe.countDocuments(filter),
    ]);
    sendSuccess(res, { data: recipes, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) { sendError(res, err.message); }
};

exports.saveRecipe = async (req, res) => {
  try {
    const { recipeId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'User not found', 404);

    const alreadySaved = user.savedRecipes.includes(recipeId);
    if (alreadySaved) {
      user.savedRecipes.pull(recipeId);
      await Recipe.findByIdAndUpdate(recipeId, { $inc: { saveCount: -1 } });
    } else {
      user.savedRecipes.addToSet(recipeId);
      await Recipe.findByIdAndUpdate(recipeId, { $inc: { saveCount: 1 } });
    }
    await user.save();
    sendSuccess(res, { saved: !alreadySaved, message: alreadySaved ? 'Recipe unsaved' : 'Recipe saved' });
  } catch (err) { sendError(res, err.message); }
};

exports.getSavedRecipes = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate({ path: 'savedRecipes', populate: [{ path: 'author', select: 'username displayName avatar' }, { path: 'category', select: 'name slug icon color' }] });
    if (!user) return sendError(res, 'User not found', 404);
    sendSuccess(res, { data: user.savedRecipes });
  } catch (err) { sendError(res, err.message); }
};

const mongoose = require('mongoose');
const slugify = require('slugify');

const CategorySchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true, maxlength: 50 },
    slug:        { type: String, unique: true, lowercase: true },
    description: { type: String, trim: true, maxlength: 200 },
    icon:        { type: String, default: '🍽️' },
    color:       { type: String, default: '#FF6B35' },
    recipeCount: { type: Number, default: 0 },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

CategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Category', CategorySchema);

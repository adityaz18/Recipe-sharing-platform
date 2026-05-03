const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String, required: [true, 'Username is required'],
      unique: true, trim: true, minlength: 3, maxlength: 30,
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'],
    },
    email: {
      type: String, required: [true, 'Email is required'],
      unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    displayName: { type: String, trim: true, maxlength: 60 },
    bio:         { type: String, trim: true, maxlength: 300 },
    avatar:      { type: String, default: '' },

    savedRecipes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }],

    isActive: { type: Boolean, default: true },
    role:     { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });

module.exports = mongoose.model('User', UserSchema);

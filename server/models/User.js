const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  passwordHistory: {
    type: [String],
    default: []
  },
  passwordChangedAt: {
    type: Date,
    default: Date.now
  },
  pin: {
    type: String,
    default: null
  },
  pinSetAt: {
    type: Date,
    default: null
  },
  backupCodes: {
    type: [String],
    default: []
  },
  backupCodesUsed: {
    type: [String],
    default: []
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  emailOtp: {
    code: { type: String, default: null },
    expiresAt: { type: Date, default: null }
  },
  phoneOtp: {
    code: { type: String, default: null },
    expiresAt: { type: Date, default: null }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.methods.isPasswordExpired = function () {
  const now = new Date();
  const changed = new Date(this.passwordChangedAt);
  const diffDays = Math.floor((now - changed) / (1000 * 60 * 60 * 24));
  return diffDays >= 15;
};

userSchema.methods.daysUntilPasswordExpiry = function () {
  const now = new Date();
  const changed = new Date(this.passwordChangedAt);
  const diffDays = Math.floor((now - changed) / (1000 * 60 * 60 * 24));
  return Math.max(0, 15 - diffDays);
};

userSchema.methods.isPinRequired = function () {
  if (!this.pinSetAt) return true;
  const now = new Date();
  const pinSet = new Date(this.pinSetAt);
  const diffHours = (now - pinSet) / (1000 * 60 * 60);
  return diffHours >= 24;
};

module.exports = mongoose.model('User', userSchema);
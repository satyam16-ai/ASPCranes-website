import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ALL_PAGES = [
  'homepage', 'about', 'cranes', 'services', 'projects',
  'blogs', 'careers', 'categories', 'clients', 'faqs', 'contacts', 'settings',
  'catalogue',
];

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role:     { type: String, enum: ['superadmin', 'admin'], default: 'admin' },
    isActive: { type: Boolean, default: true },
    refreshToken: { type: String, select: false },
    lastLogin:    { type: Date },
    avatar:       { type: String, default: '' },
    allowedPages: {
      type: [{ type: String, enum: ALL_PAGES }],
      default: [],
    },
    accessGrantedAt: { type: Date },
    accessRevokedAt: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    lockUntil:     { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;

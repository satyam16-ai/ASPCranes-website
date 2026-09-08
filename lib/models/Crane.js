import mongoose from 'mongoose';
import slugify from 'slugify';
import { attachmentSchema, syncPrimaryImage } from './shared.js';

const craneSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    slug:     { type: String, unique: true },
    subtitle: { type: String },
    description: { type: String },
    image:    { type: String },
    images:   [{ type: String }],
    attachments: [attachmentSchema],
    badge:    { type: String, default: 'PREMIUM FLEET' },
    category: {
      type: String,
      enum: ['tower', 'truck-mounted', 'crawler', 'pick-carry', 'awp', 'trailer', 'other'],
      default: 'other',
    },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    specs:    { type: Map, of: String },
    features: [{ type: String }],
    isActive:   { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    order:      { type: Number, default: 0 },
    metaTitle:       { type: String },
    metaDescription: { type: String },
  },
  { timestamps: true }
);

craneSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});
syncPrimaryImage(craneSchema);

const Crane = mongoose.models.Crane || mongoose.model('Crane', craneSchema);
export default Crane;

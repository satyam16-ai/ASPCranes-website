import mongoose from 'mongoose';

// Shared attachment sub-schema (videos + documents on Crane/Service/Project/Blog)
export const attachmentSchema = new mongoose.Schema(
  {
    url:  { type: String, required: true },
    type: { type: String, enum: ['video', 'document'], required: true },
    name: { type: String },
  },
  { _id: false }
);

// Keeps legacy `image` field in sync with `images[0]` for every model that
// has a gallery. Hooked into both save() and findOneAndUpdate().
export function syncPrimaryImage(schema) {
  schema.pre('save', function (next) {
    if (Array.isArray(this.images) && this.images.length > 0) {
      this.image = this.images[0];
    }
    next();
  });

  // Mongoose 8.x: pre('findOneAndUpdate') hook must be async or use no-arg style
  schema.pre('findOneAndUpdate', function () {
    const update = this.getUpdate() || {};
    const images = update.images || (update.$set && update.$set.images);
    if (Array.isArray(images) && images.length > 0) {
      // Ensure $set exists and sync image from images[0]
      if (update.$set) {
        update.$set.image = images[0];
      } else {
        this.setUpdate({ ...update, image: images[0] });
        return;
      }
      this.setUpdate(update);
    }
  });
}

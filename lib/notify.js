import { connectDB } from './db.js';
import User from './models/User.js';
import Notification from './models/Notification.js';

/**
 * Broadcast a notification to all superadmins + all admins with access to `page`.
 * Fire-and-forget — never throws (errors are logged only).
 *
 * @param {Object} opts
 * @param {string}   opts.type     - notification type key
 * @param {string}   opts.title    - short title
 * @param {string}   opts.message  - full message
 * @param {ObjectId|null} opts.actor - user who triggered the action (req.user._id or null for public)
 * @param {string}   [opts.page]   - page key e.g. 'cranes', 'blogs' (null = superadmin only)
 * @param {Object}   [opts.meta]   - extra data attached to notification
 */
export async function broadcastNotification({ type, title, message, actor, page = null, meta = {} }) {
  try {
    await connectDB();

    // Always notify all superadmins
    const superadmins = await User.find({ role: 'superadmin', isActive: true }).select('_id');

    // Also notify page-specific admins
    let admins = [];
    if (page) {
      admins = await User.find({
        role: 'admin',
        isActive: true,
        allowedPages: page,
      }).select('_id');
    }

    const actorStr = actor ? actor.toString() : null;
    const recipientIds = [
      ...superadmins.map((u) => u._id),
      ...admins.map((u) => u._id),
    ].filter((id, idx, arr) => {
      const s = id.toString();
      return s !== actorStr && arr.findIndex((x) => x.toString() === s) === idx;
    });

    if (recipientIds.length === 0) return;

    await Notification.insertMany(
      recipientIds.map((recipient) => ({ recipient, actor, type, title, message, meta }))
    );
  } catch (e) {
    console.error('[notify] broadcastNotification error:', e.message);
  }
}

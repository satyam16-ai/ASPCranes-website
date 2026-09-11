// GET /api/catalogues/active — Public: returns the currently active catalogue record.
// Used by the public /cateloge route to find the current PDF URL.

import { connectDB } from '@/lib/db';
import Catalogue from '@/lib/models/Catalogue';
import { ok, fail, err500, generalLimiter } from '@/lib/apiHelpers';

export async function GET(req) {
  const limited = generalLimiter(req);
  if (limited) return limited;

  try {
    await connectDB();

    // Increment view count atomically
    const catalogue = await Catalogue.findOneAndUpdate(
      { isActive: true },
      { $inc: { viewCount: 1 }, $set: { lastViewedAt: new Date() } },
      { returnDocument: 'after', sort: { publishedAt: -1 } }
    ).populate('uploadedBy', 'name');

    if (!catalogue) return fail('No active catalogue found', 404);
    return ok({ data: catalogue });
  } catch (e) {
    return err500(e);
  }
}

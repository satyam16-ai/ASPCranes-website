import { requireAuth, ok, err500 } from '@/lib/apiHelpers';

const ALL_PAGES = [
  'homepage','about','cranes','services','projects',
  'blogs','careers','categories','clients','faqs','contacts','settings',
];

export async function GET(req) {
  try {
    const { user } = await requireAuth(req);
    const u = user.toObject ? user.toObject() : { ...user };
    if (u.role === 'superadmin') u.allowedPages = ALL_PAGES;
    return ok({ data: u });
  } catch (e) {
    if (e && e.status) return e;
    return err500(e);
  }
}

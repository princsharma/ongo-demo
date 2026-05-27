// app/api/admin/doctors/route.js
//
// GET — returns every doctor (any status), with priority field, for the
// admin doctors table.

import { listAllDoctorsForAdmin } from "@/services/firebase/doctors";
import { ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withAuth({ role: "admin" }, async (_req, _ctx, auth) => {
  // Per-portal admins see only their portal's doctors; superadmins
  // see every doctor (scopedOrgSlug returns null for them).
  const orgSlug = scopedOrgSlug(auth);
  const doctors = await listAllDoctorsForAdmin(orgSlug);
  return ok({ doctors });
});

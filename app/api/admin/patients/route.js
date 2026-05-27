// app/api/admin/patients/route.js
//
// GET — returns every patient (role === "patient") for the admin
// patients table.

import { listAllPatientsForAdmin } from "@/services/firebase/users";
import { ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withAuth({ role: "admin" }, async (_req, _ctx, auth) => {
  // Per-portal admins see only their portal's patients. Superadmins
  // see every patient (scopedOrgSlug returns null for them).
  const orgSlug = scopedOrgSlug(auth);
  const patients = await listAllPatientsForAdmin(orgSlug);
  return ok({ patients });
});

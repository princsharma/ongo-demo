// app/api/admin/appointments/route.js
//
// GET — every appointment in the platform, most recent first.

import { listAllAppointmentsForAdmin } from "@/services/firebase/appointments";
import { ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withAuth({ role: "admin" }, async (_req, _ctx, auth) => {
  // Per-portal admins see only their portal's appointments; superadmins
  // see every appointment.
  const orgSlug = scopedOrgSlug(auth);
  const appointments = await listAllAppointmentsForAdmin(orgSlug);
  return ok({ appointments });
});

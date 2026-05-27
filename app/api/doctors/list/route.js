// app/api/doctors/list/route.js
//
// List of active doctors for the patient-facing booking flow. By the time
// the booking screen (S22b) calls this, the patient has already signed up
// on S20 — so we can rely on auth to scope the result to the patient's
// own portal. Doctors from other portals are never returned.
//
// A superadmin caller gets the cross-portal list (orgSlug filter dropped),
// which is convenient when debugging tenant setups.

import { listActiveDoctors } from "@/services/firebase/doctors";
import { ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withAuth(async (_req, _ctx, auth) => {
  const orgSlug = scopedOrgSlug(auth);
  const doctors = await listActiveDoctors(orgSlug);
  return ok({ doctors });
});

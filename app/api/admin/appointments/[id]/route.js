// app/api/admin/appointments/[id]/route.js
//
// PATCH — admin edit (currently just status changes — e.g. cancel).
// DELETE — hard-delete the appointment.

import {
  adminDeleteAppointment,
  getAppointment,
  updateAppointment,
} from "@/services/firebase/appointments";
import { fail, ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Tenant guard for individual-appointment mutations. Per-portal admins can
// only touch appointments inside their own portal. Superadmins (scopedOrg-
// Slug === null) bypass the check.
async function assertCanTouch(id, actingOrgSlug) {
  if (!actingOrgSlug) return;
  const appt = await getAppointment(id);
  // No appointment ⇒ let the downstream operation 404 naturally.
  if (!appt) return;
  if (appt.orgSlug && appt.orgSlug !== actingOrgSlug) {
    throw new Error("Appointment belongs to a different portal");
  }
}

export const PATCH = withAuth(
  { role: "admin" },
  async (request, { params }, auth) => {
    const id = params?.id;
    if (!id) return fail("Missing id", 400);
    const acting = scopedOrgSlug(auth);
    const body = await request.json().catch(() => ({}));
    try {
      await assertCanTouch(id, acting);
      await updateAppointment(id, body);
    } catch (err) {
      return fail(err?.message || "Update failed", 400);
    }
    return ok();
  },
);

export const DELETE = withAuth(
  { role: "admin" },
  async (_request, { params }, auth) => {
    const id = params?.id;
    if (!id) return fail("Missing id", 400);
    try {
      await adminDeleteAppointment(id, scopedOrgSlug(auth));
    } catch (err) {
      return fail(err?.message || "Delete failed", 400);
    }
    return ok();
  },
);

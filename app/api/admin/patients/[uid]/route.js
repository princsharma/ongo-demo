// app/api/admin/patients/[uid]/route.js
//
// PATCH — edit a patient (name, phone, status).
// DELETE — hard-delete the user doc.

import {
  adminDeleteUser,
  adminUpdatePatient,
} from "@/services/firebase/users";
import { fail, ok, scopedOrgSlug, withAuth } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = withAuth(
  { role: "admin" },
  async (request, { params }, auth) => {
    const uid = params?.uid;
    if (!uid) return fail("Missing uid", 400);
    const body = await request.json().catch(() => ({}));
    try {
      // scopedOrgSlug returns the admin's orgSlug, or null for a
      // superadmin (which lets the service skip the tenant check).
      await adminUpdatePatient(uid, body, scopedOrgSlug(auth));
    } catch (err) {
      return fail(err?.message || "Update failed", 400);
    }
    return ok();
  },
);

export const DELETE = withAuth(
  { role: "admin" },
  async (_request, { params }, auth) => {
    const uid = params?.uid;
    if (!uid) return fail("Missing uid", 400);
    try {
      await adminDeleteUser(uid, scopedOrgSlug(auth));
    } catch (err) {
      return fail(err?.message || "Delete failed", 400);
    }
    return ok();
  },
);

// app/api/admin/doctors/[uid]/route.js
//
// PATCH — update an individual doctor's status / priority / editable
//         profile fields. Used for approve/reject and priority bumps.
// DELETE — hard-delete the doctor's user doc.

import {
  adminDeleteDoctor,
  adminUpdateDoctor,
} from "@/services/firebase/doctors";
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
      await adminUpdateDoctor(uid, body, scopedOrgSlug(auth));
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
      await adminDeleteDoctor(uid, scopedOrgSlug(auth));
    } catch (err) {
      return fail(err?.message || "Delete failed", 400);
    }
    return ok();
  },
);

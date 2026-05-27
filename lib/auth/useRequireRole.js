// lib/auth/useRequireRole.js
//
// Drop-in guard for any page that should only render to a specific role.
//
//   const { ready, user, profile } = useRequireRole("patient");
//   if (!ready) return <Loading/>;
//   // ...render patient UI with user/profile in hand
//
// Behavior:
//   - while loading                 → ready=false, do nothing (UI shows skeleton)
//   - signed out                    → redirect to the login page for that role
//                                     (doctor → /doctor/doctor-login,
//                                      everyone else → /login)
//   - signed in, wrong role         → redirect to that user's actual home
//   - signed in, correct role       → ready=true, render
//
// Client-side guarding only — Firestore Security Rules are still the source
// of truth for which data is readable. This hook only controls navigation.

"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthUser } from "./useAuthUser";

// Slug used when no portal is set. "ongo" maps to the un-slugged URLs
// because there's no /ongo/* route — the default Ongo dashboards live at
// /dashboard/* and the login pages at /login etc.
const DEFAULT_SLUG = "ongo";

// `slug` is "" or a portal slug. Empty / "ongo" use the default Ongo URLs.
function basePathFor(slug) {
  if (!slug || slug === DEFAULT_SLUG) return "";
  return `/${slug}`;
}

// All login URLs are built from this so the per-portal variants stay in
// sync — e.g. patient login is `/login` at the root, `/<slug>/login`
// inside a portal.
function loginPathForRole(role, slug) {
  const base = basePathFor(slug);
  if (role === "doctor") return `${base}/doctor/doctor-login`;
  if (role === "admin") return `${base}/admin/admin-login`;
  return `${base}/login`;
}

function dashboardPathForRole(role, slug) {
  const base = basePathFor(slug);
  if (role === "doctor") return `${base}/dashboard/doctor`;
  if (role === "admin" || role === "superadmin")
    return `${base}/dashboard/admin`;
  return `${base}/dashboard/patient`;
}

// If the current URL is /<slug>/..., return the slug so we can keep the
// signed-out user on the same portal's login page (and send wrong-role
// users to their own portal's home).
function slugFromPath(pathname) {
  if (!pathname || pathname === "/") return null;
  const first = pathname.split("/").filter(Boolean)[0];
  // Reserved roots that are NEVER tenant slugs.
  const reserved = new Set([
    "dashboard", "login", "doctor", "admin", "api",
    "about", "contact", "weightloss-onboard",
  ]);
  if (!first || reserved.has(first)) return null;
  return first;
}

export function useRequireRole(requiredRole) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, role, loading } = useAuthUser();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      // Signed-out user — keep them on the same portal's login by reading
      // the slug straight off the URL they tried to reach.
      const slug = slugFromPath(pathname) || null;
      const loginUrl = loginPathForRole(requiredRole, slug);
      router.replace(`${loginUrl}?next=${encodeURIComponent(pathname)}`);
      return;
    }

    // Superadmins are allowed anywhere — any role check, any portal URL.
    if (role === "superadmin") return;

    if (role !== requiredRole) {
      // Wrong role — send them to their own portal's home so they don't
      // get stuck in a loop.
      router.replace(dashboardPathForRole(role, profile?.orgSlug || null));
      return;
    }

    // Right role — now enforce that the URL matches the user's portal.
    // A medclap1 user on /dashboard/admin (un-slugged) gets bounced to
    // /medclap1/dashboard/admin. A medclap1 user on /medclap2/dashboard/admin
    // gets bounced to /medclap1/dashboard/admin too.
    const urlSlug = slugFromPath(pathname);
    const userOrg = profile?.orgSlug || DEFAULT_SLUG;
    const expectedUrlSlug = userOrg === DEFAULT_SLUG ? null : userOrg;

    if (urlSlug !== expectedUrlSlug) {
      const target = dashboardPathForRole(requiredRole, userOrg);
      router.replace(target);
    }
  }, [loading, user, role, profile, requiredRole, router, pathname]);

  const ready =
    !loading &&
    !!user &&
    (role === requiredRole || role === "superadmin");
  return { ready, user, profile, role };
}

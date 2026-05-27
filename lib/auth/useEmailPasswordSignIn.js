// lib/auth/useEmailPasswordSignIn.js
//
// Sign-in state + side-effects shared by every email/password login page
// (patient /login, doctor /doctor/doctor-login, and any future portal).
//
//   const {
//     email, setEmail,
//     password, setPassword,
//     error, resetSent, submitting, canSubmit,
//     signIn, sendResetEmail,
//   } = useEmailPasswordSignIn({ defaultNext: "/dashboard/doctor" });
//
// Behavior:
//   - Reads ?next= and redirects there once auth state goes truthy.
//   - signIn() runs Firebase signInWithEmailAndPassword with error mapping
//     for the messages we actually want users to see.
//   - sendResetEmail() uses Firebase's built-in reset email; surfaces a
//     friendly status flag (resetSent) and clears it on the next signIn.

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "@/lib/firebase/auth";
import { useAuthUser } from "@/lib/auth/useAuthUser";
import { isValidEmail } from "@/app/weightloss-onboard/utils";

// Role → dashboard path. Superadmin shares the admin dashboard (it just
// receives unfiltered, cross-portal data from the APIs). Portal users
// land on /<slug>/dashboard/<role>; the default Ongo orgSlug ("ongo")
// maps to the un-slugged dashboard at /dashboard/<role> because no
// /ongo/* route exists.
const DEFAULT_SLUG = "ongo";

function dashboardPathForRole(role, orgSlug) {
  const base = orgSlug && orgSlug !== DEFAULT_SLUG ? `/${orgSlug}` : "";
  if (role === "admin" || role === "superadmin") return `${base}/dashboard/admin`;
  if (role === "doctor") return `${base}/dashboard/doctor`;
  return `${base}/dashboard/patient`;
}

export function useEmailPasswordSignIn({
  defaultNext = "/dashboard",
  // Optional fully-qualified URL Firebase should send users back to after
  // they reset their password. Per-portal login pages pass this so the
  // reset email lands the user on their portal's branded login page
  // (e.g. https://example.com/medclap1/login). Falls through to Firebase's
  // default behavior when null.
  resetReturnUrl = null,
} = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const { user, role, profile, loading } = useAuthUser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Redirect once Firebase Auth + Firestore profile have both resolved.
  //
  // Priority:
  //   1. ?next=<path> in the URL (deep-link return target) — always wins.
  //   2. Caller-supplied `defaultNext` IFF it's anything other than the
  //      generic "/dashboard" placeholder (so /doctor/doctor-login keeps
  //      its explicit "/dashboard/doctor" target).
  //   3. Otherwise auto-route by the user's role — this is what makes the
  //      single shared /login page work for every portal.
  useEffect(() => {
    if (loading || !user) return;
    if (nextParam) {
      router.replace(nextParam);
      return;
    }
    if (defaultNext && defaultNext !== "/dashboard") {
      router.replace(defaultNext);
      return;
    }
    // Wait until the profile doc has resolved so we know the user's tenant
    // before picking the dashboard URL. Otherwise we'd send a portal user
    // to /dashboard/<role> on the first render, then redirect them again
    // on the second — which causes a visible flash.
    if (!profile) return;
    router.replace(dashboardPathForRole(role, profile.orgSlug));
  }, [loading, user, role, profile, nextParam, defaultNext, router]);

  const canSubmit =
    !submitting && isValidEmail(email) && password.length >= 1;

  const signIn = async (e) => {
    e?.preventDefault?.();
    if (!canSubmit) return;
    setError("");
    setResetSent(false);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );
      // Auth-state change effect above will redirect to `next`.
    } catch (err) {
      setError(mapSignInError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const sendResetEmail = async () => {
    if (!isValidEmail(email)) {
      setError("Enter your email above first.");
      return;
    }
    setError("");
    try {
      // Firebase requires actionCodeSettings.url to be ABSOLUTE — relative
      // paths get rejected with auth/invalid-continue-uri. Callers can pass
      // either a full URL or a bare path; if it's a bare path we resolve
      // it against the current browser origin so dev (localhost) and prod
      // both work without any env-var configuration.
      let actionCodeSettings;
      if (resetReturnUrl) {
        const absolute = /^https?:\/\//i.test(resetReturnUrl)
          ? resetReturnUrl
          : typeof window !== "undefined"
            ? `${window.location.origin}${resetReturnUrl}`
            : null;
        if (absolute) {
          actionCodeSettings = { url: absolute, handleCodeInApp: false };
        }
      }
      await sendPasswordResetEmail(
        auth,
        email.trim().toLowerCase(),
        actionCodeSettings,
      );
      setResetSent(true);
    } catch (err) {
      setError(err?.message || "Could not send the reset email.");
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    error,
    resetSent,
    submitting,
    canSubmit,
    signIn,
    sendResetEmail,
  };
}

function mapSignInError(err) {
  const code = err?.code || "";
  if (
    code === "auth/invalid-credential" ||
    code === "auth/user-not-found" ||
    code === "auth/wrong-password" ||
    code === "auth/invalid-login-credentials"
  ) {
    return "Wrong email or password.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Wait a minute and try again.";
  }
  return err?.message || "Could not sign in. Please try again.";
}

// components/auth/PatientLoginContent.jsx
//
// Reusable patient sign-in panel shared by:
//   - /login                       (default Ongo entry)
//   - /[organization]/login        (per-portal entry)
//
// All copy/branding comes from props so the same component renders for
// every tenant. The form logic is identical across tenants — only the
// post-auth redirect and the "Start your journey" deep-link change per
// portal, and both flow in via `defaultNext` + `panel.footnote.linkHref`.

"use client";

import Link from "next/link";
import AuthShell, { authStyles } from "@/components/auth/AuthShell";
import PasswordField from "@/components/PasswordField";
import { useEmailPasswordSignIn } from "@/lib/auth/useEmailPasswordSignIn";

export default function PatientLoginContent({
  brand,
  panel,
  card,
  defaultNext = "/dashboard",
  startJourneyHref = "/weightloss-onboard",
  resetReturnUrl = null,
}) {
  const {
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
  } = useEmailPasswordSignIn({ defaultNext, resetReturnUrl });

  return (
    <AuthShell variant="patient" brand={brand} panel={panel} card={card}>
      <form onSubmit={signIn} className={authStyles.form} noValidate>
        <label className={authStyles.field}>
          <span className={authStyles.fieldLabel}>Email</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authStyles.input}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className={authStyles.field}>
          <span className={authStyles.fieldLabelRow}>
            <span className={authStyles.fieldLabel}>Password</span>
            <button
              type="button"
              onClick={sendResetEmail}
              className={authStyles.forgotBtn}
            >
              Forgot?
            </button>
          </span>
          <PasswordField
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authStyles.input}
            required
          />
        </label>

        {error && (
          <div className={authStyles.error} role="alert">
            {error}
          </div>
        )}
        {resetSent && (
          <div className={authStyles.info} role="status">
            Reset email sent. Check your inbox, then return here to sign in.
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className={authStyles.submit}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>

        <p className={authStyles.smallMeta}>
          Don&apos;t have an account?{" "}
          <Link href={startJourneyHref} className={authStyles.metaLink}>
            Start your journey →
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

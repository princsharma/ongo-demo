// components/auth/AdminLoginContent.jsx
//
// Reusable admin sign-in panel. Used by:
//   - /admin/admin-login                       (default Ongo entry)
//   - /[organization]/admin/admin-login        (per-portal entry)

"use client";

import AuthShell, { authStyles } from "@/components/auth/AuthShell";
import PasswordField from "@/components/PasswordField";
import { useEmailPasswordSignIn } from "@/lib/auth/useEmailPasswordSignIn";

export default function AdminLoginContent({
  brand,
  panel,
  card,
  defaultNext = "/dashboard/admin",
  resetReturnUrl = null,
  emailPlaceholder = "admin@example.com",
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
    <AuthShell variant="clinician" brand={brand} panel={panel} card={card}>
      <form onSubmit={signIn} className={authStyles.form} noValidate>
        <label className={authStyles.field}>
          <span className={authStyles.fieldLabel}>Admin email</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authStyles.input}
            placeholder={emailPlaceholder}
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
      </form>
    </AuthShell>
  );
}

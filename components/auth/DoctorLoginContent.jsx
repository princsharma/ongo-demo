// components/auth/DoctorLoginContent.jsx
//
// Reusable doctor sign-in panel — see PatientLoginContent for the
// rationale. Used by:
//   - /doctor/doctor-login                       (default Ongo entry)
//   - /[organization]/doctor/doctor-login        (per-portal entry)

"use client";

import AuthShell, { authStyles } from "@/components/auth/AuthShell";
import PasswordField from "@/components/PasswordField";
import { useEmailPasswordSignIn } from "@/lib/auth/useEmailPasswordSignIn";

export default function DoctorLoginContent({
  brand,
  panel,
  card,
  defaultNext = "/dashboard/doctor",
  resetReturnUrl = null,
  emailPlaceholder = "vanessa@your-clinic.com",
  emailLabel = "Work email",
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
          <span className={authStyles.fieldLabel}>{emailLabel}</span>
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

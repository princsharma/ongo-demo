// app/doctor/doctor-onboard/DoctorOnboardForm.jsx
//
// Shared body of the doctor registration page. Rendered from both:
//   - /doctor/doctor-onboard               (default Ongo entry)
//   - /[organization]/doctor/doctor-onboard (per-portal entry)
//
// All brand / copy / orgSlug come in as props so the form's state, sections,
// validation, and submit pipeline stay identical across tenants — only the
// surrounding chrome changes.

"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AvailabilitySection from "./_components/AvailabilitySection";
import BankingSection from "./_components/BankingSection";
import BioSection from "./_components/BioSection";
import CredentialsSection from "./_components/CredentialsSection";
import HeadshotSection from "./_components/HeadshotSection";
import IdentitySection from "./_components/IdentitySection";
import LicensesSection from "./_components/LicensesSection";
import PrescriptionTemplateSection from "./_components/PrescriptionTemplateSection";
import SignatureSection from "./_components/SignatureSection";
import { useDoctorOnboardForm } from "./_lib/useDoctorOnboardForm";
import styles from "./doctor-onboard.module.css";

const DEFAULT_BRANDING = {
  brandMark: "O",
  brandEm: "Ongo",
  brandSuffix: " for Clinicians",
  brandHref: "/",
  signInHref: "/doctor/doctor-login",
};

const DEFAULT_COPY = {
  kicker: "Doctor registration",
  title: "Join the Ongo care network.",
  subtitle:
    "Set up your clinician profile, licensure, availability, and payout details. Patients can book you the moment you finish.",
  consent:
    "I confirm the licenses, signature, and banking details above are accurate, and I agree to Ongo's clinician terms.",
};

export default function DoctorOnboardForm({
  orgSlug = null,
  branding = null,
  copy = null,
  redirectAfterSuccess = "/dashboard/doctor",
}) {
  const router = useRouter();
  const sigRef = useRef(null);
  const form = useDoctorOnboardForm({ orgSlug });

  const b = { ...DEFAULT_BRANDING, ...(branding || {}) };
  const c = { ...DEFAULT_COPY, ...(copy || {}) };

  const onSubmit = async (e) => {
    e.preventDefault();
    const signatureDataUrl = sigRef.current?.getDataUrl() || "";
    const ok = await form.submit({ signatureDataUrl });
    if (ok) router.replace(redirectAfterSuccess);
  };

  return (
    <main className={styles.page}>
      <div className={styles.hero} aria-hidden>
        <div className={styles.heroOrb} />
      </div>

      <div className={styles.shell}>
        <header className={styles.header}>
          <Link href={b.brandHref} className={styles.brand}>
            <span className={styles.brandMark}>{b.brandMark}</span>
            <span>
              <em className={styles.brandEm}>{b.brandEm}</em>{b.brandSuffix}
            </span>
          </Link>
          <Link href={b.signInHref} className={styles.haveAcct}>
            Already have an account? <strong>Sign in</strong>
          </Link>
        </header>

        <div className={styles.titleBlock}>
          <span className={styles.kicker}>{c.kicker}</span>
          <h1 className={styles.title}>{c.title}</h1>
          <p className={styles.subtitle}>{c.subtitle}</p>
        </div>

        <form className={styles.card} onSubmit={onSubmit} noValidate>
          <IdentitySection values={form.values} update={form.update} />

          <CredentialsSection
            values={form.values}
            update={form.update}
            pwHint={form.pwHint}
          />

          <HeadshotSection
            values={form.values}
            photoFile={form.photoFile}
            photoPreviewUrl={form.photoPreviewUrl}
            fileInputRef={form.fileInputRef}
            onPickPhoto={form.onPickPhoto}
            clearPhoto={form.clearPhoto}
          />

          <BioSection values={form.values} update={form.update} />

          <LicensesSection
            values={form.values}
            updateLicense={form.updateLicense}
            addLicense={form.addLicense}
            removeLicense={form.removeLicense}
          />

          <AvailabilitySection
            values={form.values}
            update={form.update}
            updateDay={form.updateDay}
            availabilityValid={form.availabilityValid}
          />

          <PrescriptionTemplateSection
            values={form.values}
            update={form.update}
          />

          <SignatureSection
            sigRef={sigRef}
            signatureFilled={form.signatureFilled}
            setSignatureFilled={form.setSignatureFilled}
          />

          <BankingSection
            values={form.values}
            updateBanking={form.updateBanking}
            routingValid={form.routingValid}
            accountValid={form.accountValid}
          />

          <label className={styles.consent}>
            <input
              type="checkbox"
              checked={form.values.consent}
              onChange={(e) => form.update("consent", e.target.checked)}
            />
            <span>{c.consent}</span>
          </label>

          {form.error && <div className={styles.error}>{form.error}</div>}

          <button
            type="submit"
            className={styles.submit}
            disabled={!form.canSubmit}
          >
            {form.submitting
              ? form.submitStatus || "Creating your profile…"
              : "Create my doctor account"}
          </button>
        </form>
      </div>
    </main>
  );
}

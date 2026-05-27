"use client";

import { Multi } from "../components";
import { ETHNICITIES } from "../data";
import {
  isAtLeastAge,
  isValidEmail,
  isValidName,
  isValidPhone,
  passwordValidationMessage,
} from "../utils";
import PasswordField from "@/components/PasswordField";
import { useOnboard, useScreenContent } from "./OnboardContext";
import { MIN_AGE_YEARS } from "./constants";

const s19Defaults = {
  question: "What is your ethnicity?",
  subtitle: "We ask this to better tailor treatment options to you.",
  options: ETHNICITIES,
  ctaLabel: "Continue",
};

export function S19() {
  const { form, toggleValue, goTo } = useOnboard();
  const c = useScreenContent("s19", s19Defaults);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <div className="qs">
        {c.subtitle}
      </div>
      <Multi
        options={c.options}
        values={form.s19}
        onToggle={(value) => toggleValue("s19", value)}
      />
      <button
        type="button"
        className="cta"
        disabled={form.s19.length === 0}
        // Profile (s21) is captured earlier in the flow now (right after the
        // email/password screen), so after ethnicity we jump straight to s22
        // (address).
        onClick={() => goTo("s22")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}

const s20Defaults = {
  question: "Find the right treatment for you",
  subtitle:
    "Enter your email and create a password. You'll use these to sign in to your dashboard later.",
  emailPlaceholder: "Email",
  passwordPlaceholder: "Password",
  emailInvalid: "Please enter a valid email address.",
  consentHipaaText: "I agree to the",
  consentHipaaLink: "HIPAA Authorization",
  consentTelehealthPrefix: "I agree to the",
  consentTelehealthLink: "Telehealth Consent",
  consentTermsLink: "Terms of Use",
  consentPrivacyLink: "Privacy Policy",
  consentJoiner: ", ",
  consentLastJoiner: " and ",
  ctaLabel: "Continue",
  ctaSaving: "Saving...",
  orLabel: "OR",
  googleLabel: "Continue with Google",
  goToSignIn: "Go to sign in →",
};

export function S20Email() {
  const {
    form,
    updateField,
    goTo,
    emailScreenIsValid,
    submitMauticOnEmailCapture,
    captureError,
    captureErrorKind,
    isCapturing,
  } = useOnboard();
  const c = useScreenContent("s20", s20Defaults);

  const passwordHint = passwordValidationMessage(form.password);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <div className="qs">
        {c.subtitle}
      </div>
      <input
        className="inp"
        type="email"
        placeholder={c.emailPlaceholder}
        autoComplete="email"
        value={form.email}
        onChange={(event) => updateField("email", event.target.value)}
      />
      {form.email.length > 0 && !isValidEmail(form.email) && (
        <div className="field-err">
          {c.emailInvalid}
        </div>
      )}
      <PasswordField
        className="inp"
        placeholder={c.passwordPlaceholder}
        autoComplete="new-password"
        value={form.password}
        onChange={(event) => updateField("password", event.target.value)}
      />
      {passwordHint && (
        <div className="field-err">{passwordHint}</div>
      )}
      <div className="opts" style={{ gap: 7 }}>
        <label
          className={`opt consent ${form.consentH ? "sel" : ""}`}
          onClick={() => updateField("consentH", !form.consentH)}
        >
          <span className="chk">✓</span>
          <span className="consent-text">
            {c.consentHipaaText} <a href="#">{c.consentHipaaLink}</a>
          </span>
        </label>
        <label
          className={`opt consent ${form.consentT ? "sel" : ""}`}
          onClick={() => updateField("consentT", !form.consentT)}
        >
          <span className="chk">✓</span>
          <span className="consent-text">
            {c.consentTelehealthPrefix} <a href="#">{c.consentTelehealthLink}</a>{c.consentJoiner}
            <a href="#">{c.consentTermsLink}</a>{c.consentLastJoiner}
            <a href="#">{c.consentPrivacyLink}</a>
          </span>
        </label>
      </div>
      {captureError && (
        <div className="field-err" role="alert">
          {captureError}
          {captureErrorKind === "EMAIL_ALREADY_REGISTERED" && (
            <>
              {" "}
              <a
                href="/login"
                style={{
                  color: "inherit",
                  textDecoration: "underline",
                  fontWeight: 600,
                }}
              >
                {c.goToSignIn}
              </a>
            </>
          )}
        </div>
      )}
      <button
        type="button"
        className="cta"
        disabled={!emailScreenIsValid || isCapturing}
        onClick={async () => {
          const ok = await submitMauticOnEmailCapture();
          // Profile (s21) now comes immediately after the email/password
          // screen so we capture the user's name/DOB/phone while they're
          // already in the form-fill mindset.
          if (ok) goTo("s21");
        }}
      >
        {isCapturing ? c.ctaSaving : c.ctaLabel}
      </button>
      <div className="or-row">
        <div className="line" />
        <span className="or">{c.orLabel}</span>
        <div className="line" />
      </div>
      <button type="button" className="cta2 google-btn">
        <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden>
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        {c.googleLabel}
      </button>
    </div>
  );
}

const s21Defaults = {
  question: "Complete your profile",
  subtitle:
    "Your healthcare team will need this for treatment and prescriptions.",
  firstNamePlaceholder: "First name",
  lastNamePlaceholder: "Last name",
  firstNameInvalid: "First name must be at least 2 characters.",
  lastNameInvalid: "Last name must be at least 2 characters.",
  zipPlaceholder: "ZIP code",
  phonePlaceholder: "Phone number",
  phoneInvalid: "Please enter a valid phone number (10–12 digits).",
  addressPlaceholder: "Street address",
  ctaLabel: "Continue",
};

export function S21() {
  const { form, updateField, goTo, maxDobDate, profileScreenIsValid } = useOnboard();
  const c = useScreenContent("s21", s21Defaults);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <div className="qs">
        {c.subtitle}
      </div>
      <div className="r2">
        <input
          className="inp"
          style={{ margin: 0 }}
          type="text"
          placeholder={c.firstNamePlaceholder}
          value={form.firstName}
          onChange={(event) => updateField("firstName", event.target.value)}
        />
        <input
          className="inp"
          style={{ margin: 0 }}
          type="text"
          placeholder={c.lastNamePlaceholder}
          value={form.lastName}
          onChange={(event) => updateField("lastName", event.target.value)}
        />
      </div>
      {form.firstName.length > 0 && !isValidName(form.firstName) && (
        <div className="field-err">
          {c.firstNameInvalid}
        </div>
      )}
      {form.lastName.length > 0 && !isValidName(form.lastName) && (
        <div className="field-err">
          {c.lastNameInvalid}
        </div>
      )}
      <div className="r2" style={{ marginTop: 8 }}>
        <input
          className="inp"
          style={{ margin: 0 }}
          type="date"
          max={maxDobDate}
          value={form.dob}
          onChange={(event) => updateField("dob", event.target.value)}
        />
        <input
          className="inp"
          style={{ margin: 0 }}
          type="text"
          inputMode="numeric"
          placeholder={c.zipPlaceholder}
          maxLength={5}
          value={form.zip}
          onChange={(event) => updateField("zip", event.target.value)}
        />
      </div>
      {form.dob.length > 0 && !isAtLeastAge(form.dob, MIN_AGE_YEARS) && (
        <div className="field-err">
          You must be at least {MIN_AGE_YEARS} year
          {MIN_AGE_YEARS === 1 ? "" : "s"} old.
        </div>
      )}
      <input
        className="inp"
        type="tel"
        inputMode="numeric"
        placeholder={c.phonePlaceholder}
        maxLength={12}
        value={form.phone}
        onChange={(event) => {
          const digits = event.target.value
            .replace(/\D/g, "")
            .slice(0, 12);
          updateField("phone", digits);
        }}
      />
      {form.phone.length > 0 && !isValidPhone(form.phone) && (
        <div className="field-err">
          {c.phoneInvalid}
        </div>
      )}
      <input
        className="inp"
        type="text"
        placeholder={c.addressPlaceholder}
        value={form.address}
        onChange={(event) => updateField("address", event.target.value)}
      />
      <button
        type="button"
        className="cta"
        disabled={!profileScreenIsValid}
        // Profile screen now sits between email (s20) and the BMI screen
        // (s3) — so after the user completes their contact info we hand off
        // to the BMI flow that the rest of the form is built around.
        onClick={() => goTo("s3")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}

const s22Defaults = {
  medsQuestion: "Are you currently taking any medications or supplements?",
  medsSubtitle: "Include all prescriptions, OTC medications, and supplements.",
  medsPlaceholder:
    "e.g. Metformin 500mg, Fish Oil, Aspirin 81mg — or type None",
  allergiesQuestion: "Do you have any allergies?",
  allergiesPlaceholder: "e.g. Penicillin — or type None",
  pharmacyQuestion: "Which pharmacy would you like to use?",
  pharmacyPlaceholder: "e.g. CVS, 123 Main St (optional)",
  ctaLabel: "Continue",
};

export function S22() {
  const { form, updateField, goTo } = useOnboard();
  const c = useScreenContent("s22", s22Defaults);

  return (
    <div className="sc">
      <div className="q">
        {c.medsQuestion}
      </div>
      <div className="qs">
        {c.medsSubtitle}
      </div>
      <textarea
        className="inp"
        placeholder={c.medsPlaceholder}
        value={form.meds}
        onChange={(event) => updateField("meds", event.target.value)}
      />
      <div className="q" style={{ fontSize: 16, marginBottom: 6 }}>
        {c.allergiesQuestion}
      </div>
      <input
        className="inp"
        type="text"
        placeholder={c.allergiesPlaceholder}
        value={form.allergies}
        onChange={(event) => updateField("allergies", event.target.value)}
      />
      <div className="q" style={{ fontSize: 16, marginBottom: 6 }}>
        {c.pharmacyQuestion}
      </div>
      <input
        className="inp"
        type="text"
        placeholder={c.pharmacyPlaceholder}
        value={form.pharmacy}
        onChange={(event) => updateField("pharmacy", event.target.value)}
      />
      <button
        type="button"
        className="cta"
        onClick={() => goTo("s22b")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}

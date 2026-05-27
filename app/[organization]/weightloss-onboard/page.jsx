import { notFound } from "next/navigation";
import WeightlossOnboardForm from "@/app/weightloss-onboard/WeightlossOnboardForm";
import { getOrganizationData, listOrganizationSlugs } from "@/lib/getOrganizationData";

export function generateStaticParams() {
  return listOrganizationSlugs().map((organization) => ({ organization }));
}

export async function generateMetadata({ params }) {
  const org = await getOrganizationData(params.organization);
  if (!org) return { title: "Not found" };
  const seo = org.seo || {};
  return {
    title: `Weight Loss Onboarding · ${org.name}`,
    description: seo.description,
    alternates: { canonical: `/${org.slug}/weightloss-onboard` },
    robots: { index: false, follow: true },
    openGraph: {
      title: `Weight Loss Onboarding · ${org.name}`,
      description: seo.description,
      type: "website",
    },
  };
}

export default async function OrganizationOnboardingPage({ params }) {
  const org = await getOrganizationData(params.organization);
  if (!org) notFound();

  // The org's full branding (logo, contact info) is reused inside the form's
  // top bar. Onboarding-specific content (per-screen overrides) lives at
  // `org.onboarding`; absent keys fall back to each screen's defaults.
  return (
    <WeightlossOnboardForm
      content={org.onboarding || null}
      branding={onboardingBranding(org)}
      basePath={`/${org.slug}`}
      // The slug travels with every save-progress request so the backend
      // can stamp users/{uid}.orgSlug on first write (and ignore it on
      // updates — orgSlug is immutable after creation).
      orgSlug={org.slug}
    />
  );
}

// Maps the org's site-wide branding bundle to the smaller subset the form
// header expects (so we don't have to plumb the whole branding tree).
function onboardingBranding(org) {
  const b = org.branding || {};
  return {
    logoEm: b.logoEm ?? b.shortName ?? b.logoText ?? "Brand",
    logoSuffix: b.logoSuffix ?? "Weight Loss",
    contactPhone: b.phone ?? "1 (888) 555-0123",
    contactPhoneHref: b.phoneHref ?? "tel:+18885550123",
    copyrightName: b.copyrightName ?? b.logoText ?? "Brand",
  };
}

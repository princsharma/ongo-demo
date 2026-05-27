// app/[organization]/dashboard/patient/layout.jsx
//
// Per-portal patient dashboard shell.

import { notFound } from "next/navigation";
import { getOrganizationData } from "@/lib/getOrganizationData";
import PatientPortalShell from "./_PatientPortalShell";

export default async function OrgPatientLayout({ children, params }) {
  const org = await getOrganizationData(params.organization);
  if (!org) notFound();

  const brandName = org.branding?.logoText || org.name;
  const [emPart, ...rest] = brandName.split(" ");
  const suffix = rest.length ? ` ${rest.join(" ")} Care` : " Care";

  return (
    <PatientPortalShell
      slug={org.slug}
      branding={{
        mark: (emPart?.[0] || "P").toUpperCase(),
        em: emPart,
        suffix,
      }}
    >
      {children}
    </PatientPortalShell>
  );
}

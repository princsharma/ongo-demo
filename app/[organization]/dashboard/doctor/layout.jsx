// app/[organization]/dashboard/doctor/layout.jsx
//
// Per-portal doctor dashboard shell.

import { notFound } from "next/navigation";
import { getOrganizationData } from "@/lib/getOrganizationData";
import DoctorPortalShell from "./_DoctorPortalShell";

export default async function OrgDoctorLayout({ children, params }) {
  const org = await getOrganizationData(params.organization);
  if (!org) notFound();

  const brandName = org.branding?.logoText || org.name;
  const [emPart, ...rest] = brandName.split(" ");
  const suffix = rest.length ? ` ${rest.join(" ")} Clinic` : " Clinic";

  return (
    <DoctorPortalShell
      slug={org.slug}
      branding={{
        mark: (emPart?.[0] || "C").toUpperCase(),
        em: emPart,
        suffix,
      }}
    >
      {children}
    </DoctorPortalShell>
  );
}

import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";
import { getClinicAndSeo } from "@/lib/sanity/content";

// TODO: client to approve (basic placeholder terms, not legal advice)
export const metadata: Metadata = {
  title: "Terms", // the layout adds " | <clinic name>"
  description: "Terms of use for this website.",
  alternates: { canonical: "/terms" },
};

export default async function Page() {
  const { clinic } = await getClinicAndSeo();
  const name = clinic?.name ?? "the clinic";
  const phone = clinic?.contact.phone;

  return (
    <LegalPage
      title="Terms"
      updated="December 2026"
      clinicName={name}
      intro={`These terms apply when you use the ${name} website.`}
      sections={[
        {
          heading: "Information on this website",
          text: "The information here is for general awareness only. It is not medical advice and doesn't replace a consultation with a dentist. Every patient is different, so treatment advice is given only after an examination.",
        },
        {
          heading: "Appointments",
          text: "A booking request sent from this website is confirmed only after the clinic replies. Times may change if the dentist is attending to an emergency; we'll let you know as early as we can.",
        },
        {
          heading: "Prices",
          text: "Treatment costs depend on your examination. You'll get a clear price before any treatment starts.",
        },
        {
          heading: "Photos and results",
          text: "Before-and-after photos are shared with the patient's permission. Results vary from person to person.",
        },
      ]}
      contactLine={phone ? `Questions about these terms? Call ${name} on ${phone}.` : undefined}
    />
  );
}

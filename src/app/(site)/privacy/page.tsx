import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";
import { getClinicAndSeo } from "@/lib/sanity/content";

// TODO: client to approve (basic placeholder policy, not legal advice)
export const metadata: Metadata = {
  title: "Privacy policy", // the layout adds " | <clinic name>"
  description: "How the clinic uses the details you share when you book an appointment.",
  alternates: { canonical: "/privacy" },
};

export default async function Page() {
  const { clinic } = await getClinicAndSeo();
  const name = clinic?.name ?? "the clinic";
  const phone = clinic?.contact.phone;
  const email = clinic?.contact.email;

  return (
    <LegalPage
      title="Privacy policy"
      updated="December 2026"
      clinicName={name}
      intro={`${name} respects your privacy. This page explains what we do with the details you share on this website.`}
      sections={[
        {
          heading: "What we collect",
          text: "When you book a visit, you give us your name, mobile number, the treatment you're interested in, your preferred date and time, and any note you add. We don't ask for anything else.",
        },
        {
          heading: "How we use it",
          text: "We only use these details to confirm and manage your appointment and to contact you about it on WhatsApp or by phone. We never sell your details or use them for advertising.",
        },
        {
          heading: "WhatsApp",
          text: "Booking opens WhatsApp with a pre-filled message, and you choose whether to send it. Messages you send are handled by WhatsApp under its own privacy policy.",
        },
        {
          heading: "Your choices",
          text: "You can ask us at any time to see, correct or delete the details you've shared with us.",
        },
      ]}
      contactLine={
        phone || email
          ? `Questions? Contact ${name}${phone ? ` on ${phone}` : ""}${email ? `${phone ? " or" : ""} at ${email}` : ""}.`
          : undefined
      }
    />
  );
}

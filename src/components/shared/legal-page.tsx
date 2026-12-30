import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Section = { heading: string; text: string };

/** Simple text page (privacy policy, terms) in the site's style. */
export function LegalPage({
  title,
  intro,
  sections,
  clinicName,
  contactLine,
  updated,
}: {
  title: string;
  intro: string;
  sections: Section[];
  clinicName: string;
  contactLine?: string;
  updated: string;
}) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-24 md:py-32">
      <Link href="/" className="focus-ring inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-blue">
        <ArrowLeft aria-hidden className="size-4" />
        Back to {clinicName}
      </Link>
      <h1 className="mt-8 font-heading text-[40px] leading-tight font-medium tracking-[-0.03em] text-midnight">{title}</h1>
      <p className="mt-3 text-sm text-body">Last updated: {updated}</p>
      <p className="mt-6 text-base leading-relaxed text-body">{intro}</p>
      {sections.map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="font-heading text-xl font-medium text-midnight">{s.heading}</h2>
          <p className="mt-2 text-base leading-relaxed text-body">{s.text}</p>
        </section>
      ))}
      {contactLine && <p className="mt-10 text-base leading-relaxed text-body">{contactLine}</p>}
    </main>
  );
}

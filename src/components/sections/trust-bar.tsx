import { Award, CalendarHeart, ShieldCheck, Smile, Star, Stethoscope, Users } from "lucide-react";
import { CountUp, FadeUp } from "@/components/motion";
import { ToothIcon } from "@/components/shared/tooth-icon";
import type { SiteContent } from "@/lib/sanity/content";
import { cn } from "@/lib/utils";

/** Icon names offered in the Studio (Stats → Icon) */
const icons = {
  calendar: CalendarHeart,
  smile: Smile,
  star: Star,
  stethoscope: Stethoscope,
  tooth: ToothIcon,
  shield: ShieldCheck,
  award: Award,
  users: Users,
};

export function TrustBar({ site }: { site: SiteContent }) {
  const { stats, statsHeading, marquee } = site;
  if (!stats) return null;
  return (
    <section id="stats" aria-labelledby="stats-heading" className="pt-14 pb-6 md:pb-8">
      <h2 id="stats-heading" className="sr-only">
        {statsHeading}
      </h2>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeUp>
          <ul className="grid grid-cols-2 rounded-[24px] border border-softblue/50 bg-white shadow-[0_24px_60px_-36px_rgb(10_27_61/0.2)] lg:grid-cols-4">
            {stats.map((stat, i) => {
              const Icon = icons[stat.icon as keyof typeof icons] ?? Star;
              const last = i === stats.length - 1;
              return (
                <li
                  key={stat.label}
                  className={cn(
                    "flex flex-col items-center px-3 py-7 text-center sm:px-6 md:py-9",
                    // dividers: 2 x 2 grid on small screens, one row on large screens
                    i % 2 === 0 && "border-r border-softblue/50",
                    i < stats.length - 2 && "border-b border-softblue/50 lg:border-b-0",
                    i % 2 === 1 && !last && "lg:border-r",
                  )}
                >
                  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-softblue/50 text-blue">
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-4 flex items-center font-heading text-[36px] leading-none font-semibold tracking-[-0.03em] text-midnight md:text-5xl">
                    <CountUp value={stat.value} decimals={stat.decimals} />
                    {stat.suffix}
                    {stat.star && (
                      <Star aria-hidden className="ml-1.5 size-6 fill-lime text-[#a9c93b] md:size-7" strokeWidth={1.5} />
                    )}
                  </p>
                  <p className="mt-2 text-sm text-body md:text-[15px]">{stat.label}</p>
                </li>
              );
            })}
          </ul>
        </FadeUp>
      </div>

      {/* Slow treatment-name marquee (pauses on hover, off for reduced motion) */}
      <div className="group mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)] md:mt-12">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
              {marquee.map((name) => (
                <li
                  key={name}
                  className="flex items-center font-accent text-[22px] whitespace-nowrap text-midnight/70 italic md:text-[28px]"
                >
                  {name}
                  <span aria-hidden className="mx-6 size-2 rounded-full bg-lime md:mx-8" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

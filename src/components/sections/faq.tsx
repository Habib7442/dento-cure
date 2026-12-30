"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";
import { Phone, Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FadeUp, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { useSite } from "@/components/providers/site-content";
import { initials } from "@/lib/initials";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function FAQ() {
  const { faq } = useSite();
  if (!faq) return null;

  return (
    <section id="faq" aria-labelledby="faq-heading" className="pt-14 pb-16 md:pt-[108px] md:pb-[120px]">
      {/* Desktop (lg+): sticky intro + contact card on the left (~38%), questions on the right (~62%), 64px gap */}
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:gap-12 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] lg:gap-16">
        {/* ---------- Left ---------- */}
        <div className="lg:sticky lg:top-[120px] lg:self-start">
          <FadeUp y={16}>
            <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
              <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
              {faq.eyebrow}
            </p>
          </FadeUp>
          <TextReveal
            as="h2"
            id="faq-heading"
            text={faq.title}
            delay={0.05}
            className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
            accentClassName="text-[1.04em] text-blue"
          />
          <FadeUp delay={0.2} y={16}>
            <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-body md:text-[17px]">{faq.text}</p>
          </FadeUp>

          {/* Contact card here on desktop only */}
          <FadeUp delay={0.3} y={16} className="mt-8 hidden lg:block">
            <ContactCard />
          </FadeUp>
        </div>

        {/* ---------- Questions ---------- */}
        <div>
          <Stagger gap={0.06}>
            <Accordion type="single" collapsible defaultValue="item-0" className="gap-3">
              {faq.items.map((item, i) => (
                <StaggerItem key={item.question}>
                  <AccordionItem
                    value={`item-${i}`}
                    className="rounded-[20px] border border-softblue/50 bg-white transition-[border-color,box-shadow] duration-300 data-[state=open]:border-softblue data-[state=open]:shadow-[0_12px_32px_-20px_rgb(10_27_61/0.25)]"
                  >
                    <AccordionPrimitive.Header className="flex">
                      <AccordionPrimitive.Trigger className="focus-ring group/q flex flex-1 items-center justify-between gap-4 rounded-[20px] px-[18px] py-4 text-left md:px-6 md:py-5">
                        <span className="font-heading text-[17px] leading-snug font-medium text-midnight md:text-[19px]">
                          {item.question}
                        </span>
                        <span
                          aria-hidden
                          className="grid size-9 shrink-0 place-items-center rounded-full bg-softblue/50 text-midnight transition-colors duration-300 group-data-[state=open]/q:bg-lime"
                        >
                          <Plus className="size-4 transition-transform duration-300 ease-out group-data-[state=open]/q:rotate-45" />
                        </span>
                      </AccordionPrimitive.Trigger>
                    </AccordionPrimitive.Header>
                    <AccordionContent className="px-[18px] pb-5 md:px-6 md:pb-6">
                      <p className="pr-2 text-base leading-[1.7] text-body md:pr-12">{item.answer}</p>
                    </AccordionContent>
                  </AccordionItem>
                </StaggerItem>
              ))}
            </Accordion>
          </Stagger>

          {/* Contact card below the questions on mobile and tablet */}
          <FadeUp delay={0.1} y={16} className="mt-8 lg:hidden">
            <ContactCard />
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

function ContactCard() {
  const { faq, doctor, contact, name } = useSite();
  if (!faq) return null;

  return (
    <div className="rounded-[24px] bg-midnight p-6 text-white">
      <div className="flex items-center gap-3">
        <SiteImage
          image={doctor?.avatar}
          alt={doctor?.name ?? ""}
          sizes="44px"
          className="size-11 shrink-0 rounded-full"
          imageClassName="object-top"
          fallback={<span className="text-xs font-semibold text-midnight">{initials(doctor?.name ?? name)}</span>}
        />
        <div>
          <p className="font-heading text-lg leading-tight font-medium">{faq.contact.title}</p>
          <p className="mt-1 text-sm text-white/60">{faq.contact.text}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 md:flex-row">
        <Button
          asChild
          variant="lime"
          className="focus-ring h-[52px] gap-2.5 px-5 text-base font-semibold hover:bg-lime md:h-12 md:flex-1"
        >
          <a href={whatsappUrl(contact.whatsappNumber, faq.contact.whatsappMessage)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-[18px]" />
            {faq.contact.whatsappLabel}
          </a>
        </Button>
        <Button
          asChild
          variant="outline"
          className={cn(
            "focus-ring h-[52px] gap-2.5 border-white/50 bg-white/10 px-5 text-base font-semibold text-white backdrop-blur-md",
            "hover:bg-white hover:text-midnight md:h-12 md:flex-1",
          )}
        >
          <a href={contact.phoneLink} aria-label={`${faq.contact.callLabel} ${name}`}>
            <Phone aria-hidden className="size-[18px]" />
            {faq.contact.callLabel}
          </a>
        </Button>
      </div>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, CalendarDays, Check, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FadeUp, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { useSite } from "@/components/providers/site-content";
import { useMediaQuery } from "@/hooks/use-media-query";
import { selectServiceForBooking } from "@/lib/booking-service";
import type { SiteContent } from "@/lib/sanity/content";
import { whatsappUrl } from "@/lib/whatsapp";

type Services = NonNullable<SiteContent["services"]>;
type Service = Services["items"][number];

export function Services() {
  const { services, contact } = useSite();
  const [open, setOpen] = useState(false);
  // Kept after closing so the popup content doesn't vanish during its close animation
  const [current, setCurrent] = useState<Service | null>(null);
  const bookAfterClose = useRef(false);
  const openedFrom = useRef<HTMLElement | null>(null);
  const lenis = useLenis();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  function openService(service: Service, trigger: HTMLElement) {
    openedFrom.current = trigger;
    setCurrent(service);
    setOpen(true);
  }

  function book() {
    if (current) selectServiceForBooking(current.id); // the booking form reads this (?service=<id>)
    bookAfterClose.current = true;
    setOpen(false);
  }

  // Runs once the popup has fully closed (page scroll is locked while it's open)
  function handleCloseAutoFocus(event: Event) {
    event.preventDefault();
    if (bookAfterClose.current) {
      bookAfterClose.current = false;
      lenis?.scrollTo("#booking");
      return;
    }
    // Return keyboard focus to the card that opened the popup
    openedFrom.current?.focus({ preventScroll: true });
  }

  if (!services) return null;

  return (
    <section id="services" aria-labelledby="services-heading" className="px-2 pb-2 md:px-3 md:pb-3">
      <div className="relative isolate overflow-hidden rounded-[24px] bg-midnight px-5 py-16 md:rounded-[32px] md:px-10 md:py-24 lg:px-16 lg:py-[120px]">
        {/* Soft blue glow, top right */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 -right-40 -z-10 size-[620px] rounded-full bg-blue opacity-15 blur-[120px]"
        />

        <div className="mx-auto max-w-6xl">
          {/* ---------- Header ---------- */}
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
            <div>
              <FadeUp y={16}>
                <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-softblue uppercase">
                  <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
                  {services.eyebrow}
                </p>
              </FadeUp>
              <TextReveal
                as="h2"
                id="services-heading"
                text={services.title}
                delay={0.05}
                className="mt-4 text-[36px] leading-[1.05] font-medium tracking-[-0.03em] text-white md:text-[44px] lg:text-[52px]"
                accentClassName="text-[1.04em] text-lime"
              />
            </div>

            <FadeUp delay={0.2} y={16} className="lg:pb-1.5">
              <p className="max-w-[30rem] text-base leading-relaxed text-white/70 md:text-[17px]">{services.text}</p>
              <a
                href={whatsappUrl(contact.whatsappNumber, services.whatsappCta.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-5 inline-flex items-center gap-2 rounded-full text-[15px] font-medium text-lime underline-offset-4 hover:underline"
              >
                <WhatsAppIcon className="size-[18px]" />
                {services.whatsappCta.label}
              </a>
            </FadeUp>
          </div>

          {/* ---------- Cards ---------- */}
          <Stagger as="ul" gap={0.08} className="mt-12 grid gap-3 md:mt-16 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {services.items.map((service) => (
              <StaggerItem as="li" key={service.id}>
                <ServiceCard service={service} onOpen={(trigger) => openService(service, trigger)} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>

      {/* ---------- Popup: dialog on desktop, bottom sheet on phones ---------- */}
      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            data-lenis-prevent
            onCloseAutoFocus={handleCloseAutoFocus}
            className="max-h-[calc(100svh-2rem)] max-w-[560px] gap-0 overflow-y-auto rounded-[28px] bg-white p-0 ring-0 sm:max-w-[560px]"
          >
            {current && <ServiceDetails service={current} services={services} whatsappNumber={contact.whatsappNumber} kind="dialog" onBook={book} />}
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            data-lenis-prevent
            onCloseAutoFocus={handleCloseAutoFocus}
            className="max-h-[92svh] gap-0 overflow-y-auto rounded-t-[28px] border-none bg-white p-0"
          >
            {current && <ServiceDetails service={current} services={services} whatsappNumber={contact.whatsappNumber} kind="sheet" onBook={book} />}
          </SheetContent>
        </Sheet>
      )}
    </section>
  );
}

function ServiceCard({ service, onOpen }: { service: Service; onOpen: (trigger: HTMLElement) => void }) {
  return (
    <article
      style={{ backgroundColor: service.tint }}
      className="group relative flex min-h-[120px] flex-col justify-center overflow-hidden rounded-[20px] py-5 pr-[112px] pl-5 transition-[translate] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-4 has-[button:focus-visible]:outline-lime md:block md:h-[320px] md:rounded-[24px] md:p-7 md:hover:-translate-y-1.5"
    >
      <h3 className="line-clamp-2 font-heading text-[19px] leading-tight font-semibold tracking-[-0.02em] text-midnight md:max-w-[85%] md:text-[26px]">
        {/* The button covers the whole card (after:inset-0), so the entire card is clickable */}
        <button
          type="button"
          onClick={(event) => onOpen(event.currentTarget)}
          aria-haspopup="dialog"
          className="text-left outline-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit]"
        >
          {service.title}
        </button>
      </h3>
      <p className="mt-1.5 text-sm leading-snug text-midnight/70 md:mt-3 md:max-w-[70%] md:text-base md:text-midnight/75">
        {service.description}
      </p>

      {/* Arrow button (decorative — the whole card is the button) */}
      <span
        aria-hidden
        className="absolute bottom-7 left-7 hidden size-11 place-items-center rounded-full bg-midnight text-white transition-colors duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-lime group-hover:text-midnight md:grid"
      >
        <ArrowUpRight className="size-5" />
      </span>

      <SiteImage
        image={service.image}
        transparent
        sizes="(min-width: 768px) 190px, 88px"
        className="pointer-events-none absolute top-1/2 right-3 size-[88px] -translate-y-1/2 transition-[scale,rotate] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:top-auto md:-right-[19px] md:-bottom-[19px] md:size-[190px] md:translate-y-0 md:group-hover:scale-108 md:group-hover:rotate-6"
        imageClassName="object-contain"
      />
    </article>
  );
}

function ServiceDetails({
  service,
  services,
  whatsappNumber,
  kind,
  onBook,
}: {
  service: Service;
  services: Services;
  whatsappNumber: string;
  kind: "dialog" | "sheet";
  onBook: () => void;
}) {
  const { dialog } = services;
  const Title = kind === "dialog" ? DialogTitle : SheetTitle;
  const Description = kind === "dialog" ? DialogDescription : SheetDescription;
  const Close = kind === "dialog" ? DialogClose : SheetClose;

  return (
    <>
      <div className="relative grid h-36 shrink-0 place-items-center md:h-52" style={{ backgroundColor: service.tint }}>
        {kind === "sheet" && <span aria-hidden className="absolute top-2.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-midnight/20" />}
        <SiteImage
          image={service.image}
          transparent
          sizes="176px"
          className="size-28 md:size-44"
          imageClassName="object-contain"
        />
        <Close asChild>
          <button
            type="button"
            aria-label={dialog.closeLabel}
            className="focus-ring absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-white/80 text-midnight backdrop-blur transition-colors hover:bg-white"
          >
            <X className="size-5" />
          </button>
        </Close>
      </div>

      <div className="shrink-0 px-6 pt-5 pb-6 md:p-8">
        <Title className="font-heading text-2xl font-semibold tracking-[-0.02em] text-midnight md:text-[28px]">
          {service.title}
        </Title>
        <Description className="mt-2 text-[15px] leading-relaxed text-body">{service.details.about}</Description>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-softblue bg-page px-3 py-1.5 text-[13px] text-midnight">
            <Clock aria-hidden className="size-3.5 text-blue" />
            <span className="text-body">{dialog.durationLabel}:</span> {service.details.duration}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-softblue bg-page px-3 py-1.5 text-[13px] text-midnight">
            <CalendarDays aria-hidden className="size-3.5 text-blue" />
            <span className="text-body">{dialog.visitsLabel}:</span> {service.details.visits}
          </span>
        </div>

        <p className="mt-6 font-heading font-semibold text-midnight">{dialog.goodForTitle}</p>
        <ul className="mt-3 space-y-2.5">
          {service.details.goodFor.map((item) => (
            <li key={item} className="flex items-start gap-3 text-[15px] text-midnight">
              <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-lime">
                <Check className="size-3 text-midnight" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button variant="lime" onClick={onBook} className="focus-ring h-12 shrink-0 text-[15px] font-semibold sm:flex-1">
            {dialog.bookLabel}
          </Button>
          <a
            href={whatsappUrl(whatsappNumber, dialog.askMessage.replace("{service}", service.title.toLowerCase()))}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex h-12 shrink-0 items-center sm:flex-1 justify-center gap-2 rounded-full border border-midnight/15 text-[15px] font-medium text-midnight transition-colors hover:bg-page"
          >
            <WhatsAppIcon className="size-[18px] text-[#25D366]" />
            {dialog.askLabel}
          </a>
        </div>
      </div>
    </>
  );
}

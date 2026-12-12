"use client";

import { useEffect, useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, startOfToday } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarDays, Clock, Loader2, Lock, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EASE, FadeUp, Stagger, StaggerItem, TextReveal, VIEWPORT } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { site } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";
import { submitBooking } from "@/lib/booking";
import { closedWeekdays, hoursLines, isSlotAvailable, slotTime } from "@/lib/hours";
import { useBookingService } from "@/lib/booking-service";
import { cn } from "@/lib/utils";

const { booking, services, contact } = site;
const { form: f } = booking;

const treatmentOptions = [...services.items.map((s) => ({ id: s.id, title: s.title })), f.generalOption];

// Days the clinic is closed, from site.openingHours (0 = Sunday)
const closedDays = closedWeekdays();

const schema = z.object({
  name: z
    .string()
    .trim()
    .regex(/\p{L}.*\p{L}/u, f.errors.name),
  phone: z.string().regex(/^[6-9]\d{9}$/, f.errors.phone),
  treatment: z.string().min(1, f.errors.treatment),
  date: z.date({ error: f.errors.date }),
  time: z.string().min(1, f.errors.time),
  note: z.string().max(500, f.errors.note).optional(),
}).refine(
  // The chosen time of day must be open on the chosen date (e.g. Sunday: mornings only)
  (v) => {
    const slot = f.timeSlots.find((s) => s.id === v.time);
    return !slot || isSlotAvailable(slot, v.date);
  },
  { message: f.errors.timeUnavailable, path: ["time"] },
);
type Values = z.infer<typeof schema>;

const defaults: Partial<Values> = { name: "", phone: "", treatment: "", date: undefined, time: "", note: "" };

// Shared field styles
const fieldClass =
  "h-[52px] rounded-[14px] border-softblue/80 bg-page px-4 text-base text-midnight shadow-none placeholder:text-body/60 focus-visible:border-blue focus-visible:ring-4 focus-visible:ring-blue/15 aria-invalid:border-red-500 aria-invalid:ring-red-500/15 md:text-base";
const labelClass = "text-sm font-medium text-midnight data-[error=true]:text-midnight";
const messageClass = "text-[13px] text-red-600";

export function Booking() {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    // Top spacing comes from the FAQ section above (its 64px / 120px bottom padding)
    <section id="booking" aria-labelledby="booking-heading" className="px-4 pb-16 sm:px-6 md:pb-[120px]">
      {/* ---------- Header ---------- */}
      <div className="mx-auto max-w-2xl text-center">
        <FadeUp y={16}>
          <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
            {booking.eyebrow}
          </p>
        </FadeUp>
        <TextReveal
          as="h2"
          id="booking-heading"
          text={booking.title}
          delay={0.05}
          className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
          accentClassName="text-[1.04em] text-blue"
        />
        <FadeUp delay={0.2} y={16}>
          <p className="mx-auto mt-5 max-w-[34rem] text-base leading-relaxed text-body md:text-[17px]">{booking.text}</p>
        </FadeUp>
      </div>

      {/* ---------- Card ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
        className="mx-auto mt-10 grid max-w-[1180px] rounded-[32px] border border-softblue/70 bg-white p-2.5 shadow-[0_24px_60px_-32px_rgb(10_27_61/0.25)] md:mt-14 md:p-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[42%_minmax(0,1fr)]"
      >
        {/* Form (first on mobile and tablet, right column on desktop) */}
        <div className="px-4 pt-5 pb-4 md:px-8 md:py-8 lg:col-start-2 lg:row-start-1 lg:px-10">
          <BookingForm reduce={reduce} />
        </div>

        {/* Photo + clinic info */}
        <motion.div
          initial={{ clipPath: "inset(100% 0% 0% 0% round 24px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)" }}
          viewport={VIEWPORT}
          transition={reduce ? { duration: 0 } : { duration: 1.1, delay: 0.15, ease: EASE }}
          className="relative mt-2 aspect-[4/5] overflow-hidden rounded-[24px] bg-softblue md:aspect-[16/11] lg:col-start-1 lg:row-start-1 lg:mt-0 lg:aspect-auto lg:h-full lg:min-h-[640px]"
        >
          <SiteImage
            src={booking.image.src}
            alt={booking.image.alt}
            sizes="(min-width: 1180px) 480px, (min-width: 1024px) 42vw, 100vw"
            className="absolute inset-0"
            imageClassName="object-top md:object-[center_20%]"
          />
          <InfoCard />
        </motion.div>
      </motion.div>
    </section>
  );
}

function InfoCard() {
  const { address } = contact;
  const rowClass = "flex gap-2.5 text-[13px] leading-snug md:gap-3 md:text-sm";
  const iconClass = "mt-0.5 size-4 shrink-0 text-lime";
  return (
    <div className="absolute inset-x-2 bottom-2 rounded-[20px] bg-midnight/85 p-4 text-white backdrop-blur-md md:inset-x-4 md:bottom-4 md:p-5">
      <ul className="grid gap-2.5 md:gap-3">
        <li className={rowClass}>
          <MapPin aria-hidden className={iconClass} />
          <span>
            <span className="sr-only">{booking.info.addressLabel}: </span>
            {address.street}, {address.area}, {address.city} {address.postalCode}
          </span>
        </li>
        <li className={rowClass}>
          <Clock aria-hidden className={iconClass} />
          <span>
            <span className="sr-only">{booking.info.hoursLabel}: </span>
            {hoursLines().map((h) => (
              <span key={h.days} className="block">
                {h.days}: {h.time}
              </span>
            ))}
          </span>
        </li>
        <li className={rowClass}>
          <Phone aria-hidden className={iconClass} />
          <a href={contact.phoneLink} className="focus-ring rounded-sm underline-offset-4 hover:underline">
            <span className="sr-only">{booking.info.phoneLabel}: </span>
            {contact.phone}
          </a>
        </li>
      </ul>
      <a
        href={contact.mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring group/dir mt-3 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-semibold text-lime md:mt-4 md:text-sm"
      >
        {booking.info.directionsLabel}
        <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/dir:translate-x-1" />
      </a>
    </div>
  );
}

/**
 * Calendar for the date field. It only renders once the picker is opened (in the browser),
 * so reading "today" here never happens during server prerendering.
 * Past days and the clinic's closed weekdays are disabled.
 */
function DateCalendar({ selected, onSelect }: { selected?: Date; onSelect: (d: Date | undefined) => void }) {
  const today = startOfToday();
  return (
    <Calendar
      mode="single"
      selected={selected}
      onSelect={onSelect}
      disabled={[{ before: today }, { dayOfWeek: closedDays }]}
      startMonth={today}
      defaultMonth={selected ?? today}
      weekStartsOn={1}
      className="[--cell-size:--spacing(10)]"
    />
  );
}

function BookingForm({ reduce }: { reduce: boolean }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched", // errors show after leaving a field (or on submit)
    defaultValues: defaults,
  });
  const [submitting, setSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const timeLabelId = useId();
  const chosenDate = useWatch({ control: form.control, name: "date" });

  // Pre-select the treatment chosen in the Services popup (?service=<id>)
  const serviceFromUrl = useBookingService();
  useEffect(() => {
    if (serviceFromUrl && treatmentOptions.some((o) => o.id === serviceFromUrl)) {
      form.setValue("treatment", serviceFromUrl, { shouldValidate: form.formState.isSubmitted });
    }
  }, [serviceFromUrl, form]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Validate right away (synchronously), so WhatsApp opens within the click and isn't blocked as a pop-up
    const parsed = schema.safeParse(form.getValues());
    if (!parsed.success) {
      await form.handleSubmit(() => {})(); // shows the error messages and focuses the first one
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitBooking(parsed.data);
      if (result.ok) setWhatsappUrl(result.whatsappUrl);
    } finally {
      setSubmitting(false);
    }
  }

  function bookAnother() {
    form.reset(defaults);
    setWhatsappUrl(null);
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {whatsappUrl ? (
        <motion.div
          key="success"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
          className="flex min-h-[420px] flex-col items-center justify-center py-10 text-center lg:min-h-[600px]"
          role="status"
        >
          <span className="grid size-20 place-items-center rounded-full bg-lime shadow-[0_0_0_10px_rgb(212_242_90/0.25)]">
            <svg viewBox="0 0 24 24" className="size-9 text-midnight" fill="none" aria-hidden="true">
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.2, ease: EASE }}
              />
            </svg>
          </span>
          <h3 className="mt-7 font-heading text-[28px] leading-tight font-medium tracking-[-0.02em] text-midnight md:text-[32px]">
            {booking.success.title}
          </h3>
          <p className="mt-3 max-w-[22rem] text-base leading-relaxed text-body">{booking.success.text}</p>
          <Button
            asChild
            variant="lime"
            className="focus-ring mt-8 h-[52px] gap-2.5 px-6 text-base font-semibold hover:bg-lime"
          >
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-[18px]" />
              {booking.success.reopenLabel}
            </a>
          </Button>
          <button
            type="button"
            onClick={bookAnother}
            className="focus-ring mt-5 rounded-sm text-sm font-semibold text-blue underline-offset-4 hover:underline"
          >
            {booking.success.resetLabel}
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
        >
          <Form {...form}>
            <form onSubmit={onSubmit} noValidate>
              <Stagger gap={0.05} delay={0.2} className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 md:gap-x-4">
                {/* Name */}
                <StaggerItem>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelClass}>{f.nameLabel}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="name"
                            placeholder={f.namePlaceholder}
                            className={fieldClass}
                          />
                        </FormControl>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Phone */}
                <StaggerItem>
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelClass}>{f.phoneLabel}</FormLabel>
                        <div className="relative">
                          <span
                            aria-hidden
                            className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-3 pl-4 text-base font-medium text-midnight"
                          >
                            {f.phonePrefix}
                            <span className="h-5 w-px bg-softblue" />
                          </span>
                          <FormControl>
                            <Input
                              {...field}
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel-national"
                              maxLength={10}
                              placeholder={f.phonePlaceholder}
                              aria-label={`${f.phoneLabel} (${f.phonePrefix})`}
                              onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                              className={cn(fieldClass, "pl-[68px]")}
                            />
                          </FormControl>
                        </div>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Treatment */}
                <StaggerItem className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="treatment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelClass}>{f.treatmentLabel}</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          onOpenChange={(open) => !open && field.onBlur()}
                        >
                          <FormControl>
                            <SelectTrigger className={cn(fieldClass, "w-full data-[size=default]:h-[52px] data-placeholder:text-body/60 [&_svg]:size-4 [&_svg]:text-body")}>
                              <SelectValue placeholder={f.treatmentPlaceholder} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent position="popper" className="rounded-[14px] p-1" data-lenis-prevent>
                            {treatmentOptions.map((o) => (
                              <SelectItem key={o.id} value={o.id} className="rounded-[10px] py-2.5 text-[15px]">
                                {o.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Date */}
                <StaggerItem>
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelClass}>{f.dateLabel}</FormLabel>
                        <Popover
                          open={dateOpen}
                          onOpenChange={(open) => {
                            setDateOpen(open);
                            if (!open) field.onBlur();
                          }}
                        >
                          <PopoverTrigger asChild>
                            <FormControl>
                              <button
                                type="button"
                                className={cn(
                                  fieldClass,
                                  "flex w-full items-center justify-between border text-left outline-none",
                                  !field.value && "text-body/60",
                                )}
                              >
                                {field.value ? format(field.value, "EEE, d MMM") : f.datePlaceholder}
                                <CalendarDays aria-hidden className="size-[18px] text-body" />
                              </button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent align="start" className="w-auto rounded-[16px] p-2">
                            <DateCalendar
                              selected={field.value}
                              onSelect={(d) => {
                                field.onChange(d);
                                if (d) setDateOpen(false);
                                // Clear a time of day that isn't offered on the new date (e.g. evening on Sunday)
                                const slot = f.timeSlots.find((s) => s.id === form.getValues("time"));
                                if (d && slot && !isSlotAvailable(slot, d)) {
                                  form.setValue("time", "", { shouldValidate: form.formState.isSubmitted });
                                }
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Time of day (native radio buttons, styled as chips: arrow keys work) */}
                <StaggerItem>
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel id={timeLabelId} className={labelClass}>
                          {f.timeLabel}
                        </FormLabel>
                        <FormControl>
                          <div role="radiogroup" aria-labelledby={timeLabelId} className="flex flex-wrap gap-2">
                            {f.timeSlots.map((slot) => {
                              const available = isSlotAvailable(slot, chosenDate);
                              return (
                              <label
                                key={slot.id}
                                className={cn("min-w-[84px] flex-1", available ? "cursor-pointer" : "cursor-not-allowed")}
                              >
                                <input
                                  type="radio"
                                  name={field.name}
                                  value={slot.id}
                                  disabled={!available}
                                  checked={field.value === slot.id}
                                  onChange={() => field.onChange(slot.id)}
                                  onBlur={field.onBlur}
                                  className="peer sr-only"
                                />
                                <span
                                  className={cn(
                                    "flex h-[52px] flex-col items-center justify-center rounded-full border px-2 text-center leading-tight transition-colors duration-200",
                                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue",
                                    field.value === slot.id
                                      ? "border-midnight bg-midnight text-white"
                                      : available
                                        ? "border-softblue/80 bg-page text-midnight hover:border-blue"
                                        : "border-softblue/50 bg-page text-midnight opacity-45",
                                  )}
                                >
                                  <span className="text-sm font-medium">{slot.label}</span>
                                  <span
                                    className={cn(
                                      "text-xs",
                                      field.value === slot.id ? "text-white/70" : "text-body",
                                    )}
                                  >
                                    {slotTime(slot)}
                                  </span>
                                </span>
                              </label>
                              );
                            })}
                          </div>
                        </FormControl>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Note */}
                <StaggerItem className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelClass}>
                          {f.noteLabel} <span className="font-normal text-body">{f.noteOptional}</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={3}
                            placeholder={f.notePlaceholder}
                            className={cn(fieldClass, "h-auto min-h-[96px] resize-none py-3.5")}
                          />
                        </FormControl>
                        <FormMessage className={messageClass} />
                      </FormItem>
                    )}
                  />
                </StaggerItem>

                {/* Submit */}
                <StaggerItem className="md:col-span-2">
                  <Button
                    type="submit"
                    variant="lime"
                    disabled={submitting}
                    className="focus-ring group/cta mt-1 h-14 w-full justify-between gap-3 px-5 text-[15px] font-semibold whitespace-normal hover:bg-lime disabled:opacity-80 sm:px-6 sm:text-base"
                  >
                    <span className="flex items-center gap-2.5 text-left leading-tight">
                      {submitting ? (
                        <Loader2 aria-hidden className="size-[18px] animate-spin" />
                      ) : (
                        <WhatsAppIcon className="size-[18px]" />
                      )}
                      {f.submitLabel}
                    </span>
                    <ArrowRight
                      aria-hidden
                      className="size-5 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                    />
                  </Button>
                  <p className="mt-3 flex items-start justify-center gap-2 text-center text-[13px] leading-snug text-body">
                    <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                    {f.privacy}
                  </p>
                </StaggerItem>
              </Stagger>
            </form>
          </Form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect, useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarDays, Check, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EASE, Stagger, StaggerItem } from "@/components/motion";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { useSite } from "@/components/providers/site-content";
import { submitBooking } from "@/lib/booking";
import { closedWeekdays, isSlotAvailable, slotTime, type OpeningHours, type TimeSlot } from "@/lib/hours";
import type { SiteContent } from "@/lib/sanity/content";
import { useBookingService } from "@/lib/booking-service";
import { cn } from "@/lib/utils";

/**
 * The booking form. Loaded as its own chunk (see booking.tsx) so its libraries
 * (form validation, select, date picker) don't slow down the first load of the page.
 */

// The calendar (react-day-picker) only loads when the date picker is opened
const DateCalendar = dynamic(() => import("./booking-calendar"), {
  ssr: false,
  loading: () => <div className="h-[300px] w-[280px]" aria-hidden />,
});

export type BookingContent = NonNullable<SiteContent["booking"]>;
type FormText = BookingContent["form"];

/** Form rules; the time slots and opening hours come from Sanity (Clinic settings). */
function createSchema(f: FormText, timeSlots: TimeSlot[], hours: OpeningHours) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .regex(/\p{L}.*\p{L}/u, f.errors.name),
      phone: z.string().regex(/^[6-9]\d{9}$/, f.errors.phone),
      treatment: z.string().min(1, f.errors.treatment),
      date: z.date({ error: f.errors.date }),
      time: z.string().min(1, f.errors.time),
      note: z.string().max(500, f.errors.note).optional(),
      consent: z.boolean().refine((v) => v, f.errors.consent),
    })
    .refine(
      // The chosen time of day must be open on the chosen date
      (v) => {
        const slot = timeSlots.find((s) => s.id === v.time);
        return !slot || isSlotAvailable(slot, v.date, hours);
      },
      { message: f.errors.timeUnavailable, path: ["time"] },
    );
}
type Values = z.infer<ReturnType<typeof createSchema>>;

const defaults: Partial<Values> = { name: "", phone: "", treatment: "", date: undefined, time: "", note: "", consent: false };

// Shared field styles
const fieldClass =
  "h-[52px] rounded-[14px] border-softblue/80 bg-page px-4 text-base text-midnight shadow-none placeholder:text-body/85 focus-visible:border-blue focus-visible:ring-4 focus-visible:ring-blue/15 aria-invalid:border-red-500 aria-invalid:ring-red-500/15 md:text-base";
const labelClass = "text-sm font-medium text-midnight data-[error=true]:text-midnight";
const messageClass = "text-[13px] text-red-600";

export function BookingForm({ reduce, booking }: { reduce: boolean; booking: BookingContent }) {
  const site = useSite();
  const { services, timeSlots, openingHours } = site;
  const f = booking.form;
  const schema = useMemo(() => createSchema(f, timeSlots, openingHours), [f, timeSlots, openingHours]);
  const treatmentOptions = [...(services?.items ?? []).map((s) => ({ id: s.id, title: s.title })), f.generalOption];
  // Days the clinic is closed, from the opening hours (0 = Sunday)
  const closedDays = closedWeekdays(openingHours);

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
  const knownService = Boolean(serviceFromUrl && treatmentOptions.some((o) => o.id === serviceFromUrl));
  useEffect(() => {
    if (serviceFromUrl && knownService) {
      form.setValue("treatment", serviceFromUrl, { shouldValidate: form.formState.isSubmitted });
    }
  }, [serviceFromUrl, knownService, form]);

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
      const result = await submitBooking(parsed.data, site);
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
                            <SelectTrigger className={cn(fieldClass, "w-full data-[size=default]:h-[52px] data-placeholder:text-body/85 [&_svg]:size-4 [&_svg]:text-body")}>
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
                                  !field.value && "text-body/85",
                                )}
                              >
                                {field.value ? format(field.value, "EEE, d MMM") : f.datePlaceholder}
                                <CalendarDays aria-hidden className="size-[18px] text-body" />
                              </button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent align="start" className="w-auto rounded-[16px] p-2">
                            <DateCalendar
                              closedDays={closedDays}
                              selected={field.value}
                              onSelect={(d) => {
                                field.onChange(d);
                                if (d) setDateOpen(false);
                                // Clear a time of day that isn't offered on the new date
                                const slot = timeSlots.find((s) => s.id === form.getValues("time"));
                                if (d && slot && !isSlotAvailable(slot, d, openingHours)) {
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
                            {timeSlots.map((slot) => {
                              const available = isSlotAvailable(slot, chosenDate, openingHours);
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

                {/* Consent (required) */}
                <StaggerItem className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="consent"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-start gap-3">
                          <FormControl>
                            <input
                              type="checkbox"
                              name={field.name}
                              ref={field.ref}
                              checked={Boolean(field.value)}
                              onChange={(e) => field.onChange(e.target.checked)}
                              onBlur={field.onBlur}
                              className="peer sr-only"
                            />
                          </FormControl>
                          {/* The whole label toggles the box; the box itself is drawn here */}
                          <FormLabel
                            className={cn(
                              "flex cursor-pointer items-start gap-3 text-sm leading-relaxed font-normal text-body data-[error=true]:text-body",
                              "peer-focus-visible:[&>span:first-child]:outline-2 peer-focus-visible:[&>span:first-child]:outline-offset-2 peer-focus-visible:[&>span:first-child]:outline-blue",
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[6px] border transition-colors duration-200",
                                field.value
                                  ? "border-midnight bg-midnight text-lime"
                                  : "border-softblue bg-page",
                                form.formState.errors.consent && !field.value && "border-red-500",
                              )}
                            >
                              {field.value && <Check className="size-3.5" strokeWidth={3} />}
                            </span>
                            <span>
                              {f.consentText}{" "}
                              <a
                                href={f.consentLink.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="focus-ring rounded-sm font-medium text-blue underline underline-offset-4"
                              >
                                {f.consentLink.label}
                              </a>
                              .
                            </span>
                          </FormLabel>
                        </div>
                        <FormMessage className={cn(messageClass, "pl-8")} />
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

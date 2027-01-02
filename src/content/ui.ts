/**
 * Fixed interface text: button labels, form labels and errors, screen-reader labels.
 * Everything the clinic edits (texts, photos, hours, services, reviews…) lives in Sanity (/studio).
 *
 * {name} is replaced with the clinic name from Sanity ("Clinic settings").
 * In headings, *word* is shown in the italic accent font and | starts a new line.
 */
export const ui = {
  nav: {
    // Each href must match a section id on the page
    links: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Services", href: "#services" },
      { label: "Doctor", href: "#doctors" },
      { label: "Gallery", href: "/gallery" },
      { label: "Reviews", href: "#testimonials" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: { label: "Book a visit", href: "#booking" },
    callLabel: "Call us",
    whatsappLabel: "WhatsApp",
    aria: {
      home: "{name} — back to top",
      mainNav: "Main navigation",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      menuTitle: "Menu",
      call: "Call {name}",
      whatsapp: "Chat with {name} on WhatsApp",
    },
  },

  hero: {
    primaryCta: { label: "Book a visit", href: "#booking" },
    callCta: { label: "Call now" },
    // How many patient photos to show next to the rating (the first reviews with permission)
    avatarCount: 3,
  },

  statsHeading: "{name} at a glance",
  // Treatment names that scroll slowly below the stats
  marquee: ["Teeth Whitening", "Braces", "Invisible Aligners", "Root Canal", "Implants", "Kids Dentistry", "Smile Makeover", "Crowns"],

  about: { cta: { label: "Meet the doctor", href: "#doctors" } },

  services: {
    whatsappCta: {
      label: "Not sure what you need? Ask us on WhatsApp",
      message: "Hi {name}! I'm not sure which treatment I need. Could you help me?",
    },
    dialog: {
      durationLabel: "Takes",
      visitsLabel: "Visits",
      goodForTitle: "Good for",
      bookLabel: "Book this treatment",
      askLabel: "Ask on WhatsApp",
      // {service} is replaced with the treatment name
      askMessage: "Hi {name}! I'd like to know more about {service}.",
      closeLabel: "Close",
    },
  },

  results: {
    cta: { label: "Book a smile consultation", href: "#booking" },
    labels: {
      before: "Before",
      after: "After",
      during: "During treatment",
      illustration: "Illustration",
      slider: "Before and after comparison slider",
      tabs: "Choose a smile case",
    },
  },

  doctorSection: {
    experienceLabel: "Years caring for smiles",
    speaksLabel: "Speaks:",
    // {doctor} is replaced with the doctor's short name
    bookCta: { label: "Book with {doctor}", href: "#booking" },
    whatsappCta: { label: "Chat on WhatsApp", message: "Hi {doctor}, I'd like to book an appointment." },
  },

  process: { strip: { cta: { label: "Book a visit", href: "#booking" } } },

  testimonials: {
    countLabel: "from {count} Google reviews",
    linkLabel: "Read reviews on Google",
    labels: {
      previous: "Previous review",
      next: "Next review",
      showReview: "Show review from {person}",
      carousel: "Patient reviews",
    },
  },

  faq: {
    contact: {
      title: "Still have a question?",
      text: "We usually reply within an hour",
      whatsappLabel: "WhatsApp us",
      whatsappMessage: "Hi, I have a question about a treatment.",
      callLabel: "Call",
    },
  },

  gallery: {
    viewAll: "View full gallery",
    href: "/gallery",
    page: {
      title: "Gallery | Dent-O-Care Dental Clinic in Sribhumi",
      description:
        "Real photos from Dent-O-Care in Sribhumi (Karimganj): our clinic, our team at work, our treatments and our happy patients.",
      breadcrumb: { home: "Home", current: "Gallery", label: "Breadcrumb" },
      eyebrow: "Inside our clinic",
      heading: "Real *smiles*, real care",
      text: "Photos from our clinic in Sribhumi — our team, our treatments and our happy patients.",
      tabsLabel: "Filter photos",
      tabs: { all: "All", smiles: "Smiles", treatment: "Treatment", clinic: "Clinic", team: "Team" },
      highlight: { title: "Smiles we're proud of", text: "Every smile here belongs to a real Dent-O-Care patient." },
      cta: {
        title: "Want a smile like *these*?",
        bookLabel: "Book a visit",
        bookHref: "/#booking",
        whatsappLabel: "Chat on WhatsApp",
        whatsappMessage: "Hi, I saw your gallery and I'd like to book a visit.",
      },
    },
    lightbox: {
      label: "Clinic photos",
      close: "Close photos",
      previous: "Previous photo",
      next: "Next photo",
      open: "Open photo {n} of {total}",
      thumbnail: "Show photo {n}",
    },
  },

  booking: {
    info: { addressLabel: "Address", hoursLabel: "Opening hours", phoneLabel: "Phone", directionsLabel: "Get directions" },
    form: {
      nameLabel: "Full name",
      namePlaceholder: "Your name",
      phoneLabel: "Phone number",
      phonePrefix: "+91",
      phonePlaceholder: "98765 43210",
      treatmentLabel: "Treatment",
      treatmentPlaceholder: "Choose a treatment",
      generalOption: { id: "general", title: "Not sure / general check-up" },
      dateLabel: "Preferred date",
      datePlaceholder: "Pick a date",
      timeLabel: "Preferred time",
      noteLabel: "Anything we should know?",
      noteOptional: "(optional)",
      notePlaceholder: "e.g. tooth pain on the left side, first visit, nervous patient…",
      // Required tick box before booking
      consentText: "I agree to be contacted by {name} on WhatsApp or by phone about my appointment, and I accept the",
      consentLink: { label: "privacy policy", href: "/privacy" },
      submitLabel: "Confirm booking on WhatsApp",
      privacy: "Your details are only shared with {name} to confirm your visit.",
      errors: {
        name: "Please enter your name",
        phone: "Please enter a 10-digit mobile number",
        treatment: "Please choose a treatment (or “Not sure”)",
        date: "Please pick a date",
        time: "Please choose a time of day",
        timeUnavailable: "This time isn't available on the chosen day",
        note: "Please keep this under 500 characters",
        consent: "Please tick the box to continue",
      },
    },
    // WhatsApp message. Lines with an empty value (e.g. no note) are left out.
    message: {
      intro: "Hello {name}, I'd like to book an appointment.",
      name: "Name",
      phone: "Phone",
      treatment: "Treatment",
      date: "Date",
      time: "Time",
      note: "Note",
    },
    success: {
      title: "Almost done!",
      text: "Just tap send in WhatsApp. We'll confirm your appointment shortly.",
      reopenLabel: "Open WhatsApp again",
      resetLabel: "Book another visit",
    },
  },

  openingHours: { closedLabel: "Closed", byAppointmentLabel: "by appointment" },

  footer: {
    cta: { title: "Ready for a smile you *love*?", bookLabel: "Book a visit", bookHref: "#booking", callLabel: "Call now" },
    tagline: "Gentle, honest dental care for the whole family.",
    socialLabel: "Follow {name}",
    quickLinksTitle: "Quick links",
    quickLinks: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Treatments", href: "#services" },
      { label: "Doctor", href: "#doctors" },
      { label: "Reviews", href: "#testimonials" },
      { label: "FAQ", href: "#faq" },
      { label: "Book a visit", href: "#booking" },
    ],
    treatmentsTitle: "Treatments",
    visitTitle: "Visit us",
    mapTitle: "Map showing the location of {name} in {city}",
    directionsLabel: "Get directions",
    copyright: "© {year} {name}. All rights reserved.",
    legalLinks: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
    medicalNote: "Information on this website is for general awareness and is not a substitute for a consultation with a dentist.",
    backToTopLabel: "Back to top",
  },

  // Floating WhatsApp button (tablet/desktop)
  quickActions: { whatsappMessage: "Hi {name}, I'd like to book an appointment.", whatsappLabel: "Chat with us" },

  seo: {
    locale: "en_IN",
    language: "en-IN",
    priceRange: "₹₹",
  },
} as const;

/** Replaces {name}, {city} etc. in every string of an object (returns a copy). */
export function fillText<T>(value: T, vars: Record<string, string>): T {
  if (typeof value === "string") return value.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) as T;
  if (Array.isArray(value)) return value.map((v) => fillText(v, vars)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillText(v, vars)])) as T;
  }
  return value;
}

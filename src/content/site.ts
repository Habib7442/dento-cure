/**
 * ============================================================
 *  SITE CONTENT — edit everything about the website here.
 * ============================================================
 *  - All text, phone numbers, services, doctors, reviews, FAQs etc.
 *  - Images live in /public/images. Use the path "/images/<file>".
 *  - In headings, wrap a word in *asterisks* to show it in the
 *    italic accent font. Example: "Gentle care for *brighter* smiles"
 *  - In headings, a | starts a new line. Example: "Smile without | the *fear*"
 *  - Lines marked "TODO: confirm with client" are placeholders. They MUST be
 *    replaced with real, accurate facts before the website goes live.
 */

export const site = {
  /* ---------------- Clinic basics ---------------- */
  name: "Dent-O-Care",
  shortName: "Dent-O-Care",
  // Full name, used for Google (schema) and SEO
  fullName: "Dent-O-Care Advanced Multi-speciality Dental Clinic",
  tagline: "Modern, gentle dentistry for the whole family",
  description:
    "Dent-O-Care is a modern dental clinic in Sribhumi, Assam offering check-ups, teeth whitening, braces & aligners, implants, painless root canals and kids dentistry.",
  // City shown in the hero label ("Gentle dentistry in <city>")
  city: "Sribhumi", // TODO: confirm with client
  url: "https://dentocare.in", // your live website address. TODO: confirm real domain
  established: "2012", // TODO: confirm with client
  priceRange: "₹₹",

  /* ---------------- Contact ---------------- */
  contact: {
    phone: "+91 80786 63695",
    phoneLink: "tel:+918078663695", // same number, digits only
    whatsapp: "+91 80786 63695", // TODO: confirm the WhatsApp number is the same as the phone
    // WhatsApp number in international format, digits only (used for all WhatsApp links with a message)
    whatsappNumber: "918078663695",
    whatsappLink:
      "https://wa.me/918078663695?text=Hi%20Dent-O-Care%2C%20I%27d%20like%20to%20book%20an%20appointment.",
    email: "hello@dentocare.in",
    address: {
      // Shown as: street, area, city (district), state postalCode
      street: "Bus stand, Karimganj - Silchar Rd",
      area: "opposite Mangaldeep Bhawan, near ASTC Complex, Cherakuri",
      city: "Sribhumi",
      district: "Karimganj",
      state: "Assam",
      postalCode: "788711",
      country: "IN",
    },
    // TODO: replace with the exact Google Maps share link from the client
    mapsLink:
      "https://maps.google.com/?q=Dent-0-Care+Advanced+Multi-speciality+Dental+Clinic%2C+Karimganj+Silchar+Rd%2C+Sribhumi",
    mapsEmbed:
      "https://www.google.com/maps?q=Dent-0-Care+Advanced+Multi-speciality+Dental+Clinic%2C+Karimganj+Silchar+Rd%2C+Sribhumi&output=embed",
    geo: { latitude: 24.8697, longitude: 92.3561 }, // TODO: confirm exact pin from the Google Maps listing
  },

  /* ---------------- Opening hours ---------------- */
  // The ONE place to edit hours. The footer, the booking card, the booking calendar
  // (closed days), the time slots and Google's schema all read from this list.
  // Times are 24-hour "HH:MM". A closed day: { day: "Monday", closed: true }
  // byAppointment: true adds "(by appointment)" after the time.
  openingHours: {
    closedLabel: "Closed",
    byAppointmentLabel: "by appointment",
    days: [
      { day: "Monday", open: "09:30", close: "20:00" },
      { day: "Tuesday", open: "09:30", close: "20:00" },
      { day: "Wednesday", open: "09:30", close: "20:00" },
      { day: "Thursday", open: "09:30", close: "20:00" },
      { day: "Friday", open: "09:30", close: "20:00" },
      { day: "Saturday", open: "09:30", close: "20:00" },
      { day: "Sunday", closed: true },
    ] as (
      | { day: string; open: string; close: string; byAppointment?: boolean; closed?: false }
      | { day: string; closed: true; open?: undefined; close?: undefined; byAppointment?: undefined }
    )[],
  },

  /* ---------------- Navigation ---------------- */
  nav: {
    // Each href must match a section id on the page.
    links: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Services", href: "#services" },
      { label: "Doctor", href: "#doctors" },
      { label: "Reviews", href: "#testimonials" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: { label: "Book a visit", href: "#booking" },
    callLabel: "Call us",
    whatsappLabel: "WhatsApp",
    // Screen-reader labels (not visible, but important for accessibility)
    aria: {
      home: "Dent-O-Care — back to top",
      mainNav: "Main navigation",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      menuTitle: "Menu",
      call: "Call Dent-O-Care",
      whatsapp: "Chat with Dent-O-Care on WhatsApp",
    },
  },

  /* ---------------- Hero ---------------- */
  hero: {
    // The city from `city` (top of this file) is added after this text
    badge: "Gentle dentistry in",
    // Wrap the word(s) you want in the italic lime accent with *asterisks*.
    // Put a | where you want the line to break. Remove it to let the text wrap by itself.
    title: "Smile without | the *fear*",
    subtitle:
      "Painless treatments, honest advice and modern equipment — all in one calm, friendly clinic.",
    primaryCta: { label: "Book a visit", href: "#booking" },
    // Opens the phone dialer with contact.phone
    callCta: { label: "Call now" },
    image: {
      src: "/images/hero.jpg",
      alt: "Smiling woman relaxing in a dental chair at Dent-O-Care",
    },
    trust: {
      rating: "5.0", // Google rating
      text: "from 35 Google reviews",
      // The avatars are the first 3 people in testimonials (their photo, or their initials if the photo is missing)
      avatarCount: 3,
    },
  },

  /* ---------------- Trust bar / stats ---------------- */
  // value: the number (it counts up from 0). Decimals like 4.9 are kept; decimals: 1 shows 5 as "5.0".
  // suffix: text after the number, e.g. "+". star: show a small lime star after the number.
  // icon: one of "calendar", "smile", "star", "stethoscope", "tooth", "shield", "award", "users"
  // Heading for the stats row (read by screen readers and search engines, not shown)
  statsHeading: "Dent-O-Care at a glance",
  stats: [
    { value: 12, suffix: "+", label: "Years of experience", icon: "calendar" }, // TODO: confirm with client
    // TODO: ask the client for his real patient count and years of experience, and update both
    { value: 35, suffix: "+", label: "5-star reviews", icon: "smile" },
    { value: 5, decimals: 1, suffix: "", star: true, label: "Google rating", icon: "star" },
    { value: 15, suffix: "+", label: "Treatments under one roof", icon: "stethoscope" }, // TODO: confirm with client
  ],

  // Treatment names that scroll slowly below the stats
  marquee: [
    "Teeth Whitening",
    "Braces",
    "Invisible Aligners",
    "Root Canal",
    "Implants",
    "Kids Dentistry",
    "Smile Makeover",
    "Crowns",
  ],

  /* ---------------- About ---------------- */
  about: {
    eyebrow: "About Dent-O-Care",
    // *word* = italic blue accent, | = line break (optional)
    title: "Dentistry that feels *calm,* not clinical",
    text: "At Dent-O-Care, we take time to listen, explain every step in simple words, and make sure you're comfortable before we begin. No rush, no surprise bills — just honest care for your whole family.",
    points: [
      "Painless treatments with modern equipment",
      "Clear pricing before any treatment starts",
      "Strict sterilisation and hygiene every time",
    ],
    // The doctor line uses `doctor` below (name, title, qualifications and photo)
    cta: { label: "Meet the doctor", href: "#doctors" },
    images: [
      { src: "/images/about-1.jpg", alt: "Dent-O-Care dentist explaining a treatment plan to a smiling patient on a tablet" },
      { src: "/images/about-2.jpg", alt: "Bright, modern treatment room at Dent-O-Care with a blue dental chair" },
    ],
  },

  /* ---------------- Services ---------------- */
  services: {
    eyebrow: "Our treatments",
    // *word* = italic lime accent, | = line break (optional)
    title: "Everything your *smile* needs, under one roof",
    text: "From routine check-ups to complete smile makeovers — every treatment explained clearly, done gently.",
    whatsappCta: {
      label: "Not sure what you need? Ask us on WhatsApp",
      message: "Hi Dent-O-Care! I'm not sure which treatment I need. Could you help me?",
    },
    // Text used in the treatment popup
    dialog: {
      durationLabel: "Takes",
      visitsLabel: "Visits",
      goodForTitle: "Good for",
      bookLabel: "Book this treatment",
      askLabel: "Ask on WhatsApp",
      // {service} is replaced with the treatment name
      askMessage: "Hi Dent-O-Care! I'd like to know more about {service}.",
      closeLabel: "Close",
    },
    // id: short name used in links (e.g. ?service=whitening) — letters and dashes only
    // description: one short line — keep it under ~47 characters so it fits 2 lines on every screen
    // tint: card background colour (3 per row on desktop — mix them so they don't form stripes)
    items: [
      {
        id: "checkup",
        title: "Check-up & cleaning",
        description: "A gentle full check and a fresh, deep clean.",
        image: "/images/service-checkup.png",
        imageAlt: "3D illustration of a healthy white tooth with a green check mark",
        tint: "#BFD3FF",
        details: {
          about:
            "We check your teeth and gums carefully and catch small problems before they grow. Then we clean away tartar and stains so your mouth feels fresh and smooth.",
          duration: "30–45 minutes",
          visits: "1 visit",
          goodFor: ["A routine 6-month check", "Bleeding or tender gums", "Bad breath or stains"],
        },
      },
      {
        id: "whitening",
        title: "Teeth whitening",
        description: "Safely brighten your smile by several shades.",
        image: "/images/service-whitening.png",
        imageAlt: "3D illustration of a shiny white tooth with sparkles",
        tint: "#E4F7A8",
        details: {
          about:
            "A safe whitening gel lifts stains from tea, coffee and everyday life. Your teeth look noticeably brighter after just one visit.",
          duration: "About 60 minutes",
          visits: "1 visit",
          goodFor: ["Yellow or dull teeth", "Weddings and special days", "A quick confidence boost"],
        },
      },
      {
        id: "braces",
        title: "Braces & aligners",
        description: "Straighter teeth with braces or clear aligners.",
        image: "/images/service-braces.png",
        imageAlt: "3D illustration of teeth with metal braces next to a clear aligner",
        tint: "#FFFFFF",
        details: {
          about:
            "Braces or nearly invisible clear aligners slowly move your teeth into the right place. We plan every step with you and check your progress regularly.",
          duration: "Usually 12–24 months",
          visits: "A check every 4–6 weeks",
          goodFor: ["Crooked or crowded teeth", "Gaps between teeth", "Teens and adults"],
        },
      },
      {
        id: "implants",
        title: "Dental implants",
        description: "Strong, natural-looking teeth to fill gaps.",
        image: "/images/service-implants.png",
        imageAlt: "3D illustration of a dental implant screw with a crown on top",
        tint: "#FFFFFF",
        details: {
          about:
            "An implant is a small, strong post that works like a natural tooth root, with a new tooth fixed on top. It looks, feels and chews just like your own teeth.",
          duration: "3–6 months in total",
          visits: "3–4 visits",
          goodFor: ["One or more missing teeth", "Loose or uncomfortable dentures", "A long-lasting fix"],
        },
      },
      {
        id: "rootcanal",
        title: "Root canal treatment",
        description: "Save a painful tooth — comfortably and calmly.",
        image: "/images/service-rootcanal.png",
        imageAlt: "3D illustration of a tooth cut open to show the root canals inside",
        tint: "#BFD3FF",
        details: {
          about:
            "When the inside of a tooth gets infected, we gently clean it out and seal it, so you can keep your own tooth. With good numbing, it feels much like a normal filling.",
          duration: "60–90 minutes",
          visits: "1–2 visits",
          goodFor: ["Strong or throbbing toothache", "Pain with hot or cold drinks", "A deep cavity or swelling"],
        },
      },
      {
        id: "kids",
        title: "Kids dentistry",
        description: "Friendly, fear-free care for little smiles.",
        image: "/images/service-kids.png",
        imageAlt: "3D illustration of a smiling cartoon tooth holding a toothbrush",
        tint: "#E4F7A8",
        details: {
          about:
            "We make visits fun and relaxed so children feel safe in the chair. Early care keeps baby teeth healthy and builds good habits for life.",
          duration: "20–40 minutes",
          visits: "Every 6 months",
          goodFor: ["A child's first dental visit", "Cavity prevention", "Nervous little patients"],
        },
      },
    ],
  },

  /* ---------------- Before / After (results) ---------------- */
  results: {
    eyebrow: "Real results",
    // *word* = italic blue accent, | = line break (optional)
    title: "See the *difference* a little care makes",
    text: "Drag the slider to compare. Every smile is different — we'll show you what's possible for yours at your first visit.",
    cta: { label: "Book a smile consultation", href: "#booking" },
    labels: {
      before: "Before",
      after: "After",
      illustration: "Illustration",
      // Screen-reader name of the slider
      slider: "Before and after comparison slider",
      // Screen-reader name of the case tabs (only shown when there are 2+ cases)
      tabs: "Choose a smile case",
    },
    // Each case is one before/after pair. Add more cases and tabs appear automatically.
    // isIllustration: true shows a small "Illustration" tag (use for sample images, not real patients).
    cases: [
      // TODO: replace with real patient photos with written consent before launch
      {
        id: "whitening-alignment",
        title: "Whitening + alignment",
        treatment: "Whitening",
        duration: "6 months",
        visits: "8 visits",
        before: {
          src: "/images/smile-before.jpg",
          alt: "Close-up of a smile before treatment, with yellowed and slightly uneven front teeth",
        },
        after: {
          src: "/images/smile-after.jpg",
          alt: "The same smile after treatment, with whiter, evenly aligned front teeth",
        },
        isIllustration: true,
      },
    ],
  },

  /* ---------------- Doctor ---------------- */
  // The clinic's dentist. Shown in About and in the Doctor section (id "doctors").
  doctor: {
    name: "Dr. Dibyojyoti Majumder", // TODO: confirm with client
    // Short name used on buttons and in the WhatsApp message
    shortName: "Dr. Majumder", // TODO: confirm with client
    title: "Founder & Dental Surgeon", // TODO: confirm with client
    // Add more as a list, e.g. ["BDS", "MDS (Orthodontics)"]
    qualifications: ["BDS"], // TODO: confirm with client
    college: "Placeholder Dental College", // TODO: confirm with client
    experienceYears: 12, // TODO: confirm with client
    registrationNumber: "Reg. No. XXXXX", // TODO: confirm with client (Dental Council registration)
    languages: ["English", "Bengali", "Hindi"], // TODO: confirm with client
    quote: "I want every patient to leave my chair smiling, not nervous. Good dentistry starts with listening.", // TODO: confirm with client
    bio: "Dr. Majumder explains every option in plain words before anything begins. He keeps treatments as gentle as possible and never rushes an appointment, so patients of every age feel at ease.", // TODO: confirm with client
    // icon: "heart-handshake" | "message-circle" | "shield-check"
    highlights: [
      { icon: "heart-handshake", text: "Gentle, painless approach" },
      { icon: "message-circle", text: "Every step explained clearly" },
      { icon: "shield-check", text: "Modern, fully sterilised clinic" },
    ], // TODO: confirm with client
    // If this photo is missing, an elegant "DM" monogram is shown instead
    photo: "/images/doctor.jpg", // TODO: confirm with client
    photoAlt: "Dr. Dibyojyoti Majumder, dental surgeon at Dent-O-Care",
  },
  // Headings and labels for the Doctor section
  doctorSection: {
    eyebrow: "Meet your dentist",
    title: "The person behind every *smile*",
    experienceLabel: "Years caring for smiles",
    speaksLabel: "Speaks:",
    bookCta: { label: "Book with Dr. Majumder", href: "#booking" },
    whatsappCta: { label: "Chat on WhatsApp", message: "Hi Dr. Majumder, I'd like to book an appointment." },
  },

  /* ---------------- Process (how a visit works) ---------------- */
  process: {
    eyebrow: "How it works",
    title: "Your visit, step by *simple* step",
    text: "No confusing terms, no surprises. Here's exactly what happens from the moment you reach out.",
    // icon: "calendar-check" | "scan-face" | "clipboard-list" | "heart-pulse"
    steps: [
      { number: "01", icon: "calendar-check", title: "Book your visit", description: "Call, WhatsApp or book online — pick a time that suits you." },
      { number: "02", icon: "scan-face", title: "Friendly check-up", description: "We examine your teeth gently and listen to what's bothering you." },
      { number: "03", icon: "clipboard-list", title: "Clear plan and price", description: "You get a simple treatment plan and the full cost before anything starts." },
      { number: "04", icon: "heart-pulse", title: "Treatment and aftercare", description: "Comfortable treatment, plus follow-up tips and check-ins after your visit." },
    ],
    // Dark strip below the steps
    strip: {
      text: "Nervous about your visit? Tell us — we'll go extra slow.",
      cta: { label: "Book a visit", href: "#booking" },
    },
  },

  /* ---------------- Testimonials ---------------- */
  // TODO: replace with real Google reviews (with patient permission) before launch
  testimonials: {
    eyebrow: "Patient stories",
    title: "Smiles that *speak* for themselves",
    // Rating summary (left column + Google schema)
    summary: {
      rating: 5, // Google rating (shown as 5.0)
      count: 35, // number of Google reviews
      countLabel: "from {count} Google reviews", // {count} becomes 35
      link: "https://g.page/dentocare/review", // TODO: confirm with client (Google reviews link)
      linkLabel: "Read reviews on Google",
    },
    labels: {
      previous: "Previous review",
      next: "Next review",
      showReview: "Show review from {name}",
      carousel: "Patient reviews",
    },
    // Keep quotes short (about 160 characters) so they fit in 4 lines on desktop.
    // photo: a file in /public/images, or null to show initials instead.
    items: [
      {
        name: "Ruma D.",
        treatment: "Root canal",
        rating: 5,
        quote: "I was scared of root canals for years. Dr. Majumder explained everything calmly and I honestly felt no pain. Wish I'd come sooner.",
        photo: "/images/testimonial-1.jpg",
      },
      {
        name: "Arjun S.",
        treatment: "Braces",
        rating: 5,
        quote: "Every visit started on time and they showed me my progress each month. After a year of braces, I finally smile properly in photos.",
        photo: "/images/testimonial-2.jpg",
      },
      {
        name: "Priyanka B.",
        treatment: "Teeth whitening",
        rating: 5,
        quote: "Whitening was quick and I had no sensitivity after. The clinic is very clean and the staff are so polite. Totally worth it.",
        photo: "/images/testimonial-3.jpg",
      },
      {
        name: "Subhash N.",
        treatment: "Dental implant",
        rating: 5,
        quote: "I was worried about getting an implant. Doctor sir told me the full cost before starting, no hidden charges. It feels like my own tooth now.",
        photo: null,
      },
      {
        name: "Moumita C.",
        treatment: "Kids' dentistry",
        rating: 5,
        quote: "My daughter usually cries at the dentist, but here she came out smiling. They were so patient with her. We will keep coming back.",
        photo: null,
      },
    ] as { name: string; treatment: string; rating: number; quote: string; photo: string | null }[],
  },

  /* ---------------- FAQ ---------------- */
  faq: {
    eyebrow: "Questions",
    title: "Things patients *often* ask us",
    text: "Can't find your answer? We're happy to help — just reach out.",
    // Dark contact card (left column on desktop, below the questions on mobile)
    contact: {
      title: "Still have a question?",
      text: "We usually reply within an hour", // TODO: confirm with client
      whatsappLabel: "WhatsApp us",
      whatsappMessage: "Hi, I have a question about a treatment.",
      callLabel: "Call",
    },
    // These questions also appear in Google search (FAQ schema), so keep answers short and accurate.
    items: [
      {
        question: "Will the treatment hurt?",
        answer: "We work gently and always numb the area properly before any treatment, so most patients feel little or nothing. If you're nervous, just tell us — we'll go slow and you can ask for a break at any time.",
      },
      {
        question: "Will I know the cost before treatment starts?",
        answer: "Yes. After your check-up you get a clear treatment plan with the full price written down. Nothing starts until you agree, so there are no surprise bills.",
      },
      {
        question: "Do you handle dental emergencies?",
        answer: "Yes. If you have sudden pain, swelling or a broken tooth, call or WhatsApp us and we'll try to see you the same day.", // TODO: confirm with client
      },
      {
        question: "How long does a root canal take?",
        answer: "Most root canals are done in one or two visits of about an hour each. We clean the inside of the tooth, seal it, and later protect it with a cap so it stays strong.",
      },
      {
        question: "Are your instruments properly sterilised?",
        answer: "Yes, always. Every instrument is cleaned and sterilised for every single patient, and single-use items are never reused.",
      },
      {
        question: "Do you treat children?",
        answer: "Yes, we love seeing kids. Their first visit is mostly about getting comfortable — a friendly look around, a gentle check and lots of encouragement.",
      },
      {
        question: "What payment options do you accept?",
        answer: "You can pay by cash, UPI or card. For bigger treatments, ask us about paying in easy monthly instalments (EMI).", // TODO: confirm with client (EMI availability)
      },
      {
        question: "Do I need an appointment, or can I walk in?",
        answer: "Walk-ins are welcome during clinic hours. Booking ahead is better though, so you don't have to wait.", // TODO: confirm with client
      },
    ],
  },

  /* ---------------- Booking ---------------- */
  booking: {
    eyebrow: "Book a visit",
    title: "Your healthier *smile* starts here",
    text: "Pick a time that suits you — we'll confirm your appointment on WhatsApp or a quick call.",
    image: { src: "/images/booking.jpg", alt: "Smiling receptionist welcoming patients at the Dent-O-Care front desk" },
    // Dark info card on the photo (address, hours and phone come from `contact` and `openingHours`)
    info: {
      addressLabel: "Address",
      hoursLabel: "Opening hours",
      phoneLabel: "Phone",
      directionsLabel: "Get directions",
    },
    form: {
      nameLabel: "Full name",
      namePlaceholder: "Your name",
      phoneLabel: "Phone number",
      phonePrefix: "+91",
      phonePlaceholder: "98765 43210",
      treatmentLabel: "Treatment",
      treatmentPlaceholder: "Choose a treatment",
      // Extra option after the services list
      generalOption: { id: "general", title: "Not sure / general check-up" },
      dateLabel: "Preferred date",
      datePlaceholder: "Pick a date",
      timeLabel: "Preferred time",
      // 24-hour times. A slot is only offered on days when at least half of it falls
      // inside `openingHours` (closed days, like Sunday, can't be picked in the calendar at all).
      // TODO: confirm with client
      timeSlots: [
        { id: "morning", label: "Morning", start: "09:30", end: "12:00" },
        { id: "afternoon", label: "Afternoon", start: "12:00", end: "16:00" },
        { id: "evening", label: "Evening", start: "16:00", end: "20:00" },
      ],
      noteLabel: "Anything we should know?",
      noteOptional: "(optional)",
      notePlaceholder: "e.g. tooth pain on the left side, first visit, nervous patient…",
      submitLabel: "Confirm booking on WhatsApp",
      privacy: "Your details are only shared with Dent-O-Care to confirm your visit.",
      // Friendly error messages
      errors: {
        name: "Please enter your name",
        phone: "Please enter a 10-digit mobile number",
        treatment: "Please choose a treatment (or “Not sure”)",
        date: "Please pick a date",
        time: "Please choose a time of day",
        timeUnavailable: "This time isn't available on the chosen day",
        note: "Please keep this under 500 characters",
      },
    },
    // WhatsApp message. Lines with an empty value (e.g. no note) are left out.
    message: {
      intro: "Hello Dent-O-Care, I'd like to book an appointment.",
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

  /* ---------------- Footer ---------------- */
  footer: {
    cta: {
      title: "Ready for a smile you *love*?",
      bookLabel: "Book a visit",
      bookHref: "#booking",
      callLabel: "Call now",
    },
    tagline: "Gentle, honest dental care for the whole family.",
    socialLabel: "Follow Dent-O-Care",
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
    mapTitle: "Map showing the location of Dent-O-Care in Sribhumi",
    directionsLabel: "Get directions",
    copyright: "© {year} Dent-O-Care. All rights reserved.",
    legalLinks: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
    // Credit line on the right of the bottom bar — TODO: set your name/studio and link
    credit: { text: "Designed by Your Studio", url: "https://example.com" },
    medicalNote:
      "Information on this website is for general awareness and is not a substitute for a consultation with a dentist.",
    backToTopLabel: "Back to top",
    wordmark: "Dent-O-Care",
  },

  // Floating WhatsApp button (tablet/desktop)
  quickActions: {
    whatsappMessage: "Hi Dent-O-Care, I'd like to book an appointment.",
    whatsappLabel: "Chat with us",
  },

  /* ---------------- Social links ---------------- */
  // Leave href empty ("") to hide an icon. icon: "instagram" | "facebook" | "youtube" | "maps"
  social: [
    { label: "Instagram", icon: "instagram", href: "https://instagram.com/dentocare" }, // TODO: confirm with client
    { label: "Facebook", icon: "facebook", href: "https://facebook.com/dentocare" }, // TODO: confirm with client
    { label: "YouTube", icon: "youtube", href: "https://youtube.com/@dentocare" }, // TODO: confirm with client
    { label: "Google Maps", icon: "maps", href: "https://g.page/dentocare" }, // TODO: confirm with client
  ],

  /* ---------------- SEO ---------------- */
  seo: {
    // Browser tab + link previews (WhatsApp, Facebook, X)
    title: "Dent-O-Care — Advanced Multi-speciality Dental Clinic in Sribhumi (Karimganj)",
    description:
      "Painless treatments, clear explanations and clean, modern care by Dr. Dibyojyoti Majumder. Near ASTC Complex, Sribhumi. Book on WhatsApp.",
    keywords: [
      "dentist in Sribhumi",
      "dental clinic Sribhumi",
      "teeth whitening Sribhumi",
      "root canal Sribhumi",
      "dental implants Assam",
      "braces and aligners",
      "kids dentist Sribhumi",
    ],
    // Share image: 1200 x 630 JPG, under 300 KB (so WhatsApp shows the preview)
    ogImage: {
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "Dent-O-Care — Smile without the fear. Gentle, painless dental care in Sribhumi",
    },
    locale: "en_IN",
  },
} as const;

export type Site = typeof site;

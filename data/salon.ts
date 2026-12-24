export interface OpeningHoursDay {
  open: string; // "HH:mm" 24-hour IST
  close: string; // "HH:mm" 24-hour IST
  closed?: boolean;
}

export interface SpecialHoursEntry {
  date: string; // "YYYY-MM-DD"
  open?: string;
  close?: string;
  closed?: boolean;
  label?: string;
}

export interface AnnouncementItem {
  id: string;
  text: string;
  accent?: string;
  href?: string;
  action?: "booking" | "wedding" | "whatsapp" | "pricing";
  requiresFirstVisitDiscount?: boolean;
}

export const salonConfig = {
  name: "NAWAB",
  subtitle: "The Grooming House",
  tagline: "Crafted for the Modern Gentleman",
  hindiTagline: "अंदाज़ अपना। पहचान अपनी।",
  romanHindiTagline: "ANDAAZ APNA. PEHCHAAN APNI.",
  description:
    "A luxury Indian men's grooming destination combining traditional barbering craftsmanship with contemporary styling techniques.",

  currency: "INR" as const,
  locale: "en-IN",
  timezone: "Asia/Kolkata",

  // Replace with verified salon contact details before launching.
  phone: "",
  displayPhone: "+91 98XXX XXXXX (Configure in data/salon.ts)",
  whatsapp: "", // International digit-only format, e.g. "919876543210"
  email: "",
  displayEmail: "hello@nawabgrooming.in",

  // Replace with verified salon address before launching.
  address: "",
  locality: "Indiranagar",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "",
  landmark: "Configure exact address & landmark in data/salon.ts",
  parkingInfo: "Confirm valet or street parking policy in data/salon.ts",
  nearestMetro: "",

  // Replace with verified Google Maps & Profile URLs.
  googleMapsEmbed: "",
  googleMapsDirections: "",
  googleReviewsUrl: "",
  googleWriteReviewUrl: "",
  googleRating: null as number | null,
  googleReviewCount: null as number | null,

  // Social profiles (only displayed in production when non-empty).
  instagram: "",
  facebook: "",

  siteUrl: "https://nawab-grooming-house.vercel.app",
  bookingIntervalMinutes: 30,

  openingHours: {
    monday: { open: "10:00", close: "21:00" },
    tuesday: { open: "10:00", close: "21:00" },
    wednesday: { open: "10:00", close: "21:00" },
    thursday: { open: "10:00", close: "21:00" },
    friday: { open: "10:00", close: "21:00" },
    saturday: { open: "09:30", close: "21:30" },
    sunday: { open: "09:30", close: "21:00" },
  } as Record<
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday",
    OpeningHoursDay
  >,

  holidays: [] as string[], // e.g. ["2027-01-26"]
  specialHours: [] as SpecialHoursEntry[],

  taxNote: "Prices shown are sample estimates. Confirm GST applicability with the salon.",
  variablePriceNote:
    "Services marked with '+' are starting prices; final billing depends on hair length, density, or selected product.",
  paymentMethods: "UPI, Cards, and Cash (confirm in salonConfig)",

  firstVisitDiscount: {
    enabled: true,
    percentage: 10,
    label: "Get 10% Off Your First Visit",
  },

  demoMode: true,
  demoNotice:
    "Sample studio data is active for preview. Replace placeholder prices, contact details, images, and reviews in data/salon.ts before launch.",

  announcements: [
    {
      id: "first-visit",
      text: "Get 10% Off Your First Visit",
      accent: "Demo Offer",
      action: "booking",
      requiresFirstVisitDiscount: true,
    },
    {
      id: "wedding",
      text: "Wedding Grooming Packages Now Open for 2026–27",
      accent: "Explore",
      href: "/wedding",
    },
    {
      id: "whatsapp",
      text: "Request Your Preferred Slot on WhatsApp",
      accent: "Book Now",
      action: "whatsapp",
    },
  ] as AnnouncementItem[],

  trustHighlights: [
    {
      id: "stylists",
      title: "Expert Stylists",
      description: "Personalised cuts for your style.",
      icon: "chair" as const,
    },
    {
      id: "products",
      title: "Premium Products",
      description: "Carefully selected grooming essentials.",
      icon: "scissors" as const,
    },
    {
      id: "booking",
      title: "Easy Booking",
      description: "Request your appointment in seconds.",
      icon: "calendar" as const,
    },
    {
      id: "hygiene",
      title: "Hygiene First",
      description: "Clean tools and professional care.",
      icon: "shield" as const,
    },
  ],
};

export type SalonConfig = typeof salonConfig;

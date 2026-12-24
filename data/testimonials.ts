export interface TestimonialItem {
  id: string;
  name: string;
  service: string;
  rating: number;
  text: string;
  source: string;
  date: string;
  isSample: boolean;
}

/**
 * Sample testimonials shown only when salonConfig.demoMode is true.
 * Replace with genuine, authorised customer reviews before launching.
 */
export const testimonials: TestimonialItem[] = [
  {
    id: "sample-1",
    name: "Vikram R. (Sample)",
    service: "The Signature Package",
    rating: 5,
    text: "Sample review placeholder — calm atmosphere, unhurried consultation, and genuinely thoughtful attention to detail on both hair and beard.",
    source: "Sample Google Review",
    date: "Demo Preview",
    isSample: true,
  },
  {
    id: "sample-2",
    name: "Siddharth M. (Sample)",
    service: "The Royal Groom",
    rating: 5,
    text: "Sample review placeholder — replace this entry with an authorised client testimonial and real Google Business Profile link before launch.",
    source: "Sample Google Review",
    date: "Demo Preview",
    isSample: true,
  },
  {
    id: "sample-3",
    name: "Aditya K. (Sample)",
    service: "Low Taper Fade & Hair Spa",
    rating: 5,
    text: "Sample review placeholder — clean stations, transparent pricing, and a relaxing head massage without any rushed upselling.",
    source: "Sample Google Review",
    date: "Demo Preview",
    isSample: true,
  },
];

export interface OfferItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  enabled: boolean;
  isDemo: boolean;
}

export const offers: OfferItem[] = [
  {
    id: "first-visit",
    title: "10% Off Your First Visit",
    subtitle: "Welcome Offer",
    badge: "Sample Offer",
    description:
      "Enjoy 10% off your first grooming session when configured active in salonConfig. Valid on standard hair and beard services.",
    enabled: true,
    isDemo: true,
  },
  {
    id: "wedding-group",
    title: "Groom + Best Men Group Scheduling",
    subtitle: "Wedding Season",
    badge: "Enquire",
    description:
      "Dedicated sequential appointments arranged for grooms, fathers, and groomsmen ahead of wedding ceremonies.",
    enabled: true,
    isDemo: true,
  },
];

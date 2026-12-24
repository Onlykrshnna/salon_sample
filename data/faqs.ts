export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    id: "booking-needed",
    question: "Do I need to book an appointment?",
    answer:
      "Booking a preferred slot through WhatsApp helps us reserve unhurried time with your chosen stylist, especially on weekends and evenings.",
  },
  {
    id: "walk-ins",
    question: "Are walk-ins accepted?",
    answer:
      "Yes, walk-in guests are welcomed based on chair availability. For wedding packages or weekend visits, we recommend requesting a time in advance.",
  },
  {
    id: "choose-stylist",
    question: "Can I choose my preferred stylist?",
    answer:
      "Absolutely. You can select any available stylist during booking or choose 'Any Available Stylist' for the earliest convenient slot.",
  },
  {
    id: "wedding-packages",
    question: "Do you offer grooming packages for weddings?",
    answer:
      "Yes, we offer tailored wedding grooming journeys covering pre-wedding haircuts, beard sculpting, skincare, and ceremony-day styling. Use our Wedding Planner to request a custom schedule.",
  },
  {
    id: "haircut-duration",
    question: "How long does a haircut take?",
    answer:
      "A Classic Haircut typically takes around 30 minutes, while a Premium Haircut or Skin Fade takes approximately 40 minutes including consultation and finishing.",
  },
  {
    id: "payments",
    question: "What payment methods do you accept?",
    answer:
      "Payment policies can be updated in data/salon.ts. Typically salons support UPI, debit/credit cards, and cash at the front desk.",
  },
  {
    id: "reschedule",
    question: "Can I reschedule my appointment?",
    answer:
      "Yes, simply reply to your WhatsApp booking thread to request a new date or time. Policy specifics can be tailored by the salon owner in data/salon.ts.",
  },
  {
    id: "kids",
    question: "Do you offer haircuts for children?",
    answer:
      "Yes, we offer calm, patient Kids Haircuts for young gentlemen in a comfortable setting.",
  },
  {
    id: "pricing-final",
    question: "Are the displayed prices final?",
    answer:
      "Fixed-price services are shown directly, while treatments marked with '+' (such as Hair Spa, Colour, or Keratin) indicate starting estimates that depend on hair length and density. Please confirm GST applicability with the salon.",
  },
  {
    id: "parking",
    question: "Is parking available?",
    answer:
      "Parking availability depends on the configured salon location. Update parkingInfo and nearestMetro in data/salon.ts with verified details.",
  },
];

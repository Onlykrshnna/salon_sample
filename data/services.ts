export type ServiceCategory =
  | "hair"
  | "beard"
  | "skin"
  | "treatments"
  | "colour"
  | "combos"
  | "wedding";

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  priceType: "fixed" | "starting";
  durationMinutes: number;
  shortDescription: string;
  description: string;
  included: string[];
  recommendedAddOns?: string[];
  image?: string;
  featured?: boolean;
  /** IDs of individual services included inside this combo/package (for overlap & savings calculation). */
  includesServiceIds?: string[];
  isPackage?: boolean;
}

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: string }[] = [
  { id: "hair", label: "Hair" },
  { id: "beard", label: "Beard" },
  { id: "skin", label: "Skin" },
  { id: "treatments", label: "Hair Treatments" },
  { id: "colour", label: "Colour" },
  { id: "combos", label: "Combos" },
  { id: "wedding", label: "Wedding" },
];

export const services: ServiceItem[] = [
  // HAIR
  {
    id: "classic-haircut",
    name: "Classic Haircut",
    category: "hair",
    price: 299,
    priceType: "fixed",
    durationMinutes: 30,
    shortDescription: "Timeless scissor-and-clipper precision tailored to your head shape.",
    description:
      "A clean, considered consultation followed by precision scissor-over-comb work, neckline detailing, light wash, and matte styling finish.",
    included: [
      "Personal style consultation",
      "Precision scissor & clipper cut",
      "Neckline & ear detailing",
      "Finishing product & styling",
    ],
    recommendedAddOns: ["beard-trim", "hair-wash-styling", "head-massage"],
    image: "/images/service-haircut.jpg",
    featured: true,
  },
  {
    id: "premium-haircut",
    name: "Premium Haircut",
    category: "hair",
    price: 449,
    priceType: "fixed",
    durationMinutes: 40,
    shortDescription: "Detailed consultation, precision cut, invigorating wash & finish.",
    description:
      "Our signature haircut experience featuring extended consultation for face shape and growth pattern, bespoke layering or taper work, relaxing shampoo, and styled finish.",
    included: [
      "Extended style & texture consultation",
      "Bespoke scissor & taper work",
      "Invigorating shampoo & scalp rinse",
      "Blow-dry & premium styling finish",
    ],
    recommendedAddOns: ["beard-sculpting", "d-tan-treatment", "head-oil-massage"],
    image: "/images/service-haircut.jpg",
  },
  {
    id: "skin-fade",
    name: "Skin Fade",
    category: "hair",
    price: 399,
    priceType: "fixed",
    durationMinutes: 40,
    shortDescription: "Seamless low, mid, or high skin transition with razor-crisp edges.",
    description:
      "Engineered graduation blending seamlessly down to skin with foil finishing, sharp contour lines, and balanced top texturising.",
    included: [
      "Low, mid, or high fade mapping",
      "Seamless clipper & foil blending",
      "Top layering & texture work",
      "Cooling finish & styling",
    ],
    recommendedAddOns: ["beard-sculpting", "hair-wash-styling"],
    image: "/images/hero-mobile.jpg",
  },
  {
    id: "hair-wash-styling",
    name: "Hair Wash & Styling",
    category: "hair",
    price: 149,
    priceType: "fixed",
    durationMinutes: 15,
    shortDescription: "Refreshing cleanse, scalp rinse, blow-dry, and event-ready finish.",
    description:
      "Ideal before meetings, dinners, or celebrations. Includes a gentle cleansing wash, conditioning rinse, directional blow-dry, and natural-hold product.",
    included: ["Cleansing wash", "Scalp rinse", "Directional blow-dry & finish"],
  },
  {
    id: "kids-haircut",
    name: "Kids Haircut",
    category: "hair",
    price: 249,
    priceType: "fixed",
    durationMinutes: 25,
    shortDescription: "Patient, comfortable styling for young gentlemen under 12.",
    description:
      "A calm, unhurried haircut crafted with care so younger guests leave feeling sharp and comfortable.",
    included: ["Gentle consultation", "Neat scissor or clipper cut", "Light styling finish"],
    image: "/images/service-kids.jpg",
    featured: true,
  },
  {
    id: "head-massage",
    name: "Head Massage",
    category: "hair",
    price: 249,
    priceType: "fixed",
    durationMinutes: 20,
    shortDescription: "Traditional pressure-point relaxation for scalp, neck, and shoulders.",
    description:
      "Inspired by classic Indian champi technique, relieving daily tension across the temples, crown, and upper shoulders.",
    included: ["Temple & scalp pressure work", "Neck & shoulder release", "Warm towel wipe"],
  },

  // BEARD
  {
    id: "beard-trim",
    name: "Beard Trim",
    category: "beard",
    price: 149,
    priceType: "fixed",
    durationMinutes: 15,
    shortDescription: "Balanced length maintenance with clean cheek and neckline shaping.",
    description:
      "Quick, exact maintenance keeping your beard proportioned, tidy, and conditioned between full sculpting visits.",
    included: ["Length balancing", "Cheek & neck clean-up", "Beard oil finish"],
  },
  {
    id: "beard-sculpting",
    name: "Beard Sculpting",
    category: "beard",
    price: 199,
    priceType: "fixed",
    durationMinutes: 20,
    shortDescription: "Architectural beard shaping with straight-razor precision lines.",
    description:
      "Full jawline contouring, symmetrical fading into sideburns, hot towel prep, straight-razor line work, and soothing balm.",
    included: [
      "Jawline symmetry shaping",
      "Sideburn taper integration",
      "Straight-razor cheek & neck lines",
      "Soothing aftershave balm & oil",
    ],
    recommendedAddOns: ["classic-haircut", "luxury-hot-towel-shave", "d-tan-treatment"],
    image: "/images/service-beard.jpg",
    featured: true,
  },
  {
    id: "classic-clean-shave",
    name: "Classic Clean Shave",
    category: "beard",
    price: 149,
    priceType: "fixed",
    durationMinutes: 20,
    shortDescription: "Smooth traditional wet shave with rich lather and calming tonic.",
    description:
      "A close, comfortable shave performed with fine badger lather, fresh blade discipline, and a cooling post-shave ritual.",
    included: ["Rich lather prep", "Precision wet shave", "Cooling alum & balm finish"],
  },
  {
    id: "luxury-hot-towel-shave",
    name: "Luxury Hot Towel Shave",
    category: "beard",
    price: 349,
    priceType: "fixed",
    durationMinutes: 30,
    shortDescription: "Multi-towel steam ritual, aromatic oil, double-pass shave & balm.",
    description:
      "An unhurried barbershop classic combining essential-oil steamed towels, pre-shave oil, double-pass precision shave, cold towel seal, and soothing massage.",
    included: [
      "Aromatic hot towel steam",
      "Pre-shave softening oil",
      "Two-pass straight-razor shave",
      "Cold towel pore seal & facial balm",
    ],
    image: "/images/service-facial.jpg",
  },
  {
    id: "beard-colour",
    name: "Beard Colour",
    category: "beard",
    price: 399,
    priceType: "fixed",
    durationMinutes: 30,
    shortDescription: "Subtle natural-tone coverage designed specifically for facial hair.",
    description:
      "Ammonia-free natural tinting matched carefully to your hair shade to blend greys evenly without harshness.",
    included: ["Shade matching", "Gentle beard tint application", "Conditioning rinse"],
  },

  // SKIN
  {
    id: "d-tan-treatment",
    name: "D-Tan Treatment",
    category: "skin",
    price: 499,
    priceType: "fixed",
    durationMinutes: 30,
    shortDescription: "Targeted sun-tan removal to restore even, refreshed skin tone.",
    description:
      "Gentle exfoliating cleanse and botanical de-tan mask formulated for Indian skin exposed to sun and city pollution.",
    included: ["Deep pore cleanse", "De-tan mask application", "Cold compress & SPF finish"],
  },
  {
    id: "face-cleanup",
    name: "Face Cleanup",
    category: "skin",
    price: 599,
    priceType: "fixed",
    durationMinutes: 40,
    shortDescription: "Purifying cleanse, steam exfoliation, blackhead care & hydration.",
    description:
      "A clean monthly skin reset tailored for men to clear congestion, calm redness, and restore healthy texture.",
    included: ["Cleansing & mild exfoliation", "Warm steam & extraction", "Soothing hydrating mask"],
  },
  {
    id: "premium-facial",
    name: "Premium Facial",
    category: "skin",
    price: 999,
    priceType: "fixed",
    durationMinutes: 60,
    shortDescription: "Restorative multi-step facial for clarity, hydration, and glow.",
    description:
      "Bespoke skincare ritual addressing dullness, fatigue, and dehydration with lymphatic massage, targeted serums, and mineral mask.",
    included: [
      "Skin analysis & deep cleanse",
      "Exfoliation & steam therapy",
      "Relaxing facial & neck massage",
      "Targeted serum & mineral mask",
    ],
    image: "/images/service-facial.jpg",
    featured: true,
  },
  {
    id: "luxury-facial",
    name: "Luxury Facial",
    category: "skin",
    price: 1499,
    priceType: "fixed",
    durationMinutes: 75,
    shortDescription: "Our signature brightening & revitalising ceremony for peak radiance.",
    description:
      "Ideal prior to weddings and landmark events. Combines botanical actives, deep hydration infusion, extended massage, and firming mask.",
    included: [
      "Detailed skin consultation",
      "Multi-stage botanical brightening",
      "Extended pressure-point massage",
      "Hydro-gel mask & barrier lock",
    ],
    image: "/images/service-facial.jpg",
  },

  // HAIR TREATMENTS
  {
    id: "hair-spa",
    name: "Hair Spa",
    category: "treatments",
    price: 699,
    priceType: "starting",
    durationMinutes: 45,
    shortDescription: "Nourishing mask, aromatic steam & deep scalp revival ritual.",
    description:
      "Restores moisture, softens coarse texture, and refreshes tired scalps using salon-grade conditioning creams and warm steam.",
    included: [
      "Purifying shampoo cleanse",
      "Nourishing hair mask application",
      "Steam absorption & scalp massage",
      "Cool rinse & blow-dry finish",
    ],
    recommendedAddOns: ["head-oil-massage", "premium-haircut"],
    image: "/images/service-spa.jpg",
    featured: true,
  },
  {
    id: "head-oil-massage",
    name: "Head Oil Massage",
    category: "treatments",
    price: 299,
    priceType: "fixed",
    durationMinutes: 25,
    shortDescription: "Warm herbal oil champi for deep stress relief and nourishment.",
    description:
      "Slow, rhythmic massage with warmed nourishing oil chosen for scalp comfort, concluding with a steamed towel wrap.",
    included: ["Warmed oil selection", "20-minute champi massage", "Hot towel wrap"],
    image: "/images/service-spa.jpg",
  },
  {
    id: "conditioning-treatment",
    name: "Conditioning Treatment",
    category: "treatments",
    price: 499,
    priceType: "starting",
    durationMinutes: 30,
    shortDescription: "Intensive moisture & frizz control tailored to hair texture.",
    description:
      "Quick restorative boost for dry, sun-stressed, or chemically treated hair to bring back natural shine and manageability.",
    included: ["Texture assessment", "Deep conditioning infusion", "Gentle finish"],
  },
  {
    id: "keratin-treatment",
    name: "Keratin Treatment",
    category: "treatments",
    price: 2499,
    priceType: "starting",
    durationMinutes: 120,
    shortDescription: "Long-lasting smoothing treatment for effortless daily styling.",
    description:
      "Reduces frizz and softens stubborn curls while retaining natural movement. Final price depends on hair length and density.",
    included: [
      "Clarifying prep wash",
      "Keratin formulation application",
      "Thermal sealing & finish",
      "Aftercare guidance",
    ],
  },

  // COLOUR
  {
    id: "root-touch-up",
    name: "Root Touch-Up",
    category: "colour",
    price: 499,
    priceType: "starting",
    durationMinutes: 40,
    shortDescription: "Seamless grey blending at the roots for natural continuity.",
    description:
      "Low-ammonia shade matching designed to blend visible roots cleanly with your existing hair colour.",
    included: ["Tone consultation", "Targeted root application", "Rinse & conditioning"],
    image: "/images/service-colour.jpg",
  },
  {
    id: "global-hair-colour",
    name: "Global Hair Colour",
    category: "colour",
    price: 999,
    priceType: "starting",
    durationMinutes: 75,
    shortDescription: "Full-head natural or contemporary colour with glossy finish.",
    description:
      "Uniform, rich colour from root to tip using gentle salon formulations tailored to complement Indian skin undertones.",
    included: [
      "Skin-tone colour consultation",
      "Full-head precision application",
      "Colour-safe wash & mask",
      "Styled finish",
    ],
    image: "/images/service-colour.jpg",
    featured: true,
  },
  {
    id: "highlights",
    name: "Highlights",
    category: "colour",
    price: 1499,
    priceType: "starting",
    durationMinutes: 90,
    shortDescription: "Subtle dimensional streaks crafted for modern depth and texture.",
    description:
      "Hand-placed foil highlights or textured tips tailored from understated caramel warmth to subtle ash dimension.",
    included: [
      "Placement & tone design",
      "Precision foil lightening & toning",
      "Bond-care mask & styling",
    ],
    image: "/images/service-colour.jpg",
  },

  // COMBOS
  {
    id: "combo-essential",
    name: "The Essential",
    category: "combos",
    price: 399,
    priceType: "fixed",
    durationMinutes: 45,
    shortDescription: "Classic Haircut + Beard Trim — crisp everyday upkeep.",
    description:
      "Our streamlined grooming pairing designed to keep your hair and beard sharp in a single relaxed visit.",
    included: ["Classic Haircut", "Beard Trim", "Finishing product & styling"],
    includesServiceIds: ["classic-haircut", "beard-trim"],
    isPackage: true,
  },
  {
    id: "combo-signature",
    name: "The Signature",
    category: "combos",
    price: 699,
    priceType: "fixed",
    durationMinutes: 75,
    shortDescription: "Premium Haircut + Beard Sculpting + Hair Wash & Styling.",
    description:
      "A complete personal refresh balancing bespoke hair architecture with straight-razor beard precision and a clean blow-dry finish.",
    included: ["Premium Haircut", "Beard Sculpting", "Hair Wash & Styling"],
    includesServiceIds: ["premium-haircut", "beard-sculpting", "hair-wash-styling"],
    isPackage: true,
  },
  {
    id: "combo-royal",
    name: "The Royal Experience",
    category: "combos",
    price: 1999,
    priceType: "starting",
    durationMinutes: 165,
    shortDescription: "Premium Haircut + Beard Sculpting + Hair Spa + Premium Facial.",
    description:
      "Our flagship head-to-skin indulgence crafted for milestones, celebrations, or a thorough monthly restoration.",
    included: [
      "Premium Haircut",
      "Beard Sculpting",
      "Hair Spa (starting tier)",
      "Premium Facial",
    ],
    includesServiceIds: ["premium-haircut", "beard-sculpting", "hair-spa", "premium-facial"],
    isPackage: true,
  },

  // WEDDING
  {
    id: "wedding-essential",
    name: "The Groom Essential",
    category: "wedding",
    price: 2499,
    priceType: "starting",
    durationMinutes: 180,
    shortDescription: "Pre-wedding haircut, beard sculpting, D-Tan & refreshing facial.",
    description:
      "A refined two-session grooming preparation ensuring clean camera-ready lines and even, hydrated skin for your ceremony.",
    included: [
      "Groom consultation & haircut trial",
      "Wedding-week Premium Haircut",
      "Beard Sculpting / Luxury Hot Towel Shave",
      "D-Tan Treatment & Face Cleanup",
      "Event-day Hair Wash & Styling",
    ],
    image: "/images/wedding-groom.jpg",
    isPackage: true,
  },
  {
    id: "wedding-royal",
    name: "The Royal Groom",
    category: "wedding",
    price: 4999,
    priceType: "starting",
    durationMinutes: 270,
    shortDescription: "Complete pre-wedding ritual across sangeet, haldi & ceremony.",
    description:
      "Scheduled across 2–3 curated appointments with dedicated senior styling, skin brightening, hair spa, and ceremony finishing.",
    included: [
      "Dedicated senior stylist consultation",
      "Premium Haircut & event-day touch-up",
      "Beard Sculpting & Hot Towel ritual",
      "Hair Spa & Head Oil Massage",
      "Premium Facial & D-Tan Treatment",
      "Reception Hair Wash & Styling",
    ],
    image: "/images/wedding-groom.jpg",
    isPackage: true,
  },
  {
    id: "wedding-maharaja",
    name: "The Maharaja Experience",
    category: "wedding",
    price: 8999,
    priceType: "starting",
    durationMinutes: 360,
    shortDescription: "Bespoke multi-visit grooming journey for the groom.",
    description:
      "Our most comprehensive bridal-week preparation covering skin clarity, hair conditioning, custom colour blending if desired, and private styling sessions.",
    included: [
      "4-week personalised grooming calendar",
      "Haircut, texture design & pre-event touch-ups",
      "Two Beard Sculpting or Luxury Shave rituals",
      "Luxury Facial, Face Cleanup & D-Tan",
      "Keratin / Conditioning & Hair Spa care",
      "Optional Root Touch-Up / Beard Colour",
      "Priority event-day grooming slot",
    ],
    image: "/images/wedding-groom.jpg",
    isPackage: true,
  },
];

export const featuredServices = services.filter((s) => s.featured);

export function getServiceById(id: string): ServiceItem | undefined {
  return services.find((s) => s.id === id);
}

export function getServicesByCategory(category: ServiceCategory): ServiceItem[] {
  return services.filter((s) => s.category === category);
}

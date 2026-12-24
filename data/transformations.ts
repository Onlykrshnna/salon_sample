export type TransformationCategory =
  | "All"
  | "Taper Fade"
  | "Textured Crop"
  | "Beard Makeover"
  | "Long Hair Styling"
  | "Hair Colour"
  | "Groom Makeover";

export interface TransformationItem {
  id: string;
  title: string;
  category: Exclude<TransformationCategory, "All">;
  beforeImage: string;
  afterImage: string;
  /** True when demo mode displays tonal/framing preview of the same editorial photo (until matched client photos are supplied). */
  useDemoBeforeTreatment?: boolean;
  servicesPerformed: string[];
  serviceIds: string[];
  durationMinutes: number;
  startingPrice: number;
  stylistId?: string;
  stylistName?: string;
  description: string;
  isDemoInspiration: boolean;
}

export const TRANSFORMATION_CATEGORIES: TransformationCategory[] = [
  "All",
  "Taper Fade",
  "Textured Crop",
  "Beard Makeover",
  "Long Hair Styling",
  "Hair Colour",
  "Groom Makeover",
];

export const transformations: TransformationItem[] = [
  {
    id: "modern-taper",
    title: "The Modern Taper",
    category: "Taper Fade",
    beforeImage: "/images/hero-mobile.jpg",
    afterImage: "/images/hero-mobile.jpg",
    useDemoBeforeTreatment: true,
    servicesPerformed: ["Low Taper Fade", "Beard Sculpting", "Hair Wash & Styling"],
    serviceIds: ["skin-fade", "beard-sculpting", "hair-wash-styling"],
    durationMinutes: 50,
    startingPrice: 449,
    stylistId: "arjun-verma",
    stylistName: "Arjun Verma",
    description:
      "Clean low taper around the temples and nape paired with a crisp neckline and softly textured top for effortless weekday styling.",
    isDemoInspiration: true,
  },
  {
    id: "sculpted-beard-refresh",
    title: "The Sharp Beard & Crop",
    category: "Beard Makeover",
    beforeImage: "/images/service-colour.jpg",
    afterImage: "/images/service-colour.jpg",
    useDemoBeforeTreatment: true,
    servicesPerformed: ["Classic Haircut", "Beard Sculpting", "Hot Towel Finish"],
    serviceIds: ["classic-haircut", "beard-sculpting"],
    durationMinutes: 50,
    startingPrice: 498,
    stylistId: "kabir-sethi",
    stylistName: "Kabir Sethi",
    description:
      "Overgrown bulk reduced into a defined jawline frame with razor-sharp cheek lines and a neat, natural cropped silhouette.",
    isDemoInspiration: true,
  },
  {
    id: "wedding-groom-edit",
    title: "The Heritage Groom",
    category: "Groom Makeover",
    beforeImage: "/images/wedding-groom.jpg",
    afterImage: "/images/wedding-groom.jpg",
    useDemoBeforeTreatment: true,
    servicesPerformed: ["Premium Haircut", "Beard Sculpting", "D-Tan & Facial"],
    serviceIds: ["wedding-essential"],
    durationMinutes: 120,
    startingPrice: 2499,
    stylistId: "rohan-deshmukh",
    stylistName: "Rohan Deshmukh",
    description:
      "Balanced ceremony-ready refinement crafted to stay sharp under warm wedding lights and photography.",
    isDemoInspiration: true,
  },
  {
    id: "classic-scissor-edit",
    title: "Classic Scissor Precision",
    category: "Textured Crop",
    beforeImage: "/images/service-haircut.jpg",
    afterImage: "/images/service-haircut.jpg",
    useDemoBeforeTreatment: true,
    servicesPerformed: ["Premium Haircut", "Hair Wash & Styling"],
    serviceIds: ["premium-haircut", "hair-wash-styling"],
    durationMinutes: 55,
    startingPrice: 598,
    stylistId: "arjun-verma",
    stylistName: "Arjun Verma",
    description:
      "Textured scissor layering engineered to hold its shape naturally as it grows out across four to five weeks.",
    isDemoInspiration: true,
  },
];

export interface StylistProfile {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialities: string[];
  techniques: string[];
  bio: string;
  image: string;
  availabilityNote: string;
  portfolioImages: string[];
  isDemo: boolean;
}

export const stylists: StylistProfile[] = [
  {
    id: "arjun-verma",
    name: "Arjun Verma",
    role: "Master Barber & Creative Lead",
    experience: "Sample Profile · 10+ yrs",
    specialities: ["Fade Specialist", "Classic Scissor Cuts", "Wedding Grooming"],
    techniques: ["Scissor-over-comb architecture", "Low & mid skin fades", "Face-shape balancing"],
    bio: "Known for calm precision and balanced silhouettes that grow out gracefully weeks after leaving the chair.",
    image: "/images/stylist-1.jpg",
    availabilityNote: "Tuesday – Sunday",
    portfolioImages: ["/images/service-haircut.jpg", "/images/hero-mobile.jpg"],
    isDemo: true,
  },
  {
    id: "kabir-sethi",
    name: "Kabir Sethi",
    role: "Beard Architect & Fade Artist",
    experience: "Sample Profile · 7+ yrs",
    specialities: ["Beard Sculpting", "Luxury Shaves", "Textured Crops"],
    techniques: ["Straight-razor contour mapping", "Foil skin blending", "Hot towel rituals"],
    bio: "Specialises in crisp beard symmetry, tapered sideburns, and clean everyday textures suited to Indian facial structures.",
    image: "/images/service-colour.jpg",
    availabilityNote: "Monday – Saturday",
    portfolioImages: ["/images/service-beard.jpg", "/images/hero-desktop.jpg"],
    isDemo: true,
  },
  {
    id: "rohan-deshmukh",
    name: "Rohan Deshmukh",
    role: "Wedding & Grooming Specialist",
    experience: "Sample Profile · 9+ yrs",
    specialities: ["Wedding Grooming", "Hair Styling", "Skin Rituals"],
    techniques: ["Multi-event groom planning", "Natural camera-ready styling", "Botanical facial care"],
    bio: "Guides grooms from early skin prep and hair shaping to understated, confident styling for every wedding function.",
    image: "/images/wedding-groom.jpg",
    availabilityNote: "Wednesday – Sunday",
    portfolioImages: ["/images/wedding-groom.jpg", "/images/service-facial.jpg"],
    isDemo: true,
  },
  {
    id: "dev-malhotra",
    name: "Dev Malhotra",
    role: "Colour & Texture Stylist",
    experience: "Sample Profile · 6+ yrs",
    specialities: ["Hair Colour", "Hair Spa", "Layered Styling"],
    techniques: ["Ammonia-free grey blending", "Subtle tonal highlights", "Curl & wave layering"],
    bio: "Crafts natural-looking dimension, healthy keratin smoothing, and easy-to-maintain shapes tailored to warm Indian skin tones.",
    image: "/images/service-beard.jpg",
    availabilityNote: "Monday – Sunday (Thu off)",
    portfolioImages: ["/images/service-colour.jpg", "/images/service-spa.jpg"],
    isDemo: true,
  },
];

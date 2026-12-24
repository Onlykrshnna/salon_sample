export type FaceShape =
  | "oval"
  | "round"
  | "square"
  | "heart"
  | "diamond"
  | "oblong"
  | "unsure";

export type HairType = "straight" | "wavy" | "curly" | "coily";
export type HairDensity = "fine" | "medium" | "thick" | "unsure";
export type PreferredLength = "short" | "medium" | "long" | "open";
export type StylingTime = "under-5" | "5-10" | "10-20" | "detailed";
export type Aesthetic =
  | "professional"
  | "minimal"
  | "trendy"
  | "classic"
  | "bold"
  | "wedding";

export interface QuizAnswers {
  faceShape: FaceShape;
  hairType: HairType;
  density: HairDensity;
  length: PreferredLength;
  stylingTime: StylingTime;
  aesthetic: Aesthetic;
}

export interface HairstyleRecommendation {
  id: string;
  name: string;
  image: string;
  summary: string;
  whyItSuits: string;
  maintenance: "Low" | "Low–Medium" | "Medium" | "High";
  stylingTimeLabel: string;
  maintenanceInterval: string;
  productCategory: string;
  stylingTip: string;
  suggestedServiceId: string;
  suggestedServiceName: string;
  estimatedPrice: number;
  faceShapes: FaceShape[];
  hairTypes: HairType[];
  densities: HairDensity[];
  lengths: PreferredLength[];
  stylingTimes: StylingTime[];
  aesthetics: Aesthetic[];
}

export const hairstyleRecommendations: HairstyleRecommendation[] = [
  {
    id: "low-taper-fade",
    name: "Low Taper Fade",
    image: "/images/hero-mobile.jpg",
    summary: "Subtle gradual taper at the temples and nape with natural length on top.",
    whyItSuits:
      "Flatters most face shapes by keeping the silhouette clean around the ears while preserving versatile volume on top.",
    maintenance: "Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 2–3 weeks",
    productCategory: "Matte Clay or Light Paste",
    stylingTip: "Blow-dry slightly forward or back, then work a pea-sized amount of matte clay from crown to fringe.",
    suggestedServiceId: "skin-fade",
    suggestedServiceName: "Skin Fade",
    estimatedPrice: 399,
    faceShapes: ["oval", "square", "round", "diamond", "unsure"],
    hairTypes: ["straight", "wavy", "curly"],
    densities: ["medium", "thick", "unsure"],
    lengths: ["short", "medium", "open"],
    stylingTimes: ["under-5", "5-10", "10-20"],
    aesthetics: ["minimal", "trendy", "professional", "wedding"],
  },
  {
    id: "textured-french-crop",
    name: "Textured French Crop",
    image: "/images/service-haircut.jpg",
    summary: "Short choppy layers on top with a clean blunt fringe and tight sides.",
    whyItSuits:
      "Adds modern definition and effortless structure, particularly helpful if you prefer a sharp look with minimal morning styling.",
    maintenance: "Low–Medium",
    stylingTimeLabel: "Under 5 minutes",
    maintenanceInterval: "Every 3 weeks",
    productCategory: "Sea Salt Spray or Texture Powder",
    stylingTip: "Mist damp hair lightly, push forward with fingers, and let dry naturally for matte separation.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oval", "heart", "oblong", "square", "unsure"],
    hairTypes: ["straight", "wavy"],
    densities: ["fine", "medium", "thick"],
    lengths: ["short", "open"],
    stylingTimes: ["under-5", "5-10"],
    aesthetics: ["trendy", "minimal", "bold"],
  },
  {
    id: "classic-side-part",
    name: "Classic Side Part",
    image: "/images/stylist-1.jpg",
    summary: "Timeless executive parting with neat scissor-tapered sides.",
    whyItSuits:
      "Frames facial symmetry with understated polish, transitioning seamlessly from boardroom meetings to family celebrations.",
    maintenance: "Low–Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 3–4 weeks",
    productCategory: "Cream Pomade (Low Shine)",
    stylingTip: "Part while damp using a fine comb and lightly brush across the crown for soft controlled hold.",
    suggestedServiceId: "classic-haircut",
    suggestedServiceName: "Classic Haircut",
    estimatedPrice: 299,
    faceShapes: ["oval", "square", "round", "diamond", "unsure"],
    hairTypes: ["straight", "wavy"],
    densities: ["fine", "medium", "thick", "unsure"],
    lengths: ["short", "medium", "open"],
    stylingTimes: ["under-5", "5-10"],
    aesthetics: ["professional", "classic", "wedding", "minimal"],
  },
  {
    id: "ivy-league",
    name: "Ivy League",
    image: "/images/service-haircut.jpg",
    summary: "Slightly longer crew cut that parts neatly at the front.",
    whyItSuits:
      "Balances structure with approachability—neat enough for formal settings while staying crisp in warm Indian weather.",
    maintenance: "Low",
    stylingTimeLabel: "Under 5 minutes",
    maintenanceInterval: "Every 3–4 weeks",
    productCategory: "Light Grooming Cream",
    stylingTip: "Run a touch of cream through towel-dried hair and lift the front slightly off the forehead.",
    suggestedServiceId: "classic-haircut",
    suggestedServiceName: "Classic Haircut",
    estimatedPrice: 299,
    faceShapes: ["oval", "square", "round", "oblong", "unsure"],
    hairTypes: ["straight", "wavy"],
    densities: ["fine", "medium", "thick"],
    lengths: ["short", "open"],
    stylingTimes: ["under-5", "5-10"],
    aesthetics: ["professional", "classic", "minimal"],
  },
  {
    id: "modern-quiff",
    name: "Modern Quiff",
    image: "/images/wedding-groom.jpg",
    summary: "Lifted textured front paired with cleanly tapered or faded sides.",
    whyItSuits:
      "Creates subtle vertical height and confident dimension—especially flattering for round or balanced faces.",
    maintenance: "Medium",
    stylingTimeLabel: "10–20 minutes",
    maintenanceInterval: "Every 3 weeks",
    productCategory: "Volumising Pre-styler & Matte Paste",
    stylingTip: "Blow-dry the front upward with a round brush before locking texture with matte paste.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["round", "oval", "square", "diamond"],
    hairTypes: ["straight", "wavy"],
    densities: ["medium", "thick"],
    lengths: ["medium", "open"],
    stylingTimes: ["10-20", "detailed", "5-10"],
    aesthetics: ["trendy", "wedding", "bold", "professional"],
  },
  {
    id: "crew-cut",
    name: "Crew Cut",
    image: "/images/hero-mobile.jpg",
    summary: "Clean, athletic short cut tapered tightly along the sides.",
    whyItSuits:
      "Highlights strong facial features with almost zero daily effort and breathable comfort year-round.",
    maintenance: "Low",
    stylingTimeLabel: "Under 5 minutes",
    maintenanceInterval: "Every 2–3 weeks",
    productCategory: "Optional Matte Balm",
    stylingTip: "Quick towel-dry and light fingertip styling is usually all you need.",
    suggestedServiceId: "classic-haircut",
    suggestedServiceName: "Classic Haircut",
    estimatedPrice: 299,
    faceShapes: ["oval", "square", "heart", "diamond", "unsure"],
    hairTypes: ["straight", "wavy", "curly", "coily"],
    densities: ["fine", "medium", "thick", "unsure"],
    lengths: ["short"],
    stylingTimes: ["under-5"],
    aesthetics: ["minimal", "professional", "classic"],
  },
  {
    id: "buzz-cut",
    name: "Precision Buzz Cut",
    image: "/images/service-beard.jpg",
    summary: "Uniform close-cropped finish sharpened with a crisp temple taper.",
    whyItSuits:
      "Clean, bold, and effortlessly confident—especially striking paired with a sculpted beard.",
    maintenance: "Low",
    stylingTimeLabel: "Under 5 minutes",
    maintenanceInterval: "Every 2 weeks",
    productCategory: "Hydrating Scalp Mist",
    stylingTip: "Keep the beard edges sharp and moisturise the scalp regularly for a refined finish.",
    suggestedServiceId: "skin-fade",
    suggestedServiceName: "Skin Fade",
    estimatedPrice: 399,
    faceShapes: ["oval", "square", "diamond"],
    hairTypes: ["straight", "wavy", "curly", "coily"],
    densities: ["fine", "medium", "thick", "unsure"],
    lengths: ["short"],
    stylingTimes: ["under-5"],
    aesthetics: ["bold", "minimal"],
  },
  {
    id: "messy-fringe",
    name: "Messy Textured Fringe",
    image: "/images/service-colour.jpg",
    summary: "Soft forward-falling layers with relaxed natural movement.",
    whyItSuits:
      "Balances longer foreheads and softens angular features while keeping a youthful, modern vibe.",
    maintenance: "Low–Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 4 weeks",
    productCategory: "Sea Salt Spray & Matte Cream",
    stylingTip: "Scrunch gently with fingertips while drying to bring out natural bends.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oblong", "heart", "oval", "diamond"],
    hairTypes: ["wavy", "curly", "straight"],
    densities: ["medium", "thick", "unsure"],
    lengths: ["medium", "open"],
    stylingTimes: ["5-10", "10-20"],
    aesthetics: ["trendy", "bold"],
  },
  {
    id: "mid-fade",
    name: "Mid Fade",
    image: "/images/hero-mobile.jpg",
    summary: "Balanced contrast fade positioned halfway up the temple.",
    whyItSuits:
      "Gives sharp definition from every angle without feeling overly severe, pairing easily with waves or straight hair.",
    maintenance: "Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 2–3 weeks",
    productCategory: "Flexible Matte Wax",
    stylingTip: "Direct the top slightly back or to one side for a clean modern profile.",
    suggestedServiceId: "skin-fade",
    suggestedServiceName: "Skin Fade",
    estimatedPrice: 399,
    faceShapes: ["oval", "round", "square", "heart"],
    hairTypes: ["straight", "wavy", "curly", "coily"],
    densities: ["medium", "thick"],
    lengths: ["short", "medium"],
    stylingTimes: ["under-5", "5-10"],
    aesthetics: ["trendy", "bold", "minimal"],
  },
  {
    id: "slick-back",
    name: "Tailored Slick Back",
    image: "/images/wedding-groom.jpg",
    summary: "Refined swept-back silhouette with tapered sides and natural sheen.",
    whyItSuits:
      "Exudes poise for weddings, receptions, and formal evenings when you want timeless elegance.",
    maintenance: "Medium–High" as "Medium",
    stylingTimeLabel: "10–20 minutes",
    maintenanceInterval: "Every 3–4 weeks",
    productCategory: "Medium-Hold Cream Pomade",
    stylingTip: "Comb back while slightly damp and finish with cool air to hold movement without stiffness.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oval", "square", "diamond", "heart"],
    hairTypes: ["straight", "wavy"],
    densities: ["medium", "thick"],
    lengths: ["medium", "long", "open"],
    stylingTimes: ["10-20", "detailed"],
    aesthetics: ["wedding", "classic", "professional", "bold"],
  },
  {
    id: "curly-taper",
    name: "Defined Curly Taper",
    image: "/images/service-colour.jpg",
    summary: "Natural curls showcased on top with neat tapered edges.",
    whyItSuits:
      "Works with your natural curl pattern rather than fighting it, creating crisp structure around the ears and neckline.",
    maintenance: "Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 3–4 weeks",
    productCategory: "Curl-Defining Leave-in Cream",
    stylingTip: "Apply cream onto damp hair, scrunch upward, and air-dry without combing.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oval", "round", "square", "heart", "unsure"],
    hairTypes: ["curly", "coily", "wavy"],
    densities: ["medium", "thick", "unsure"],
    lengths: ["short", "medium", "open"],
    stylingTimes: ["under-5", "5-10", "10-20"],
    aesthetics: ["trendy", "minimal", "bold", "wedding"],
  },
  {
    id: "layered-medium",
    name: "Layered Medium-Length Cut",
    image: "/images/stylist-1.jpg",
    summary: "Softly feathered layers designed for flow, volume, and movement.",
    whyItSuits:
      "Gives medium hair polished shape so it sits effortlessly instead of growing heavy on the sides.",
    maintenance: "Medium",
    stylingTimeLabel: "10–20 minutes",
    maintenanceInterval: "Every 5–6 weeks",
    productCategory: "Lightweight Styling Cream",
    stylingTip: "Use a wide-tooth comb and light cream to encourage natural airy separation.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oval", "oblong", "heart", "diamond", "unsure"],
    hairTypes: ["wavy", "straight", "curly"],
    densities: ["medium", "thick", "fine"],
    lengths: ["medium", "long", "open"],
    stylingTimes: ["5-10", "10-20", "detailed"],
    aesthetics: ["classic", "trendy", "wedding"],
  },
  {
    id: "bro-flow",
    name: "Classic Bro Flow",
    image: "/images/wedding-groom.jpg",
    summary: "Effortless swept-back medium-to-long hair tucked naturally behind the ears.",
    whyItSuits:
      "Showcases rich Indian hair texture with a relaxed, distinguished silhouette suited to creative and formal wardrobes alike.",
    maintenance: "Medium",
    stylingTimeLabel: "5–10 minutes",
    maintenanceInterval: "Every 6–8 weeks",
    productCategory: "Argan Serum or Light Balm",
    stylingTip: "Push damp hair straight back with fingers and smooth ends lightly with serum.",
    suggestedServiceId: "premium-haircut",
    suggestedServiceName: "Premium Haircut",
    estimatedPrice: 449,
    faceShapes: ["oval", "square", "diamond", "oblong"],
    hairTypes: ["wavy", "straight"],
    densities: ["medium", "thick"],
    lengths: ["long", "medium"],
    stylingTimes: ["5-10", "10-20", "detailed"],
    aesthetics: ["classic", "bold", "wedding"],
  },
];

export function scoreHairstyles(answers: QuizAnswers): HairstyleRecommendation[] {
  const scored = hairstyleRecommendations.map((style) => {
    let score = 0;
    if (style.faceShapes.includes(answers.faceShape)) score += 3;
    if (style.hairTypes.includes(answers.hairType)) score += 4;
    if (style.densities.includes(answers.density)) score += 2;
    if (style.lengths.includes(answers.length) || answers.length === "open") score += 3;
    if (style.stylingTimes.includes(answers.stylingTime)) score += 2;
    if (style.aesthetics.includes(answers.aesthetic)) score += 3;
    return { style, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((item) => item.style);
}

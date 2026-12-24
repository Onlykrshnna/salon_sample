/**
 * Central manifest of local photographic assets.
 * Replace files in /public/images/ or update paths here without changing components.
 */
export const imageManifest = {
  heroDesktop: "/images/hero-desktop.jpg",
  heroMobile: "/images/hero-mobile.jpg",
  salonInterior: "/images/salon-interior.jpg",
  weddingGroom: "/images/wedding-groom.jpg",
  services: {
    haircut: "/images/service-haircut.jpg",
    beard: "/images/service-beard.jpg",
    spa: "/images/service-spa.jpg",
    facial: "/images/service-facial.jpg",
    colour: "/images/service-colour.jpg",
    kids: "/images/service-kids.jpg",
  },
  stylists: {
    arjun: "/images/stylist-1.jpg",
    kabir: "/images/service-colour.jpg",
    rohan: "/images/wedding-groom.jpg",
    dev: "/images/service-beard.jpg",
  },
} as const;

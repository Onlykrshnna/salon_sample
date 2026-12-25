import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { salonConfig } from "@/data/salon";
import { BookingProvider } from "@/components/booking/BookingContext";
import { Preloader } from "@/components/layout/Preloader";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { FloatingWhatsApp } from "@/components/interactive/FloatingWhatsApp";
import { BookingModal } from "@/components/booking/BookingModal";
import { MyBookingsModal } from "@/components/booking/MyBookingsModal";
import { ServiceDetailDrawer } from "@/components/interactive/ServiceDetailDrawer";
import { SmoothScroll } from "@/components/animations/SmoothScroll";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111210",
};

export const metadata: Metadata = {
  metadataBase: new URL(salonConfig.siteUrl),
  title: {
    default: `${salonConfig.name} | Premium Men's Salon in ${salonConfig.city} – Haircuts, Beard Styling & Grooming`,
    template: `%s | ${salonConfig.name} – ${salonConfig.subtitle}`,
  },
  description: `Discover precision haircuts, beard sculpting, hair spa and wedding grooming at ${salonConfig.name} in ${salonConfig.locality}, ${salonConfig.city}. Explore transparent prices and request an appointment on WhatsApp.`,
  keywords: [
    `Men's salon in ${salonConfig.locality}`,
    `Best haircut in ${salonConfig.city}`,
    `Beard styling in ${salonConfig.locality}`,
    `Groom makeover in ${salonConfig.city}`,
    `Hair spa for men in ${salonConfig.city}`,
    `Luxury barbershop in ${salonConfig.locality}`,
    "NAWAB Grooming House",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: salonConfig.siteUrl,
    siteName: `${salonConfig.name} — ${salonConfig.subtitle}`,
    title: `${salonConfig.name} | ${salonConfig.tagline}`,
    description: salonConfig.description,
    images: [{ url: "/images/hero-desktop.jpg", width: 1200, height: 675, alt: `${salonConfig.name} Luxury Barbershop` }],
  },
  alternates: {
    canonical: salonConfig.siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: `${salonConfig.name} — ${salonConfig.subtitle}`,
    description: salonConfig.description,
    url: salonConfig.siteUrl,
    image: `${salonConfig.siteUrl}/images/hero-desktop.jpg`,
    priceRange: "₹₹",
    ...(salonConfig.phone ? { telephone: salonConfig.phone } : {}),
    ...(salonConfig.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: salonConfig.address,
            addressLocality: salonConfig.city,
            addressRegion: salonConfig.state,
            postalCode: salonConfig.pincode,
            addressCountry: "IN",
          },
        }
      : {}),
    sameAs: [salonConfig.instagram, salonConfig.facebook].filter(Boolean),
  };

  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${cormorant.variable} ${manrope.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('nawab_theme_v1');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-ivory text-luxury-black font-sans antialiased selection:bg-gold selection:text-luxury-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <BookingProvider>
          <SmoothScroll />
          <Preloader />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[120] focus:bg-luxury-black focus:text-warm-white focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest"
          >
            Skip to main content
          </a>
          <div className="min-h-screen flex flex-col">
            <AnnouncementBar />
            <Navbar />
            <main id="main-content" className="flex-1 pb-16 lg:pb-0">
              {children}
            </main>
            <Footer />
          </div>
          <MobileBottomBar />
          <FloatingWhatsApp />
          <BookingModal />
          <MyBookingsModal />
          <ServiceDetailDrawer />
        </BookingProvider>
      </body>
    </html>
  );
}

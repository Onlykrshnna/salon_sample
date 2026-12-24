# NAWAB — The Grooming House

A production-quality, luxury editorial website for an Indian men's salon and grooming studio built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS v4**, **Motion for React**, **GSAP**, **Lenis**, **Embla Carousel**, and **Lucide React**.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```

## Customising Business Details

All editable business details live inside **`data/`** — no core UI components need modification:

- **`data/salon.ts`**: Brand name, subtitle, taglines (English & Hindi), phone, WhatsApp number (digit-only international format e.g. `"919876543210"`), email, address, landmark, opening hours (`Asia/Kolkata`), holidays, special hours, Google Maps embed & review URLs, Instagram/Facebook links, and `demoMode` flag.
- **`data/services.ts`**: Categories, service names, fixed vs starting prices (`INR`), durations, descriptions, inclusions, recommended add-ons, and combo package mappings (used automatically for overlap checks and dynamic savings suggestions).
- **`data/stylists.ts`**: Stylist profiles, roles, specialities, techniques, and portfolio images.
- **`data/transformations.ts`**: Before-and-after transformation examples. Set `isDemoInspiration: false` and `useDemoBeforeTreatment: false` once you provide matched client before/after pairs with customer consent.
- **`data/hairstyles.ts`**: Rules and metadata for the **Find Your Signature Look** 6-step client-side recommendation quiz.
- **`data/testimonials.ts`**: Customer reviews and offers. Set `demoMode: false` in `data/salon.ts` when ready — sample reviews are automatically hidden in production unless replaced with verified reviews (`isSample: false`).
- **`data/faqs.ts`**: Frequently asked questions and salon policies.

## Replacing Photography

All active images are stored locally in `public/images/` and listed in `data/images.ts`.

Currently included bespoke editorial photographs:
- `hero-desktop.jpg` — Desktop hero (16:9 feathered editorial shot)
- `hero-mobile.jpg` — Mobile hero portrait
- `service-haircut.jpg` — Classic scissor-over-comb haircut
- `service-beard.jpg` — Beard sculpting with straight razor
- `service-spa.jpg` — Hair spa & champi head massage
- `service-facial.jpg` — Hot towel facial ritual
- `service-colour.jpg` — Natural espresso hair colour
- `service-kids.jpg` — Kids haircut
- `wedding-groom.jpg` — Indian groom in ivory sherwani
- `salon-interior.jpg` — Luxury walnut, brass & jali interior
- `stylist-1.jpg` — Master barber portrait

Recommended photography additions for full launch (when shooting or adding additional assets):
1. Individual portraits for Stylists 2–4 (`stylist-2.jpg`, `stylist-3.jpg`, `stylist-4.jpg`).
2. Matched same-person, same-angle before/after pairs for each transformation category.
3. Dedicated haircut reference photos for additional quiz styles (side part, quiff, curly taper, bro flow).
4. Optional salon reception and barber tools detail photographs.

## Configuring WhatsApp & Google Maps

1. **WhatsApp Booking**: Update `salonConfig.whatsapp` in `data/salon.ts` with digits only (e.g. `"919876543210"`). The 5-step booking modal formats all selected services, stylist preference, IST date/time, estimated duration, total, and optional notes with `encodeURIComponent()`.
2. **Google Maps**: Copy the `src` URL from Google Maps → Share → Embed a map into `salonConfig.googleMapsEmbed` and the directions URL into `salonConfig.googleMapsDirections`.
3. **Go Live Checklist**:
   - Set `demoMode: false` in `data/salon.ts`
   - Fill verified `phone`, `whatsapp`, `email`, `address`, `pincode`, `openingHours`, `taxNote`
   - Replace sample stylist bios & sample testimonials with authorised real entries
   - Update `siteUrl` for accurate canonical tags, Open Graph URLs, and `sitemap.xml`

## Deployment on Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (framework preset: **Next.js**).
3. No backend environment variables are required for core WhatsApp booking functionality.
4. Deploy — Vercel automatically serves optimized AVIF/WebP images via `next/image`.

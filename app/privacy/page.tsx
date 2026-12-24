import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy information for ${salonConfig.name} — ${salonConfig.subtitle}.`,
};

export default function PrivacyPage() {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <div className="max-w-[780px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-3 border-b border-border-light pb-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-dark-gold">Legal</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-luxury-black">Privacy Policy</h1>
          <p className="text-xs text-muted-grey">
            Template notice — customise with your business&apos;s verified legal policies before launch.
          </p>
        </div>

        <div className="space-y-6 text-sm text-muted-grey leading-relaxed">
          <div>
            <h2 className="font-serif text-2xl text-luxury-black mb-2">1. Appointment Requests</h2>
            <p>
              When you prepare a booking request on {salonConfig.name}, your name, mobile number,
              and optional notes stay only inside temporary browser session memory so we can format
              your WhatsApp message. We do not send or store your personal contact details on any
              third-party server from this website.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-luxury-black mb-2">2. Local Preferences</h2>
            <p>
              Non-sensitive preferences such as bookmarked hairstyle inspirations and preferred
              stylist selection are stored locally in your browser via <code>localStorage</code> so
              you can revisit them conveniently. You can clear them anytime through your browser
              settings.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-luxury-black mb-2">3. External Links &amp; Maps</h2>
            <p>
              Choosing to open WhatsApp, Google Maps, Instagram, or Facebook transfers you to those
              services under their respective privacy policies.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-luxury-black mb-2">4. Contact</h2>
            <p>
              For privacy questions or updates, please reach out via{" "}
              {salonConfig.email || salonConfig.displayEmail}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

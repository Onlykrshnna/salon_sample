import { SignatureLookQuiz } from "@/components/interactive/SignatureLookQuiz";
import { Reveal } from "@/components/animations/Reveal";

export function SignatureLookSection() {
  return (
    <section
      id="signature-look"
      className="bg-warm-white py-16 sm:py-20 lg:py-24 border-b border-border-light"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Style Consultation
          </p>
          <h2 className="font-serif text-[38px] sm:text-[50px] text-luxury-black leading-[1.04] font-normal">
            Find Your <em className="italic text-gold">Signature</em> Look.
          </h2>
          <p className="text-[15px] text-muted-grey">
            A few simple questions. A hairstyle that suits your lifestyle.
          </p>
        </Reveal>
        <SignatureLookQuiz />
      </div>
    </section>
  );
}

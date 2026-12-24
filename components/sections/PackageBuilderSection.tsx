import { PackageBuilder } from "@/components/interactive/PackageBuilder";
import { Reveal } from "@/components/animations/Reveal";

export function PackageBuilderSection() {
  return (
    <section
      id="ritual-builder"
      className="bg-ivory py-16 sm:py-20 lg:py-24 border-b border-border-light paper-grain"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal className="max-w-2xl space-y-3 mb-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Custom Grooming Ritual
          </p>
          <h2 className="font-serif text-[38px] sm:text-[50px] text-luxury-black leading-[1.04] font-normal">
            Your Style. Your <em className="italic text-gold">Ritual.</em>
          </h2>
          <p className="text-[15px] text-muted-grey">
            Combine haircuts, beard sculpting, spa care, and facials into one personalised visit.
          </p>
        </Reveal>
        <PackageBuilder />
      </div>
    </section>
  );
}

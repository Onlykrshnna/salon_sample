import { salonConfig } from "@/data/salon";
import {
  BarberChairIcon,
  CalendarIconCustom,
  ScissorsIcon,
  ShieldIconCustom,
} from "@/components/ui/BrandLogo";

const ICON_MAP = {
  chair: BarberChairIcon,
  scissors: ScissorsIcon,
  calendar: CalendarIconCustom,
  shield: ShieldIconCustom,
};

export function TrustStrip() {
  return (
    <section
      aria-label="Why choose NAWAB"
      className="bg-soft-beige/75 border-b border-border-light"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x divide-border-light">
          {salonConfig.trustHighlights.map((item, idx) => {
            const Icon = ICON_MAP[item.icon];
            return (
              <div
                key={item.id}
                className={`py-6 sm:py-7 lg:py-8 px-3 sm:px-5 lg:px-7 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 ${
                  idx < 2 ? "border-b lg:border-b-0 border-border-light" : ""
                } ${idx % 2 === 0 ? "border-r lg:border-r-0 border-border-light" : ""}`}
              >
                <span className="text-dark-gold shrink-0">
                  <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-[19px] sm:text-[21px] text-luxury-black leading-tight">
                    {item.title}
                  </h2>
                  <p className="text-[12px] sm:text-[12.5px] text-muted-grey leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

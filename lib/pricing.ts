import { services, type ServiceItem } from "@/data/services";
import { salonConfig } from "@/data/salon";

export interface PricingSummary {
  selectedServices: ServiceItem[];
  totalPrice: number;
  totalDuration: number;
  hasVariablePricing: boolean;
  /** Suggested combo package if selecting it saves money over overlapping individual services */
  suggestedPackage: {
    pkg: ServiceItem;
    overlappingServiceIds: string[];
    individualTotal: number;
    savings: number;
  } | null;
  /** Warning when user already picked both a package AND an individual service included inside it */
  overlapPairs: {
    packageItem: ServiceItem;
    duplicateItem: ServiceItem;
  }[];
  firstVisitDiscountAmount: number;
}

export function formatINR(amount: number, priceType: "fixed" | "starting" = "fixed"): string {
  const formatted = new Intl.NumberFormat(salonConfig.locale, {
    style: "currency",
    currency: salonConfig.currency,
    maximumFractionDigits: 0,
  }).format(amount);
  return priceType === "starting" ? `${formatted}+` : formatted;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) return `${hrs} hr${hrs > 1 ? "s" : ""}`;
  return `${hrs} hr ${rem} min`;
}

/**
 * Computes totals, variable pricing flag, overlap warnings, and genuine combo savings dynamically.
 */
export function calculatePricingSummary(selectedIds: string[]): PricingSummary {
  const uniqueIds = Array.from(new Set(selectedIds));
  const selectedServices = uniqueIds
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is ServiceItem => Boolean(s));

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  const hasVariablePricing = selectedServices.some((s) => s.priceType === "starting");

  // Detect overlap between already selected packages and individual services
  const overlapPairs: PricingSummary["overlapPairs"] = [];
  const selectedPackages = selectedServices.filter((s) => s.includesServiceIds?.length);
  for (const pkg of selectedPackages) {
    for (const includedId of pkg.includesServiceIds ?? []) {
      const dup = selectedServices.find((s) => s.id === includedId);
      if (dup) {
        overlapPairs.push({ packageItem: pkg, duplicateItem: dup });
      }
    }
  }

  // Suggest a combo package ONLY if it genuinely saves money over currently selected individual services
  let suggestedPackage: PricingSummary["suggestedPackage"] = null;
  const comboCandidates = services.filter(
    (s) => s.category === "combos" && s.includesServiceIds && s.includesServiceIds.length > 0 && !uniqueIds.includes(s.id)
  );

  for (const pkg of comboCandidates) {
    const included = pkg.includesServiceIds!;
    const matchingIds = included.filter((id) => uniqueIds.includes(id));
    if (matchingIds.length >= 2) {
      const matchedSum = matchingIds.reduce((sum, id) => {
        const svc = services.find((s) => s.id === id);
        return sum + (svc?.price ?? 0);
      }, 0);
      // Compare matched sum against package price — only suggest when package is genuinely cheaper AND covers at least all matched items
      if (matchedSum > pkg.price) {
        const savings = matchedSum - pkg.price;
        if (!suggestedPackage || savings > suggestedPackage.savings) {
          suggestedPackage = {
            pkg,
            overlappingServiceIds: matchingIds,
            individualTotal: matchedSum,
            savings,
          };
        }
      }
    }
  }

  const firstVisitDiscountAmount =
    salonConfig.firstVisitDiscount.enabled && totalPrice > 0
      ? Math.round((totalPrice * salonConfig.firstVisitDiscount.percentage) / 100)
      : 0;

  return {
    selectedServices,
    totalPrice,
    totalDuration,
    hasVariablePricing,
    suggestedPackage,
    overlapPairs,
    firstVisitDiscountAmount,
  };
}

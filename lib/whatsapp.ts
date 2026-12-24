import { salonConfig } from "@/data/salon";
import { type ServiceItem } from "@/data/services";
import { formatDuration, formatINR } from "@/lib/pricing";

export function isWhatsAppConfigured(): boolean {
  const digits = salonConfig.whatsapp.replace(/\D/g, "");
  return digits.length >= 10;
}

export function buildWhatsAppUrl(message: string): string {
  const digits = salonConfig.whatsapp.replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  if (!digits) {
    // Safe non-routing wa.me text preview link when no number is configured in demo mode
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export interface BookingMessagePayload {
  customerName: string;
  phone: string;
  services: ServiceItem[];
  stylistName: string;
  preferredDateDisplay: string;
  preferredTimeDisplay: string;
  totalPrice: number;
  hasVariablePricing: boolean;
  totalDuration: number;
  occasion?: string;
  notes?: string;
  lookReferenceName?: string;
  lookReferenceUrl?: string;
}

export function buildBookingWhatsAppMessage(payload: BookingMessagePayload): string {
  const lines: string[] = [
    `Hello ${salonConfig.name}!`,
    "",
    "I would like to request an appointment.",
    "",
    `Name: ${payload.customerName}`,
    `Phone: ${payload.phone}`,
  ];

  if (payload.services.length > 0) {
    lines.push("Services:");
    for (const svc of payload.services) {
      lines.push(`• ${svc.name} – ${formatINR(svc.price, svc.priceType)}`);
    }
  } else {
    lines.push("Services: To be discussed");
  }

  lines.push("");
  lines.push(`Preferred Stylist: ${payload.stylistName || "Any Available"}`);
  lines.push(`Preferred Date: ${payload.preferredDateDisplay}`);
  lines.push(`Preferred Time: ${payload.preferredTimeDisplay}`);
  lines.push("");
  lines.push(`Estimated Duration: ${formatDuration(payload.totalDuration)}`);
  lines.push(
    `Estimated Total: ${formatINR(payload.totalPrice, payload.hasVariablePricing ? "starting" : "fixed")}${
      payload.hasVariablePricing ? " (starting estimate)" : ""
    }`
  );

  if (payload.occasion?.trim()) {
    lines.push(`Occasion: ${payload.occasion.trim()}`);
  }
  if (payload.lookReferenceName) {
    lines.push(`Look Reference: ${payload.lookReferenceName}`);
  }
  if (payload.lookReferenceUrl) {
    lines.push(`Reference Link: ${payload.lookReferenceUrl}`);
  }
  if (payload.notes?.trim()) {
    lines.push(`Notes: ${payload.notes.trim()}`);
  }

  lines.push("");
  lines.push("Please confirm availability. Thank you!");

  return lines.join("\n");
}

export function buildQuickWhatsAppMessage(
  topic: "booking" | "pricing" | "hairstyle" | "wedding" | "directions" | "general",
  context?: { services?: string[]; lookName?: string; extra?: string }
): string {
  const svcText =
    context?.services && context.services.length > 0
      ? ` Services I'm exploring: ${context.services.join(", ")}.`
      : "";

  switch (topic) {
    case "booking":
      return `Hello ${salonConfig.name}! I would like to book an appointment.${svcText} Could you share available slots?`;
    case "pricing":
      return `Hello ${salonConfig.name}! I'd like to ask about pricing and package options.${svcText}`;
    case "hairstyle":
      return `Hello ${salonConfig.name}! I'd like to discuss a hairstyle${
        context?.lookName ? ` — specifically "${context.lookName}"` : ""
      }.${context?.extra ? ` ${context.extra}` : ""}`;
    case "wedding":
      return `Hello ${salonConfig.name}! I am interested in your wedding grooming packages. Could you please share the details?${
        context?.extra ? `\n\n${context.extra}` : ""
      }`;
    case "directions":
      return `Hello ${salonConfig.name}! Could you please share your exact location pin and parking directions?`;
    case "general":
    default:
      return `Hello ${salonConfig.name}! I have a quick question about grooming services at ${salonConfig.subtitle}.`;
  }
}

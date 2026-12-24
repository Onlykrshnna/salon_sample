import type { MetadataRoute } from "next";
import { salonConfig } from "@/data/salon";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/services",
    "/pricing",
    "/transformations",
    "/about",
    "/team",
    "/wedding",
    "/contact",
    "/privacy",
  ];
  return routes.map((route) => ({
    url: `${salonConfig.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}

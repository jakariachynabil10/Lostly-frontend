import type { MetadataRoute } from "next";

const publicRoutes = ["", "/about", "/how-it-works", "/faq", "/contact", "/lost-items", "/found-items"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.6,
  }));
}

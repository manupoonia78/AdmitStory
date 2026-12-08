// The sitemap lists the public marketing pages only (direction §9, plan §3.8), and the guides
// once they're published (lib/marketing/guides.ts). App pages are
// private and noindex. lastModified is the build date until the legal pages carry their own
// "last updated" constants (package E).

import type { MetadataRoute } from "next";
import { GUIDES_PUBLISHED } from "@/lib/marketing/guides";
import { MARKETING_ROUTES } from "@/lib/marketing/routes";
import { absoluteUrl } from "@/lib/marketing/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date();
  return MARKETING_ROUTES.filter((path) => GUIDES_PUBLISHED || !path.startsWith("/guides")).map(
    (path) => ({
      url: absoluteUrl(path),
      lastModified: built,
      changeFrequency: path === "/privacy" || path === "/terms" ? "yearly" : "monthly",
      priority: path === "/" ? 1 : 0.7,
    }),
  );
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/constants";
import { projects } from "@/content/projects";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/projects",
    "/about",
    "/resume",
    "/uses",
    ...projects.map((p) => `/projects/${p.slug}`),
  ].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: "2026-12-22",
  }));
}

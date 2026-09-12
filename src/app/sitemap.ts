import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/constants";
import { projects } from "@/content/projects";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/projects",
    "/about",
    "/resume",
    "/uses",
    "/blog",
    ...projects.map((p) => `/projects/${p.slug}`),
  ].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: "2026-09-12",
  }));
}

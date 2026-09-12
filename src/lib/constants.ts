import type { Metadata } from "next";

export const siteConfig = {
  name: "Mali Franzese",
  firstName: "Mali",
  lastName: "Franzese",
  handle: "Anomali007",
  title: "Mali Franzese | Full-Stack & Applied AI Engineer",
  description:
    "Mali Franzese builds full-stack applications and tools for AI agents with explicit permissions, tested boundaries, and deployment verification. Open to SF and remote roles.",
  url: "https://anomali007.com",
  github: "https://github.com/Anomali007",
  linkedin: "https://www.linkedin.com/in/malifranzese",
  ogImage: "/opengraph-image",
};
export const personId = `${siteConfig.url}/#person`;
export const navLinks = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Resume", href: "/resume" },
] as const;
export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: path,
      type: "website",
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteConfig.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [siteConfig.ogImage],
    },
  };
}

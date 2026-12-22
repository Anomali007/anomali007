import type { Metadata } from "next";
import { Space_Grotesk, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { siteConfig, personId } from "@/lib/constants";
import "./globals.css";
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: "/",
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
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
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: siteConfig.name,
    alternateName: siteConfig.handle,
    url: siteConfig.url,
    homeLocation: { "@type": "Place", name: "Central Texas" },
    jobTitle: "Full-Stack Engineer",
    worksFor: {
      "@type": "Organization",
      "@id": "https://themasslab.com/#organization",
      name: "The MASS Lab",
      url: "https://themasslab.com",
    },
    description:
      "Full-stack engineer building applications and tools for AI agents. B.S. Cybersecurity & Information Assurance at WGU in progress, expected Dec 2026.",
    sameAs: [siteConfig.github, siteConfig.linkedin],
    alumniOf: { "@type": "EducationalOrganization", name: "Hack Reactor" },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "Western Governors University",
    },
    knowsAbout: [
      "TypeScript",
      "React",
      "Python",
      "AWS",
      "Full-stack engineering",
      "Applied AI",
      "Software verification",
    ],
  };
  return (
    // Font variables live on <html> so the :root tokens in globals.css can
    // resolve them. On <body> they were undefined at :root and every face
    // silently fell back to the system font.
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(person).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

import { notFound, permanentRedirect } from "next/navigation";
const destinations: Record<string, string> = {
  "hello-world": "/about",
  "builders-workshop-2am": "/about",
  "design-in-image-build-in-claude-code": "/uses",
  "token-holder-trust-fabric": "/projects/token-holder",
  "three-thousand-commits": "/about",
  "mfa-every-time": "/projects/tml-cli",
};
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(destinations).map((slug) => ({ slug }));
}
export default async function LegacyPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = destinations[slug];
  if (!destination) notFound();
  permanentRedirect(destination);
}

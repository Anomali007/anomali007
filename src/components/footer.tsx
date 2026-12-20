import { MFMark } from "@/components/mf-mark";
import Link from "next/link";
import { siteConfig } from "@/lib/constants";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p>
          <MFMark size={22} /> Mali Franzese <span>/ Central Texas</span>
        </p>
        <nav aria-label="Footer navigation">
          <a href={siteConfig.github}>GitHub</a>
          <a href={siteConfig.linkedin}>LinkedIn</a>
          <Link href="/uses">Stack</Link>
        </nav>
        <span className="copyright">2026</span>
      </div>
    </footer>
  );
}

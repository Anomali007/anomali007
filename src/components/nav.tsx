"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/constants";
import { MFMark } from "@/components/mf-mark";
const links = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Resume", href: "/resume" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  // Listen on the document, not the header: WebKit does not focus a button on
  // click, so a keydown handler scoped to the header never sees Escape there.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className="site-header">
      <nav className="wrap nav-row" aria-label="Main navigation">
        <Link className="wordmark" href="/" prefetch={false} onClick={() => setOpen(false)}>
          <MFMark className="brand-mark" />
          <span>Mali Franzese</span>
        </Link>
        <div className="desktop-nav">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname.startsWith(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
          <a className="nav-contact" href={siteConfig.linkedin}>
            LinkedIn <ArrowUpRight size={16} />
          </a>
        </div>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      <noscript>
        <nav className="noscript-nav wrap" aria-label="Menu">
          {links.map((l) => (
            <a href={l.href} key={l.href}>
              {l.label}
            </a>
          ))}
          <a href={siteConfig.linkedin}>LinkedIn</a>
        </nav>
      </noscript>
      {open && (
        <nav
          className="mobile-nav wrap"
          id="mobile-navigation"
          aria-label="Mobile navigation"
        >
          {links.map((l) => (
            <Link
              href={l.href}
              key={l.href}
              aria-current={pathname.startsWith(l.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <a href={siteConfig.linkedin}>
            LinkedIn <ArrowUpRight size={16} />
          </a>
        </nav>
      )}
    </header>
  );
}

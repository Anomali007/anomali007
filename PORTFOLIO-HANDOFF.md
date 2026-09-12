# Portfolio handoff (2026-09-12)

Branch: feat/recruiter-portfolio-2026-09-12 (local checkpoint commit only; not pushed, not deployed).

## State
- Editorial light layout driven by src/content/case-studies.ts (KnowMessenger, Token Holder, MASS Lead Connect). All 16 project slugs kept. Old essay routes 308-redirect (src/app/blog/[slug]/page.tsx).
- /resume is contact-free (LinkedIn is the contact path). public/Mali-Franzese-Resume.pdf is generated from it:
  pnpm build && pnpm exec next start -p 3217 -H 127.0.0.1   # then, in another shell:
  node scripts/render-resume.mjs http://127.0.0.1:3217
  Re-run after any /resume copy change. Verified: pdftotext and qpdf link-annotation scans show no @, mailto, tel, or phone digits; only the LinkedIn, GitHub, and anomali007.com URIs.
- Commit counters on project detail pages are kept (owner ledger decision 2026-09-11).

## Finished this session
- Removed the sci-fi loading.tsx files (7), which still rendered "ACQUIRING SIGNAL" loaders on client navigation, plus the dead components (heroes/, atmosphere, avatar-pair, blog-card, hero-banner, project-card, project-embed, section, tech-badge, animate-on-scroll), public/images/heroes, and the CSS stubs that hid them.
- Mobile menu: Escape handler moved to the document (WebKit never focused the toggle, so Escape did nothing in Safari; E2E caught it).
- No-JS mobile: a noscript nav so Work/About/Resume stay reachable.
- Case page: aside changed to div (axe landmark-complementary-is-top-level).
- Inter-Con line no longer claims Flutter (the verified CV omits it); Hack Reactor dated 2018.
- Smoke test: loader-text guard, commit counters allowed, resume link and not-conferred assertions, no-JS mobile nav assertion.

## Verification (production server)
- build: 35 static pages; lint: clean.
- E2E, chromium + mobile-safari: 18 passed, 0 failed. The negative control (resume PDF replaced with text) went red, then green once restored.
- axe (wcag2a/aa, 2.1aa, best-practice) on /, /projects, /projects/knowmessenger, /about, /resume at 1440px and 400px: 0 violations. No horizontal overflow.
- Screenshots: .verify/ (untracked).

## Open
- package.json still lists three / @react-three/* and the MDX packages; src/lib/mdx.ts and src/content/posts/*.mdx are now unused (posts redirect). Owner call whether to delete.
- Repo CLAUDE.md is stale (dark theme, "no test runner").
- Prettier is not installed in the repo, so the new script was not formatted by it.

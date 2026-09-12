# CLAUDE.md

Guidance for Claude Code in this repository.

## Commands

```bash
pnpm run dev      # Next.js 16 dev server
pnpm run build    # type-check + static generation (primary gate)
pnpm run lint     # ESLint
# E2E against a production server (chromium + mobile-safari):
pnpm exec next start -p 3219 -H 127.0.0.1
BASE_URL=http://127.0.0.1:3219 SKIP_WEB_SERVER=1 pnpm test:e2e
# Regenerate the resume PDF after any /resume copy change:
node scripts/render-resume.mjs http://127.0.0.1:3219
```

## Architecture

Static Next.js 16 App Router portfolio. No database, API routes, or middleware.

- `src/content/case-studies.ts`: the three case studies (risk, approach, verification, limits, flow plate).
- `src/content/projects.ts`: every project slug, in display order. `archived: true` moves a project into the Archive group on `/projects`; never delete a slug.
- `src/app/blog/[slug]`: legacy essay slugs 308-redirect. `src/content/posts/*.mdx` and `src/lib/mdx.ts` are unused.
- `tests/e2e/smoke.spec.ts`: Playwright smoke, content guards, font-rendering check.

## Design

Editorial light theme (`globals.css`, `:root` tokens) with brass-on-black accents: the flow plates, the "How I work" terminal panel, and the "Signal lost" 404. Space Grotesk for text, Geist Mono for labels, stage tags, indexes, and stack lines. The next/font variables must stay on `<html>`, or `:root` cannot resolve them. The three-eyed mark is `src/components/anomali-mark.tsx`.

## Content rules

- Name: Mali Franzese. No email or phone anywhere public, including the PDF.
- No invented users, revenue, adoption, testimonials, logos, or metrics. Use neutral stage labels.
- The KnowMessenger, Token Holder, and MASS Lab Connect repos are private: no code, test names, file paths, links, or PR numbers on the site. Describe verification in plain language.
- Product name is "MASS Lab Connect"; the `mass-lead-connect` slug stays.
- No em dashes in copy. WGU degree is in progress, expected Dec 2026.

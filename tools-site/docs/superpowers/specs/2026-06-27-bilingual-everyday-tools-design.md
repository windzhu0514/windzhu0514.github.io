# Bilingual Everyday Tools Design

Goal: build a Cloudflare Pages ready bilingual daily tools site with no database, no login, and browser-local utilities.

Audience: search users who need quick calculators, timers, converters, text tools, and image utilities on mobile or desktop.

Scope for version 1:
- Home page with search, category navigation, and ad slots.
- Ten independent SEO-friendly tool URLs.
- English and Chinese language toggle backed by localStorage.
- Tools run in the browser only.
- Static files only: HTML, CSS, and ES modules.

Visual direction:
- Clean workbench feel rather than a noisy ad portal.
- Light gray-white background, deep ink text, teal primary actions, amber accent only for warmth.
- Stable cards, compact forms, large readable results, mobile-first layout.

Deployment:
- Cloudflare Pages can use the project root as the publish directory.
- No build command is required.

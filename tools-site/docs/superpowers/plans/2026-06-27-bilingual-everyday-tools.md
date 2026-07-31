# Bilingual Everyday Tools Implementation Plan

Goal: implement a static bilingual tool site deployable to Cloudflare Pages.

Architecture: static route shells load one shared ES module app. Tool metadata lives in src/tools-data.js. Tested calculation helpers live in src/calculators.js. Styling lives in src/styles.css.

Tasks completed in this implementation:
- Add Node package scripts for test, syntax check, and local static serving.
- Add tests for calculator and formatter helpers.
- Implement browser-independent calculation helpers.
- Add bilingual tool metadata and category data.
- Add home page and ten route-specific index.html files.
- Add interactive browser UI for the ten requested tools.
- Add robots.txt and sitemap.xml.
- Add local Node static server.

Verification commands:
- npm test
- npm run check
- npm run serve

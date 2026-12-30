# Handoff — technical content revision

Branch: `freebuff/technical-content-revision`
Base: `origin/main` (`6c90c6a`)
Owner: Freebuff technical content task
Date: 30 December 2026

## What was implemented

- Resources page (`resources.html` + ar/hi/ur): Technical Download Centre with direct downloads, PDF/image preview dialog, search, product filter, category filter, file size, language, revision status, source, conflict notes, geofoam category, and preserved restricted-document request links to the contact form.
- Quality page (`quality.html` + ar/hi/ur): certification gallery with 11 official certificate images, issuer, product scope, reference and validity, preview/download, register table including EN 13164, and existing test-method explanations kept below the gallery.
- About, Manufacturing, Projects pages (+ ar/hi/ur): added verified company record, offices and dates; production process, quality checks, lab test methods, packaging/storage; documented project references table and Royal Diriyah highlight. Existing interactive project register, manufacturing tour and content remain in place.
- New Knowledge Centre pages in 7 sections, each in English, Arabic (RTL), Hindi and Urdu (RTL):
  - `/knowledge/`
  - `/faq/`
  - `/articles/` (11 original source-grounded articles; detail view `?slug=<slug>`)
  - `/energy-conservation/`
  - `/installation-guides/`
  - `/news/`
  - `/export/`
- Downloaded official files: `public/assets/docs/xps-technical-data.pdf`, `xps-block-insert-technical-data.pdf`, `xps-msds.pdf`, `xps-company-profile.pdf`. Existing `public/assets/stayromax-xps-profile.pdf` was compared and retained.
- Added certificate images `ul.webp`, `epd.webp`, `hpd.webp`; existing certificate images kept.
- New shared-for-owned-pages assets: `public/assets/xps-content.css`, `public/assets/xps-content.js`.
- New portal assets: `public/assets/xps-portal.js`, `public/assets/xps-portal-data.js`.
- Docs: `docs/technical-content/source-inventory.md`, `docs/technical-content/handoff.md`.
- Test update: `tests/seo.test.js` now allows the four new verified official PDFs under `assets/docs/`.

## Existing page integration

Owned top-level shells (`resources`, `quality`, `about`, `manufacturing`, `projects` in `en`, `ar`, `hi`, `ur`) now load `assets/xps-content.css` and `assets/xps-content.js`. The script hooks `stayromax:route` from `site.js`, so it re-renders after every language switch. `site.js`, `languages.js`, `site.css`, navigation, sitemap and homepage were not modified.

## New routes and navigation requirements

The new pages live in subfolders so they do not collide with the existing flat localized pages or the current SEO test scope. Clean URLs depend on Cloudflare Pages directory index resolution.

| Route (EN) | AR | HI | UR |
|---|---|---|---|
| `/knowledge/` | `/knowledge/ar` | `/knowledge/hi` | `/knowledge/ur` |
| `/faq/` | `/faq/ar` | `/faq/hi` | `/faq/ur` |
| `/articles/` | `/articles/ar` | `/articles/hi` | `/articles/ur` |
| `/energy-conservation/` | `/energy-conservation/ar` | `/energy-conservation/hi` | `/energy-conservation/ur` |
| `/installation-guides/` | `/installation-guides/ar` | `/installation-guides/hi` | `/installation-guides/ur` |
| `/news/` | `/news/ar` | `/news/hi` | `/news/ur` |
| `/export/` | `/export/ar` | `/export/hi` | `/export/ur` |

Shared changes still needed (not made here because of ownership limits):

1. Add Knowledge Centre / FAQ / Export links to shared header and footer in `site.js` (or `header()`/`footer()`) and localized labels for ar/hi/ur.
2. Add the 28 new URLs to `public/sitemap.xml` with hreflang alternates when routing/sitemap ownership is available.
3. If new pages should use the shared site shell instead of their own portal header/footer, add them to `pageFiles` / `pagePath` / route map in `site.js` and generate localized top-level shells following the existing build process. Current portal pages are standalone and self-contained.
4. If a `robots` or Cloudflare redirect rule maps official `spf-xps.com` paths, map `/downloads.html` → resources, `/quality.html` → quality, `/about.html` → about, `/projects.html` → projects, `/export.html` → export, `/faq.html` → faq, `/articles/` → articles, `/energy-conservation.html` → energy-conservation.
5. Confirm no conflict with OpenCode changes. This branch touches only owned page shells and new assets/docs.

## Shared files modified

- `public/resources.html`, `ar-resources.html`, `hi-resources.html`, `ur-resources.html`
- `public/quality.html`, `ar-quality.html`, `hi-quality.html`, `ur-quality.html`
- `public/about.html`, `ar-about.html`, `hi-about.html`, `ur-about.html`
- `public/manufacturing.html`, `ar-manufacturing.html`, `hi-manufacturing.html`, `ur-manufacturing.html`
- `public/projects.html`, `ar-projects.html`, `hi-projects.html`, `ur-projects.html`
- `tests/seo.test.js` (PDF allow-list now includes the four new official PDFs)

No modification to `site.js`, `languages.js`, `site.css`, `index.html`, product/applications/quote/contact pages, models or sitemap.

## Maintainability notes

- `scripts/build-portal-pages.js` generates the 28 Knowledge Centre page shells. Run `npm run build:portal` after changing a page title, description or shell markup. Do not edit the generated HTML by hand.
- `public/assets/xps-portal-data.js` is one data object with four keys: `faq`, `installation`, `news`, `articles`. Article keys are the URL slugs, so the data does not repeat `slug` fields.
- Portal breadcrumbs take `[href, label]` pairs. The previous argument order was reversed, which put label text in the `href` attribute. This is fixed and covered by the link check.
- Internal source links in article data use `@product`; the renderer resolves it to the correct localized product page. The download centre link is added once by the renderer.

## Tests run

- `npm run validate` — pass (100 HTML files, 0 errors).
- `npm run lint` — pass.
- `npm test` — pass (36 tests).
- JSDOM smoke checks: resources renders 15 documents, technical filter returns 2, geofoam search returns 2; quality gallery renders 11 certificates; about/manufacturing/projects sections render; all 28 portal pages render an H1 in their language; Arabic/Urdu direction is RTL; FAQ shows 12 entries; articles list shows 11 cards; article detail renders.

## Remaining unverified items

See `source-inventory.md` for the full list. Key items: surface wording in TDS, 20 mm thickness availability, R 0.83 vs 0.88 difference, 1981 vs 1995 start date, old contacts inside PDFs, HPD reference/validity, production capacity and line ranking evidence, project reference permissions, insert dimension table.

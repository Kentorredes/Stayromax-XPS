# STAYROMAX XPS interactive revision — implementation checklist

Scope: Tasks 1–9 on branch `opencode/interactive-website-revision` only.

## Revision 1 — documents and inquiries
- [x] Board technical data: expandable data by grade, units, test conditions, source links, R at selected thickness, material vs assembly note, long-term load warning.
- [x] Document register on resources: metadata (language, size, revision, scope, owner), direct preview + download for board/insert data summaries, request path for issued PDFs (no invented files).
- [x] Geofoam across quote, cart and contact: editable dimensions/volume/rounded quantity draft, grade status (G3 proposed, not orderable), dedicated review option preserved, printable estimate assumptions.
- [x] Meeting request on contact: plant/video/phone, preferred date, Saudi time, company, purpose, SPF confirms availability, explicit WhatsApp/email draft (not sent).
- [x] Homepage shortcuts: Choose a product, Download technical data, Request a quote; compact product links within hero before extended scrolling.

## Revision 2 — selection and specification
- [x] Reusable application template with seven routes (roof, wall, floor/foundation, cold rooms, panels, inserts, Geofoam), direct URLs, static diagrams, layer notes, selection factors, documents, FAQs, prefilled inquiry.
- [x] Roof pilot: conventional vs inverted comparison, membrane position highlighted, designer confirmation list, reused inverted model.
- [x] Block inserts: nine verified designs, cavity measurement guide, quantity, Other profile path, sketch reference carried into draft with attach reminder.
- [x] Geofoam grade table beside results with test conditions; proposed grade excluded from order options.

## Verification
- [x] Update/extend tests for new behavior and Geofoam/quote options.
- [x] `npm run build`, `npm run lint`, `npm run validate`, `npm test`.
- [x] Browser checks desktop/mobile, en/ar/ur/hi, reduced motion, console errors, links.
- [x] Commit on branch only; do not merge or deploy.

## Verification notes
- Built static snapshots with `npm run build` (72 localized pages, 68 indexable URLs).
- `npm run lint`, `npm run validate`, `npm test` (including new Revision 1/2 coverage in `tests/revision.test.js`).
- Browser checks: desktop 1440/1024/800 and mobile 390 widths; en/ar/ur/hi; reduced motion; WebGL 3D; no console errors; draft-only WhatsApp/email/meeting flows; Geofoam estimator → quote prefill; block insert configurator persistence.
- Outstanding integration: issued PDF assets and Freebuff-owned route data/manifest; official company profile still needs company-name confirmation.

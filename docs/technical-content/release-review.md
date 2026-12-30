# Integrated XPS release review

Local candidate on codex/xps-integration. The public site and default branch were not changed.

## Checks completed

- The project test suite passed all 44 tests. HTMLHint scanned 136 files without errors.
- Chrome at 375 CSS pixels with reduced motion checked 19 main routes per language for document width, language and a single main heading. No page errors were observed. This is viewport emulation.
- Reviewed desktop and touch-emulated home, products and document builder screenshots. Local Chrome reported WebGL ready on the homepage with software rendering. Initial transfers for those three pages were roughly 0.65, 0.58 and 0.35 MiB in this local run. This is not a hardware frame-rate or network benchmark.
- All 11 certificate images decoded in each locale. The HPD preview is page 1 of 11. Its publication and expiry dates are printed on that page. No third-party approval or independent validation is implied.
- The four PDFs under assets/docs matched the files served by spf-xps.com/docs byte for byte. The dialog previews use first-page images because production frame restrictions block embedding. Regenerate previews whenever PDFs change.
- Generated one combined PDF per family per language, with an optional company profile in one case. Verified all 12 page counts and compared every attachment page with its source at reduced resolution. Reviewed four localized board covers.
- PDF packages are for review. Board and insert documents are family-specific. Geofoam has no dedicated public datasheet, and G3 is excluded. No certificates are automatically attached.

## Before publishing

1. Confirm the current board thickness range, declared thermal resistance, finish wording and legacy contact information in the PDFs. Product controls retain the 25 mm minimum and approved surface rules.
2. Obtain current Geofoam technical data, complete HPD, certificate coverage and project publication permissions. See [source inventory](source-inventory.md).
3. Check scrolling, device temperature, PDF memory use and draft handoff on physical iOS and Android devices. No customer communications were sent.
4. Verify production security headers, redirects, language links and target domain on a hosted preview. Shared links created locally point to the local server.

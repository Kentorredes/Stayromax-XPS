# STAYROMAX XPS revision — source inventory

Checked on 30 December 2026. Branch: `freebuff/technical-content-revision`.
Source website: https://spf-xps.com/

Verification status values:
- **Verified official file** — file downloaded from the official website and inspected.
- **Published on official site** — content copied from the official HTML page or image; original issued copy not published.
- **Reviewed / retained** — existing workspace file compared with the official site.
- **Needs SPF confirmation** — figure or claim published by SPF but not independently verified.

## Official pages inspected

| Original URL | Title / purpose | Product applicability | Revision / date | Status | Proposed destination | Conflicting information |
|---|---|---|---|---|---|---|
| https://spf-xps.com/downloads.html | Download centre: 4 PDFs, 11 certificates | XPS boards, block inserts, company | Page checked 30 Dec 2026 | Published on official site | `resources.html` (+ ar/hi/ur) | Says "Format PDF · WebP". Certificate links open WebP images, not PDFs. |
| https://spf-xps.com/quality.html | Certificates, quality control, test methods, register | XPS boards Types IV/VI/VII/V; SPF management systems | Certificates issued 11 Jul 2026, valid to 10 Jul 2029 (CAI); UL issued 29 Sep 2026; EPD version 23 Mar 2026, valid to 22 Mar 2031 | Published on official site | `quality.html` gallery + existing test-method content; `resources.html` categories | Gallery has 11 items; register also lists EN 13164 (`KSA-PD-EN-429`) with no gallery image. HPD issuer/validity not stated on page; company profile shows HPD expiry 2029-07-08. |
| https://spf-xps.com/about.html | Company story, production line, plant, offices | Company / XPS | XPS plant opened 2 Feb 2026; group insulation since 1995 | Published on official site | `about.html` verified company record; `news/` | Workspace PRD mentions "Established 1981 (some docs say 1995)". Official about page gives 1995 for group insulation start and 2026 for XPS plant. 1981 is unverified. Line ranking and 60,000 t/year are company statements. |
| https://spf-xps.com/projects.html | Six documented project references and approvals | XPS boards | Reference dates 17 May 2022 – 16 May 2026 | Published on official site | `projects.html` documented references table; existing register preserved | References are submittal/material-review records, not confirmed supply/delivery. Register on this website has 29 rows. ROSHN Sedra date 16 May 2026 matches register row 25. |
| https://spf-xps.com/export.html | Export network, road delivery, order steps | XPS boards, block inserts, geofoam | Page checked 30 Dec 2026 | Published on official site | `export/` page | Fleet size is described as "large number of trucks" with no number. 105-country network, region counts (6+6+7+27+26+10+7+14+2 = 105), capacity 60,000 t/year are company statements. Distances are straight-line, not road distances. |
| https://spf-xps.com/faq.html | FAQ: material, grades, ordering, company | XPS boards, inserts, geofoam | Page checked 30 Dec 2026 | Published on official site | `faq/` page | FAQ says boards "2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9, 10, 12.5, 15 and 20 cm thick" and elsewhere "2–20 cm". Development product selector starts at 25 mm. 20 mm availability needs SPF confirmation. |
| https://spf-xps.com/articles/index.html | Article index, 31 articles | XPS boards, inserts, geofoam | Articles dated 22–26 Dec 2026 | Published on official site | `articles/` list + 11 selected original articles | Official articles are marketing/educational content; facts were cross-checked with quality, FAQ and datasheet pages. |
| https://spf-xps.com/energy-conservation.html | Energy conservation figures and thickness table | XPS boards | Official figures: 2023 & 2024 household energy statistics; SEEC via SPA March 2020 | Published on official site | `energy-conservation/` page | Energy table: 2.5 cm R = 0.83 m²·K/W using λ = 0.030. Datasheet: minimum R = 0.88 at 25.4 mm, 24 °C (ASTM C518). Difference reported on the page and in this inventory. |
| https://spf-xps.com/applications/geofoam.html | XPS geofoam application, standards, FAQ | Geofoam | Page checked 30 Dec 2026 | Published on official site | `resources.html` geofoam category; `articles/?slug=geofoam-applications`; `installation-guides/` | No public geofoam PDF is listed on the official downloads page. Standard block 2500 × 700 × 400 mm, 0.70 m³ confirmed. Geofoam is compared at 1% strain, not the 10% board test. |
| https://spf-xps.com/xps-boards.html | XPS boards data, types, dimensions, U-value table | XPS boards | Page checked 30 Dec 2026 | Published on official site | Cross-check for resources and articles | Thickness list includes 2 cm to 20 cm; development selector starts at 25 mm. |

## Official documents downloaded and stored

All files below are kept in `public/assets/docs/`.

| Original URL | Stored file | Title | Product applicability | Revision / date in file | Size | Status | Proposed destination | Conflicting information |
|---|---|---|---|---|---|---|---|---|
| https://spf-xps.com/docs/xps-technical-data.pdf | `assets/docs/xps-technical-data.pdf` | XPS Technical Data Sheet | XPS boards Types IV/VI/VII/V | No revision date printed; footer uses old contact/brand details | 3.1 MB, 4 pages | Verified official file | Resources direct download + preview | Text says boards produced in smooth, rough and grooved surfaces. Product rule: insulation boards are smooth only; rough finish is exclusive to Type 13 block inserts. Cover shows 20 mm; datasheet table starts at 25 mm. Footer email is info@stayromax.com and phone +966 13 837 7766 (older contact data). Type V density shown as "48" not "≥48" in one row. |
| https://spf-xps.com/docs/xps-block-insert-technical-data.pdf | `assets/docs/xps-block-insert-technical-data.pdf` | XPS Block Insert Technical Data | Type 13 block inserts | No revision date printed | 0.5 MB, 1 page | Verified official file | Resources direct download + preview | Rough surface noted for cement adhesion — consistent with product rule. Insert density bands (30–32, 32–35, 38–42, 42–45 kg/m³) differ from board bands; do not reuse board data for inserts. Size line extraction is unclear for length/width; confirm insert dimensions against drawing. |
| https://spf-xps.com/docs/xps-msds.pdf | `assets/docs/xps-msds.pdf` | Material Safety Data Sheet (MSDS) | XPS insulation boards | No revision date printed; carrier name registered as Al-Sharq Polystyrene Factory Company Ltd. | 1.1 MB, 8 pages | Verified official file | Resources direct download + preview; installation storage guidance | Emergency contact in file is [+966 13 837 7166], which differs from approved XPS contact +966508886726. Use approved contact on website; flag to SPF for MSDS update. |
| https://spf-xps.com/docs/xps-company-profile.pdf | `assets/docs/xps-company-profile.pdf` | SPF XPS Company Profile (official issue) | Company, boards, inserts | No revision date on cover; 22 pages EN/AR | 14.2 MB | Verified official file | Resources corporate direct download + preview | Existing workspace file `assets/stayromax-xps-profile.pdf` (13.3 MB, 22 pages) was compared and retained, not overwritten. Text extraction matches; file size and layout differ slightly. Both use Al-Sharq Polystyrene Factory Co. Ltd. name. |
| Existing `public/assets/stayromax-xps-profile.pdf` | `assets/stayromax-xps-profile.pdf` | STAYROMAX XPS Company Profile (retained copy) | Company | 22 pages EN/AR; no cover revision date | 13.3 MB | Reviewed / retained | Kept for existing site links and listed as retained copy | Not overwritten. Confirm which edition a submittal requires. |

## Certificates and declarations (official quality page)

Images stored in `public/assets/images/certs/`. Existing ISO/GRS/Saudi Made images were kept; `ul.webp`, `epd.webp`, `hpd.webp` were added from the official site.

| Certificate / declaration | Issuer | Reference | Product scope | Validity / date | Status |
|---|---|---|---|---|---|
| UL 723 Certificate of compliance | UL | UL-US-26134661-0 | XPS boards, tested specimens | Issued 29 Sep 2026; expiry not stated | Published on official site |
| UL 723 test report | Thomas Bell-Wright Saudi Arabia Ltd. | ZJ836-1 | Tested specimens; tested 2 Feb 2026 | Tested 2 Feb 2026 | Published on official site (data only) |
| EPD — Type IV | The International EPD System | EPD-IES-0028907 | XPS boards, Type IV | Version 23 Mar 2026, valid to 22 Mar 2031 | Published on official site |
| EPD — Type VI | The International EPD System | EPD-IES-0028906 | XPS boards, Type VI | Version 23 Mar 2026, valid to 22 Mar 2031 | Published on official site |
| EPD — Type VII | The International EPD System | EPD-IES-0028908 | XPS boards, Type VII | Version 23 Mar 2026, valid to 22 Mar 2031 | Published on official site |
| EPD — Type V | The International EPD System | EPD-IES-0028909 | XPS boards, Type V | Version 23 Mar 2026, valid to 22 Mar 2031 | Published on official site |
| HPD | Issuer unconfirmed, prepared by ToxServices LLC | 20990485 | XPS insulation boards | 2026-07-14 to 2029-07-08 | See hpd.webp, first page only |
| ISO 9001:2015 | Certification Assurance International (CAI) | KSA-Q-900429 | Manufacture and supply of XPS products | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| ISO 14001:2015 | CAI | KSA-E-140429 | Manufacture and supply of XPS products | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| ISO 45001:2018 | CAI | KSA-H-450429 | Occupational health and safety | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| ISO 50001:2018 | CAI | KSA-N-500429 | Energy management | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| ISO/IEC 17025:2017 | CAI | KSA-TL-17025-429 | Testing laboratory competence | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| EN/ISO 14021:2021 | CAI | KSA-EN-EL-429 | Environmental labelling | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| GRS 4.0 | CAI | KSA-GRS-429 | Global Recycled Standard | Issued 11 Jul 2026, valid to 10 Jul 2029 | Published on official site |
| EN 13164:2012+A1:2015 | CAI | KSA-PD-EN-429 | XPS products for buildings | Issued 11 Jul 2026, valid to 10 Jul 2029 | Register listing only; no gallery image on official page |
| Saudi Made Programme member | Saudi Made programme | Not stated | SPF / STAYROMAX XPS | Membership; expiry not stated | Published on official site |

No certificate was presented as expired. Certificate images are summaries from the official website; issued originals were not published for download. This is stated on the Quality page.

## Conflicts and items for SPF review

1. **Board surfaces** — official TDS mentions smooth, rough and grooved surfaces. Website rule and block-insert TDS support smooth boards only and rough finish exclusive to Type 13 block inserts. The website states this and flags the TDS text.
2. **Board thickness range** — official FAQ and board page list 20–200 mm; development selector starts at 25 mm; TDS cover shows 20 mm, table starts at 25 mm. Confirm whether 20 mm is currently produced.
3. **Thermal resistance** — energy page table gives R 0.83 m²·K/W at 2.5 cm (λ = 0.030); datasheet gives minimum R 0.88 m²·K/W at 25.4 mm, 24 °C (ASTM C518). Both figures shown with a note.
4. **Company start date** — workspace PRD says 1981 (some docs 1995); official about page gives 1995 for EPS insulation start and 2 Feb 2026 for the XPS plant. 1981 is not published.
5. **Contact details inside PDFs** — TDS uses info@stayromax.com and old phone; MSDS uses emergency +966 13 837 7166. Website uses approved info@spf-xps.com and +966508886726.
6. **Company profile editions** — existing site copy and official issue are both 22 pages and textually aligned; existing file retained, official file added. Confirm which edition should be the single public profile.
7. **HPD validity** — The local HPD preview shows identifier 20990485, publication 2026-07-14 and expiry 2029-07-08. Request all 11 pages and verify current status before treating it as project evidence.
8. **Production figures and rankings** — 60,000 t/year, 7th longest line worldwide, longest in GCC, 50,000 m² factory and 105-country network are SPF-published company statements. Not independently verified.
9. **Projects** — six official references are material submittal/review records, not confirmed purchase orders or deliveries. Confirm reference permissions before external use.
10. **Insert dimensions** — block insert TDS text extraction shows thicknesses 60, 75, 100 mm and rough surface; confirm current insert size table with SPF.

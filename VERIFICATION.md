# Verification record — 15 November 2026

## Automated checks passed

- `npm run check`: TypeScript checks for .ts modules, all **19** geometry tests, Astro static compilation, generated HTML and internal-link checks.
- The engine covers plain cloth/zero repeat, exact and just-past repeat boundaries, full repeats longer than cuts, top versus raw phases, half-drop adjacency, odd widths per panel, equal pairs, differing drops, seam/hem thresholds, once-only reserve/rounding, equivalent inch/centimetre values, invalid numbers/names and the 50-cut/three-window limits.
- The original six-cut example independently specifies starts 54, 310, 566, 822, 1078 and 1334 cm; the calculated ends, gaps, 1544 cm consumption and **15.75 m** purchase match it.
- Static output: ten requested pages plus 404, unique titles/descriptions, canonical URLs, existing internal links/assets, default noindex HTML, robots.txt and a ten-URL sitemap.
- Public-launch guards reject a localhost origin or missing publisher/contact details. The configuration loads local .env values while preserving explicitly supplied hosting environment values.
- Updated to Astro 7.4.12 after the initial dependency advisory check. The subsequent install audit reported **zero vulnerabilities**. This is a point-in-time report, not a future guarantee.

## Observed in the local in-app browser

- Homepage original SVG, navigation and desktop composition inspected visually.
- Worked example renders six cuts and 15.75 m; rows match the independently written record.
- Editing a measurement hides the old plan, including the printable record.
- Blank width produces a focused alert; error wording was refined to avoid concatenating the unit into the field name.
- Switching to inches converts inputs and produces 17.224 yd for the same straight-repeat example (rounded display), equivalent to 15.75 m.
- Half-drop mode displays experimental warnings in the input section, result and printable labels, with alternating top phases.
- Third-window addition disables further additions. Removal works. Plain-cloth mode disables repeat inputs and produces zero matching gaps.
- Optional save, restore and forget operations report the expected state. Restore brings back saved inputs without keeping stale results. Test-created storage was removed.
- Responsive layout inspected at a requested mobile viewport of 390 × 844; document scroll width and client width were both 375 CSS px after the embedded browser's viewport/scrollbar handling. No whole-page horizontal overflow observed. Dense result tables have their own labelled scroll regions.
- Updated output explicitly includes finished drop in the panel table and piece labels.
- No console warnings/errors were observed in the inspected browser log sample.

## Limitations and checks still required

- **No practitioner review or real-fabric fixture validation.** Half-drop remains experimental; numerical phase checks do not prove physical side-edge compatibility. No reviewer credentials have been fabricated.
- **Print verification incomplete.** The standard `window.print()` button was exercised in the embedded browser; its input command timed out and no inspectable print preview was returned. A4/Letter print CSS, repeated table headers, break-aware labels and hidden editor controls are implemented, but native Chrome/Firefox/Safari print previews and physical output remain unchecked.
- Browser inspection used the provided Chromium-based in-app browser. Native Chrome, Firefox and Safari were not tested. No claim of cross-browser certification.
- Accessibility semantics, labels, focus, keyboard-operable standard controls, live status and equivalent tables are implemented; full screen-reader, keyboard-only and contrast audits remain manual launch checks.
- No deployed-host, production redirects, real contact email delivery, Search Console, ads, affiliate conversions or consent integrations were tested. Those services are absent or disabled.
- No commercial validation notes were supplied. This build is not evidence of traffic, revenue or market fit.

Build output is in `dist/`. Reproduction commands and hosting instructions are in README.md. No deployment performed.

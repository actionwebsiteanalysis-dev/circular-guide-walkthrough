# Circular guide walkthrough

A static site that guides suppliers through the circular guide and links them to the right pages of the PDF. Plain HTML, CSS and JavaScript: no build step, no server, no network calls, no AI service.

## What it does

- **Find your route**: product type, product or packaging, then eight standard questions (two per strategy, answered Yes / Partly / No / Not sure) and one on how much change is realistic. Yes scores 2 and Partly 1, shown as a share of the strategy's maximum; the best one or two (at least half) are recommended, with equal scores labelled "Equal fit", the reasons, and the guide pages and examples that fit. For dissipating products the Use answers count towards Design, as the guide has no Use chapter for them. The result links to the hub's AI page with type, scope and strategy preselected, and carries a notice to treat it as guidance and check with the Action sustainability team before radical changes. If nothing scores, all four strategies are listed, easiest first. The questions live in `data.js` (`questions`, `scope`); the scoring in `app.js` (`scoreStrategies`). Answers stay in the link only, nothing is stored or sent.
- **Framework**: the 3 x 4 grid of product types and strategies, each cell linking to its page.
- **Examples**: all 81 examples from the guide, filterable by type, strategy and difficulty.
- **Guide map**: the guide's structure, glossary terms and appendix topics.

PDF references open `guide/Circular-Report-Action.pdf#page=N` in a separate tab. Homepage and AI navigation remain available throughout. Completed routes travel in reference-page links (`return=`), so Back to my route works after reloading or sharing. Example filters and search are retained in the URL; See all examples keeps the result difficulty limit. Guide-map titles are clickable.

## Settings

Edit `config.js` only:

- `pdfUrl`: where the PDF is served from (relative or absolute). Empty shows page numbers without links.
- `hubUrl`: the supplier homepage. Its header/footer/logo links have a working HTML fallback; AI links use this base URL.

If the guide is re-issued, replace the PDF in `guide/` and update page numbers and examples in `data.js`.

## Local preview

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

Open http://127.0.0.1:8766/ from this folder.

## Hosting

GitHub Pages, branch `main`, folder `/`. `.nojekyll` keeps it buildless. Everything in this repository, including the PDF, is public.

## Final guide and public navigation copy

The final client source is `../Circular Report Action.pdf` (37 pages, supplied 4 December 2026). The earlier `../Circular Report Action 3.1.pdf` is retained only as historical source material. The final edition has no durability appendix; the main strategy chapters and all 81 examples retain their page numbers. `data.js` carries the edition and page count. Durability links now use pages24and26; glossary35–36.

`../scripts/repair_guide_navigation.py` produces `guide/Circular-Report-Action.pdf` from the untouched final source using bundled Python with pypdf, pdfplumber and reportlab. It normalises internal destinations, fixes the multiple-use Recycling packaging link, makes contents rows clickable, adds chapter bookmarks and Homepage/Contents/Previous/Next links in the existing bottom margin, and completes the Figure2 homepage link. Original text, artwork and37pages are preserved. The old `guide/Circular-Report-Action-3.1.pdf` URL serves identical final bytes for compatibility; all current website and prompt links use the canonical filename.

Re-run the script before publishing another PDF revision, and verify both destinations and rendering.

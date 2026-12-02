# Circular guide walkthrough

A static site that guides suppliers through the circular guide and links them to the right pages of the PDF. Plain HTML, CSS and JavaScript: no build step, no server, no network calls, no AI service.

## What it does

- **Find your route**: product type, product or packaging, where you can act, how ambitious. Ends with the guide pages and examples that fit.
- **Framework**: the 3 x 4 grid of product types and strategies, each cell linking to its page.
- **Examples**: all 81 examples from the guide, filterable by type, strategy and difficulty.
- **Guide map**: the guide's structure, glossary terms and appendix topics.

Every link opens `guide/Circular-Report-Action-3.1.pdf#page=N`.

## Settings

Edit `config.js` only:

- `pdfUrl`: where the PDF is served from (relative or absolute). Empty shows page numbers without links.
- `hubUrl`: the start page with the four choices. Empty hides the back link.

If the guide is re-issued, replace the PDF in `guide/` and update page numbers and examples in `data.js`.

## Local preview

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

Open http://127.0.0.1:8766/ from this folder.

## Hosting

GitHub Pages, branch `main`, folder `/`. `.nojekyll` keeps it buildless. Everything in this repository, including the PDF, is public.

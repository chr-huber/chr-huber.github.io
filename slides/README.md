# Slides

One folder per talk, listed on `presentations.html` via `js/presentations-data.js`.

## Naming

```
slides/YYYY-MM-DD-topic-venue/
```

- Date of the talk, then a short topic slug, then the venue. Lowercase, hyphens only.
- Reuse the topic slug across talks of the same project (e.g. `reproducibility`, `ream`).
- Entry file is always:
  - `index.html` for HTML decks (Quarto / xaringan), so the URL is `slides/<folder>/`
  - `slides.pdf` or `slides.pptx` otherwise

Examples: `2024-01-10-reproducibility-uq/index.html`, `2026-11-19-what-matters-hu-berlin/slides.pdf`.

## Adding a talk

1. Render the deck elsewhere (sources stay in the project folder, not here).
2. Copy only the output into a new folder: `index.html` plus what it loads
   (`*_files/`, `figures/`, logos, CSS). No `.qmd`, `.Rmd`, `.Rproj`, data, or papers by others.
   Quarto: render with `output-file: index.html` so the files folder is named `index_files/`.
3. Add an entry to `js/presentations-data.js` with
   `url: 'slides/YYYY-MM-DD-topic-venue/index.html'`.

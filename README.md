# Alaa Mohamed — portfolio site

A static site. No build step, no framework, no dependencies to install.
Open `index.html` and it works, or drop the folder into a GitHub Pages repo.

```
index.html
css/style.css        all styles + the two fonts (inlined, subset)
js/main.js           nav, scroll reveal, copy-email
js/scene.js          the Three.js hero (loads three r160 from jsDelivr)
assets/favicon.svg
assets/og.jpg        1200x630 social preview
assets/thumbs/*      project screenshots
```

## Publishing to GitHub Pages

The live site is `alaamohamed2002.github.io/portfolio-site`, so the repo is
`Alaamohamed2002/portfolio-site` and Pages serves the root of the default branch.

1. Delete the old files in the repo (`index.html`, `css/`, `js/`, `img/` …).
2. Copy the contents of this folder into the repo root — `index.html` must sit at the top level.
3. Commit and push to `main`.
4. Settings → Pages should already point at `main` / root. Give it a minute.

Nothing here needs a build, a `package.json` or a workflow file.

## Editing content

Everything is in `index.html`, written plainly. Project cards are `<article class="card">`
blocks in the "Selected work" section; copy one and change the text, the `src` of the
thumbnail, the tags and the two links.

Two things worth knowing:

- **Fonts are inlined** in `css/style.css` as base64 (Instrument Serif + Inter, cut down to
  the characters this page uses). That keeps the page fast and means the site looks right
  even when opened straight from disk. If you rewrite copy with unusual characters and a
  glyph looks like a fallback, either swap in the full Google Fonts link or re-subset.
- **Three.js is pinned** to `three@0.160.0` from jsDelivr, loaded with a dynamic `import()`
  inside `js/scene.js`. To move versions, change `THREE_URL` there. If the CDN or WebGL is
  unavailable, the hero falls back to its CSS gradient without breaking anything.

## Contact

The contact section uses a `mailto:` link plus a copy-to-clipboard button. There is no
form and no backend, so nothing to maintain.

# Churnaut website

Static site, no build step, no dependencies. Serve the folder with any web server:

    python3 -m http.server 8080

| File | What it holds |
| --- | --- |
| `index.html` | All content, readable without JavaScript. The generic version of every line lives here. |
| `assets/styles.css` | Panels, paint and every layout. Each role is a block of `--x --y --w --h` rules on a 24 x 16 grid (12 columns on phones). |
| `assets/site.js` | `COPY` (role wording), `ORDER` (section order), type fitting, and the small working demos. |
| `assets/fonts/` | Anybody and Instrument Sans, self-hosted. Both are under the SIL Open Font License; keep the two `OFL-*.txt` files with them. |
| `llms.txt`, `robots.txt`, `sitemap.xml` | For AI assistants and search engines. |

## Design rules
- One steel frame, no gaps. Panels share walls, and a chrome joint sits where walls meet.
- Bare grey is generic. Deep paint means the page has been adapted.
- Yellow is reserved for "you": the token, the changed words, the controls.
- Headlines are set in Anybody and stretched on its width axis to touch both walls. Nothing is scaled.
- Type is measured before it is stretched, so `headFont()` in `site.js` waits for the font first. Fonts are not preloaded, because that delayed the first paint. The `latin-ext` and `vietnamese` files load only when a typed name needs them.

## Useful links
`/#for-founder`, `/#for-sdr` and `/#for-revops` open the page already adapted.

## Replace before launch
- The setup snippet, its URL and the `data-swap` and rule syntax are illustrative.
- `https://churnaut.com/` is assumed in the canonical link, structured data, sitemap and share image.

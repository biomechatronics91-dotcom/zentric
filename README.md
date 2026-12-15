# ZENTRIC web v7 (preview, not deployed)

Static site, English only. Open `index.html` through any static server (e.g. `python3 -m http.server`) to preview.

- Edit content in `src/` (`home.html`, `market.html`, `faq.html`, `sources.html`, `footer.html`, `subhead.html`), then run `python3 src/build.py` to regenerate `index.html`, `market/`, `faq/`, `sources/`.
- Styles: `assets/css/site.css`. Behaviour: `assets/js/site.js`.
- Forms keep the Netlify names `contact` and `brief` with honeypot `bot-field`. They only submit on a Netlify deploy.
- Deploying requires explicit approval from C. zentrik.netlify.app is currently private.

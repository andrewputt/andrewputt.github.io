# Andrew Putt — Portfolio

Personal portfolio for UX/UI, Product Design, and HCI roles.
Plain HTML, CSS, and JavaScript. No build step, no dependencies, no backend.

## Structure

```
.
├── index.html               # the whole site, including the four case-study dialogs
├── 404.html                 # GitHub Pages "not found" page
├── .nojekyll                # serve files as-is (no Jekyll processing)
├── robots.txt
├── LICENSE                  # content: all rights reserved · code: MIT
├── README.md
└── assets/
    ├── css/styles.css
    ├── js/theme-init.js     # sets theme before first paint (external because of the CSP)
    ├── js/main.js           # theme toggle, menu, filters, dialogs, copy-email
    ├── img/                 # screenshots, thumbnails, favicon
    ├── fonts/               # optional self-hosted fonts (empty by default)
    └── resume/Andrew-Putt-Resume.pdf   # PLACEHOLDER, replace before publishing
```

All paths are relative (`./assets/...`), so the site works at `username.github.io/repo-name/` and at a root domain.

## Deploy to GitHub Pages

1. Create a repository (for example `portfolio`) and push these files to the `main` branch, at the repository root.
2. Go to **Settings → Pages → Build and deployment**, set **Source: Deploy from a branch**, then **Branch: `main` / `(root)`**, and save.
3. After a minute the site is live at `https://<username>.github.io/<repo>/`.

To preview locally: `python3 -m http.server 8000`, then open http://localhost:8000.

## Before you publish: checklist

- [ ] Replace `assets/resume/Andrew-Putt-Resume.pdf` with the real résumé (same file name).
- [ ] Replace `YOUR-HANDLE` in the LinkedIn and GitHub links in `index.html`.
- [ ] Add screenshots where the case studies show dashed placeholders. Each placeholder has a commented `<img>` line above it with the expected file name. Write specific `alt` text for each image.
- [ ] Confirm the timelines and roles in each case study's overview.

## Privacy & security

- **No tracking.** No analytics, cookies, pixels, or third-party scripts. The only stored value is the theme choice (`localStorage.theme` = `light` or `dark`).
- **No external requests.** System font stack, so no font CDN. Everything loads from this repository.
- **Content Security Policy** (meta tag): `default-src 'self'`, `script-src 'self'` (no inline scripts), `style-src 'self'`, `connect-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. The 404 page allows only its own inline stylesheet, by SHA-256 hash.
- **Referrer:** `<meta name="referrer" content="no-referrer">`, and every `target="_blank"` link has `rel="noopener noreferrer"`.
- **No secrets.** There are no API keys, tokens, phone numbers, or addresses in the repository.
- **Limitation:** GitHub Pages can't set HTTP response headers, and some directives (`frame-ancestors`, `X-Frame-Options`) are ignored when set by a meta tag. To get those, put the site behind a host or CDN that lets you set headers (Cloudflare, Netlify).

## Accessibility (WCAG 2.1 AA)

Semantic landmarks, a skip link, visible `:focus-visible` rings, 44px touch targets on icon buttons, text contrast of at least 4.5:1 in both themes, `aria-pressed` on filter chips, `aria-live` status messages for filtering and copying, native `<dialog>` modals (focus stays inside, Esc closes, focus returns to the card), and all motion turned off under `prefers-reduced-motion`.

## Optional: self-hosted font

The site uses a native font stack. To use Inter, place `Inter-Variable.woff2` in `assets/fonts/` and add this to the top of `styles.css`:

```css
@font-face {
  font-family: "Inter";
  src: url("../fonts/Inter-Variable.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
```

## Rights

© 2026 Andrew Putt. All rights reserved.

The source code is public so it can be viewed, and the HTML/CSS/JS is MIT-licensed. **All portfolio case studies, designs, copy, research findings, and visual assets are proprietary and may not be reproduced without permission.** See [`LICENSE`](./LICENSE).

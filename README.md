# LingoMosaic website

Bilingual (Arabic first, English second) static website for LingoMosaic, a certified translation office in Port Sudan. It is built with [Eleventy](https://www.11ty.dev/) v3, plain CSS and vanilla JavaScript, and is hosted on GitHub Pages.

- Arabic pages live under `/ar/`, English under `/en/`. The root `/` shows the Arabic home page.
- 45 pages per language: home, services (hub + 9), documents (hub + 11), embassies (hub + 4), guides (hub + 4 articles), pricing, quote, contact, ordering from abroad, for businesses, about, quality, languages, FAQ, careers, privacy and terms. There is also a bilingual 404 page.
- Missing business information is marked `TODO-LM` in the data files and shown on the site as a placeholder. See [TODO.md](TODO.md) for the full list.

## Install

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
```

## Work on the site

```bash
npm run dev      # builds and serves at http://localhost:8080, reloading on every change
npm run build    # builds the finished site into _site/
npm run check    # checks every internal link and anchor in _site/, and fails if a raw TODO-LM is visible
```

Two helper scripts need a Chromium-based browser (Edge or Chrome). If yours is not at the default Edge path, set `CHROME_PATH` to it.

```bash
node scripts/serve.mjs _site 8081                         # serve the built site (gzip, like GitHub Pages)
npm run og -- --base http://localhost:8081                # regenerate the social images in src/assets/og/
npm run shots -- --base http://localhost:8081 --paths /en/,/ar/ --widths 1440,768,390   # screenshots + overflow check
```

## Where things are

```
src/
  _data/          all content and business facts (edit these)
  _includes/      layouts, partials and macros (shared page parts)
  pages/          one template per page type
  guides/ar|en/   guide articles in Markdown
  assets/css/     tokens, base, layout, components, scene, motion (bundled into one site.css)
  assets/js/      scene, nav, motion, ui, quote, estimator, careers
  assets/og/      1200×630 social images, one per section and language
eleventy.config.js  filters, global data and build settings
scripts/            link check, local server, screenshots, OG images
```

## Edit content (data files)

Almost all text and facts live in `src/_data/`. Anything with two languages is written as `{ "ar": "…", "en": "…" }`.

| File | What it holds |
| --- | --- |
| `site.json` | Domain, name, phone, WhatsApp, email, address, hours, social links, payment methods, map and Google links, Formspree, analytics, licensing authority, courier, file retention, legal review date, stats, reviews |
| `i18n.json` | Interface text: menus, buttons, labels, form messages |
| `services.json` | The 9 services and their page content and FAQs |
| `documents.json` | The 11 document types and their page content and FAQs |
| `embassies.json` | The 4 embassy group pages, including `lastReviewed` |
| `guides.json` | Guide topics and the list of guides (title, summary, date, related pages) |
| `pricing.json` | Price table rows, the urgent surcharge and interpretation rates |
| `faq.json` | The FAQ page, grouped. Items with `"home": true` also appear on the home page |
| `languages.json` | The 24 languages with native and localised names |
| `team.json` | Three translator profiles |
| `clients.json` | Client names and logos (logos are in `src/assets/clients/`) |
| `process.json`, `why.json`, `certification.json` | Home and about page building blocks |

To fill in a placeholder, replace `"TODO-LM"` with the real value and rebuild. When every document price and the urgent percentage are numbers, the price estimator appears on the Pricing page automatically.

Do not edit `_site/`. It is rebuilt from `src/` every time.

## Add a guide

1. Add an entry to `items` in `src/_data/guides.json`:

   ```json
   {
     "slug": "my-new-guide",
     "topic": "embassies",
     "order": 5,
     "published": "2027-01-15",
     "title":   { "ar": "…", "en": "…" },
     "short":   { "ar": "…", "en": "…" },
     "summary": { "ar": "…", "en": "…" },
     "embassies": ["gulf-states"],
     "documents": ["university-degree"],
     "services":  ["academic-translation"]
   }
   ```

   `topic` is one of `embassies`, `education` or `civil`.

2. Create `src/guides/ar/my-new-guide.md` and `src/guides/en/my-new-guide.md`:

   ```markdown
   ---
   layout: layouts/guide.njk
   lang: en
   guide: my-new-guide
   order: 5
   permalink: /en/guides/my-new-guide/
   points:
     - First point for the summary box.
     - Second point.
   ---

   Introduction paragraph…

   ## First section
   …
   ```

   Every `##` heading becomes an entry in the table of contents. Reading time is calculated automatically. The page gets the embassy disclaimer, a WhatsApp call to action, related guides and Article structured data automatically.

3. Run `npm run build` and `npm run check`. The guide appears on the guides hub, in the footer, in the sitemap and in related links.

## Switch on reviews

Reviews are built but hidden, because there are no Google reviews yet. Never add reviews that are not real.

1. In `src/_data/site.json`, set `googleReviewLink` to your Google Business Profile review link.
2. Fill in `reviews`:

   ```json
   "reviews": {
     "enabled": true,
     "rating": 4.9,
     "count": 23,
     "items": [
       { "rating": 5, "author": "Name as shown on Google", "text": { "ar": "…", "en": "…" } }
     ]
   }
   ```

   Copy the reviews word for word from Google. Translate them only if you mark the translation as such.

3. Rebuild. The reviews block appears on the home page with a "Leave a review" button.

## Change the domain

The domain is set in one place: `url` in `src/_data/site.json` (for example `"https://www.example.com"`, without a trailing slash). Canonical links, hreflang, the sitemap, structured data, social images, `robots.txt` and the `CNAME` file are all generated from it.

After changing it, update the custom domain under the repository's **Settings → Pages**, and update your DNS records with your domain provider.

## Deployment

The site deploys automatically with GitHub Actions (`.github/workflows/deploy.yml`):

1. In the repository on GitHub, go to **Settings → Pages** and set **Source: GitHub Actions** (one-time setup).
2. Push to the `main` branch. The workflow installs dependencies, runs `npm run build`, runs `npm run check` (the deploy stops if a link is broken or a raw `TODO-LM` is visible) and publishes `_site/` to GitHub Pages.
3. You can also run it by hand from the **Actions** tab ("Build and deploy to GitHub Pages" → "Run workflow").

## Standards the site keeps

- Business facts are used exactly as given. Missing facts show a placeholder, never a guess.
- Works without JavaScript: all text is visible and all links work. Motion is switched off for visitors who prefer reduced motion.
- Accessibility: skip link, keyboard-usable menus, accordions and forms, visible focus, WCAG AA contrast, 44 px tap targets, 16 px form inputs.
- Fonts (Cairo, Inter, Sora) are self-hosted in `src/assets/fonts/` under the SIL Open Font License. Lenis is the only runtime library.

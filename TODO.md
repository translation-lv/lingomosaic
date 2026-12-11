# TODO: information needed from LingoMosaic

The site never invents facts. Every missing value is stored as `"TODO-LM"` in `src/_data/` and shows a visible placeholder on the site ("—", "قريباً" / "Coming soon", "السعر عند الطلب" / "Price on request").
Replace the value in the file named, run `npm run build`, and the placeholder disappears. Where a value has an Arabic and an English version, fill in both (`{ "ar": "…", "en": "…" }`).

To list every remaining placeholder: `grep -rn "TODO-LM" src/_data`

## Prices

File: `src/_data/pricing.json`. Use plain numbers, e.g. `"sdg": 15000`. The price estimator on the Pricing page switches on automatically once **every document price and the urgent percentage** are numbers.

- [ ] `currency.abroad`: the currency for customers abroad (e.g. `"USD"` or `"EGP"`). It appears in the "From abroad" column heading; each row's `abroad` value fills that column.
- Official documents, price per page (`groups[documents].rows[*].sdg`, and `.abroad` if used):
  - [ ] Birth certificate
  - [ ] Marriage certificate
  - [ ] Passport
  - [ ] National ID
  - [ ] University degree
  - [ ] Academic transcript
  - [ ] Driving licence
  - [ ] Police clearance certificate
  - [ ] Bank statement
  - [ ] Power of attorney
  - [ ] Medical report
- General translation:
  - [ ] Per page (`per-page`)
  - [ ] Per word, long documents (`per-word`)
- [ ] Urgent surcharge, percent added to the price (`urgent.percent`)
- Interpretation:
  - [ ] Per hour (`interp-hour`)
  - [ ] Per full day (`interp-day`)
- [ ] Volume and contract pricing for businesses (`site.json` → `business.volumePricing`, ar/en text)

## Payment details

File: `src/_data/site.json` → `payment[*].details` (account number, name or handle as customers should see it).

- [ ] Bankak (Bank of Khartoum)
- [ ] Vodafone Cash
- [ ] InstaPay
- [ ] Invoicing for organisations (`business.invoicing`, ar/en text): what an invoice includes, and who to ask

## Licensing authority

- [ ] `site.json` → `licensingAuthority` (ar/en): the name of the body that licenses or swears your translators. Shown in "How certification works" on About, Quality and service pages.

## Team

File: `src/_data/team.json`, three profiles. For each: `name`, `languages`, `qualification` (ar/en) and `photo` (path to an image in `src/assets/`, e.g. `/assets/team/name.webp`, square, about 400 px). Until a photo is set, the logo mark is shown.

- [ ] Translator 1
- [ ] Translator 2
- [ ] Translator 3

## Map / Google links

File: `src/_data/site.json`.

- [ ] `googleMapsLink`: the share link of the office on Google Maps. Until then, "Open in Google Maps" searches for the Plus Code H8363+RP.
- [ ] `mapEmbedUrl`: the embed URL from Google Maps → Share → Embed a map (only the `src` value). When set, the contact page shows the live map instead of the illustration.
- [ ] `googleReviewLink`: the "Ask for reviews" link from your Google Business Profile. Needed before switching on reviews (see README).

## Formspree

- [ ] `site.json` → `formspreeEndpoint`, e.g. `"https://formspree.io/f/abcdwxyz"`. Optional. When set, the quote form also emails the text fields to you; WhatsApp still opens either way. The privacy policy updates itself to mention Formspree.

## Analytics

- [ ] `site.json` → `analytics.cloudflareToken`: the token from Cloudflare Web Analytics (cookieless). When set, the script is added to every page and the privacy policy updates itself.

## Courier

- [ ] `site.json` → `courier` (ar/en): courier partner(s), countries, typical cost and time for sending stamped originals abroad. Shown on "Ordering from abroad".

## Legal review

- [ ] Have the Privacy policy (`src/pages/privacy.njk`) and Terms (`src/pages/terms.njk`) reviewed. Then set `site.json` → `legalReviewed` to the review date, e.g. `"2027-01-15"`. This removes the "awaiting legal review" notice.
- [ ] `site.json` → `fileRetention` (ar/en): how long customer files are kept before deletion, e.g. "30 days after delivery". Shown on Quality and Privacy.
- [ ] Confirm the careers requirements in `src/pages/careers.njk` (written as general requirements for translators and interpreters).

## Embassy page review dates

File: `src/_data/embassies.json` → `lastReviewed` for each page, as a date (`"2027-01-15"`). Each page shows "Page last reviewed: …" under the "Requirements change" notice. Review the page content against current embassy rules before setting the date.

- [ ] Gulf states
- [ ] Egypt
- [ ] Europe, UK & North America
- [ ] Sudanese authorities

## Other checks (not placeholders)

- [ ] Read the four guides in both languages (`src/guides/ar/`, `src/guides/en/`) and confirm the advice matches your experience.
- [ ] Remove the stray folder `G:\Lingo%20Web\` (created by mistake during OG image generation; contains only copies of the OG images and can be deleted).

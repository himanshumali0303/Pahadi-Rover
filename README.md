# Pahadi Rovers

A modern, mobile-responsive website for **Pahadi Rovers** — a café and hotel/stay property in the hills of Himachal Pradesh.

Built with **React 19 + Vite**, **JavaScript (JSX)** and **Tailwind CSS v4**.

## Pages

- `/` — Home (hero, welcome, café, rooms, why stay, gallery, location, CTA)
- `/about` — About us
- `/cafe` — The café
- `/cafe/menu` — Café menu (categories, items, prices)
- `/rooms` — Rooms & stay
- `/gallery` — Image gallery
- `/contact` — Contact & room enquiry (sends via WhatsApp)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm run preview
```

## Setting the site URL

The production domain should be set before you deploy, otherwise links that
depend on it are suppressed (see SEO notes below).

```bash
# recommended: environment variable
VITE_SITE_URL=https://pahadirover.com npm run build
```

## Replacing placeholders

All business details and placeholder images are centralized so the owner can swap them in one place:

| What | Where |
| --- | --- |
| WhatsApp number (booking number) | `src/lib/whatsapp.js` → `WHATSAPP_NUMBER` |
| Phone, email, address, socials, site URL | `src/data/site.js` → `SITE` |
| Google Maps / directions links | `src/data/site.js` → `LOCATION.googleMapsUrl` / `LOCATION.mapsDirectionsUrl` |
| Room names, descriptions, facilities, images, price/capacity | `src/data/rooms.js` |
| Gallery images, titles & categories | `src/data/gallery.js` |
| Café menu categories, items, prices, tags | `src/data/menu.js` |
| Guest reviews (name, quote, rating) | `src/data/testimonials.js` |
| FAQ questions & answers, grouped by topic | `src/data/faqs.js` |

### Placeholders that must be replaced

> **Demo content is currently committed** so the review and FAQ blocks render
> during development. They are fictional and must be replaced before launch:
> `src/data/menu.js` (sample items + prices), `src/data/testimonials.js`
> (fictional guest reviews) and `src/data/faqs.js` (placeholder answers).
> Contact details: `src/lib/whatsapp.js` → `WHATSAPP_NUMBER`
> (`919876543210`), `src/data/site.js` → `SITE.email`
> (`hello@pahadirover.example`), `SITE.phone`, `SITE.address` and
> `LOCATION.address`.
> Do not add `aggregateRating` to the JSON-LD until the reviews are real —
> invented review markup breaks Google's review policy.

Still outstanding: `[SITE URL]`, `[INSTAGRAM HANDLE]`, `[FACEBOOK PAGE]`, and the
`LOCATION` Google Maps URLs. All photos are Unsplash placeholders.

### How placeholders keep the site looking professional

While a value still contains square brackets (e.g. `[PHONE NUMBER]`) it is
treated as "not configured yet", and the site automatically:

- hides the floating WhatsApp button, WhatsApp CTAs and the `wa.me/` chat links
- hides phone/email/mailto/social links instead of rendering broken ones
- hides the "Open in Google Maps" / "Get Directions" buttons while `LOCATION` URLs are empty
- omits contact details from JSON-LD structured data, `sitemap.xml` and `robots.txt`
- shows friendly "coming soon" copy in their place

### Configuring the café menu

In `src/data/menu.js` each category supports `name`, `blurb` and `items`, and each
item supports:

- `name` + `description` *(optional)*
- `price` *(optional)* — e.g. "₹220"; omit it and the menu shows "Ask" instead of an invented rate
- `tags` *(optional)* — `veg`, `vegan`, `seasonal`, `signature`, `spicy`
- the category `id` doubles as the anchor target for the on-page category links

### Configuring a room

In `src/data/rooms.js` each room supports:

- `images` — the first image is the primary (used on cards)
- `capacity` *(optional)* — e.g. "Sleeps 2"
- `price` *(optional)* — e.g. "₹2,500 / night"; omit to show "Contact for availability & pricing"
- `availabilityText` *(optional)* — e.g. "Some dates free this month"

## Project structure

```text
src/
  main.jsx     React entry point (Router + Helmet providers)
  App.jsx      routes, layout shell, scroll + head managers
  pages/       Home, About, Cafe, Menu, Rooms, Gallery, Contact, NotFound
  components/  Navbar, Hero, RoomCard, Gallery, ContactForm, sections…
  data/        site, rooms, gallery config
  lib/         whatsapp, default metadata, route → metadata lookup
  styles/      globals.css (Tailwind v4 theme)
public/        images, media, favicon, robots.txt, sitemap.xml
index.html     Vite entry document
```

## Writing & code style

- Run `npm run lint` before committing.
- Avoid adding comments to code unless they explain data placeholders.
- Icons are inline SVGs (no icon library dependency). Prefer reusing
  `src/components/Icons.jsx` over adding dependencies.
- Keep business data centralized in `src/data/*` and WhatsApp logic in
  `src/lib/whatsapp.js` — never hard-code phone/email/socials in components.

## SEO & structured data notes

- Canonical URLs are emitted per page and stay relative until
  `VITE_SITE_URL` is configured.
- JSON-LD (café + lodging) never contains placeholder contact fields.
- `sitemap.xml` and `robots.txt` omit the site origin while `[SITE URL]` is unconfigured.
- OG/Twitter share images currently point to a placeholder — swap them for a
  real photo in `src/lib/defaultMeta.js`.

## Stack notes

- Subtle scroll-reveal animations only; reduced-motion is respected.
- Images are plain `<img>` files served from `public/` (no image optimizer).
- Head tags (title, description, canonical, Open Graph, Twitter) are emitted by
  `src/components/Seo.jsx` from each page's `META` export merged with
  `src/lib/defaultMeta.js`.
- The contact form validates input client-side (name, phone, dates, guests)
  and opens WhatsApp with a pre-filled enquiry — no backend required.
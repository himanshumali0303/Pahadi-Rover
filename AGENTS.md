# Pahadi Rover — agent notes

Site migrated from Next.js + TypeScript to **Vite + React 19 + JavaScript (JSX) + Tailwind CSS v4**. There is no Next.js in this project anymore — do not add `.tsx`/`.ts` files or `src/app/`.

## Commands

```bash
npm run dev       # Vite dev server on http://localhost:3000 (port is strict)
npm run build     # vite build → dist/
npm run preview   # serve the production build
npm run lint      # eslint (must exit 0)
```

## Structure

- `index.html` — Vite entry document. Keep the `<head>` minimal (charset, viewport, theme-color, favicon, fonts); SEO tags are injected at runtime.
- `src/main.jsx` — mounts `HelmetProvider` → `BrowserRouter` → `App`.
- `src/App.jsx` — routes, layout shell, `ScrollManager`, `RouteSeo`.
- `src/pages/*.jsx` — one file per route; each exports `META` (its Next-style `metadata` object).
- `src/components/Seo.jsx` — the only place that writes `<title>`/`<meta>`/`<link>` tags. Merges a page's `META` with `src/lib/defaultMeta.js`.
- `src/lib/routeMeta.js` — pathname → page `META`.
- `src/styles/globals.css` — Tailwind v4 `@theme`; it declares `@source` globs for `src/**` and `index.html`.
- `public/` — all images/media plus `favicon.svg`, `robots.txt`, `sitemap.xml`.

## Conventions

- JS/JSX only. Path alias `@/*` → `src/*` (configured in `jsconfig.json` and `vite.config.js`).
- Images are plain `<img>` served from `public/`. `fill` is expressed as `absolute inset-0 h-full w-full`; `priority` becomes `loading="eager" fetchPriority="high"`; everything else is `loading="lazy"`.
- Links use `react-router-dom`'s `<Link to>`; the active nav link comes from `useLocation().pathname`.
- Business data stays centralised in `src/data/*`; WhatsApp logic stays in `src/lib/whatsapp.js`. Never hard-code phone/email/socials in components.

## Traps

- **Encoding:** a handful of files in git contain pre-existing mojibake (`cafÃ©` instead of `café`). Preserve those bytes — do not "fix" them during refactors, or the rendered copy will silently change.
- **`<Helmet>` children must be a flat array.** Wrapping tags in a `<>…</>` fragment silently drops them (react-helmet-async v3 + React 19). `Seo.jsx` builds the tag list with `createElement` for this reason.
- Write `<!doctype html>` as lowercase in `index.html` — an uppercase doctype makes Vite emit a matching uppercase `<!DOCTYPE html>` that invalidates `index.html` in the build output.
- `npm run lint` needs `eslint-plugin-react` because ESLint's core `no-unused-vars` does not count JSX identifiers as usage.

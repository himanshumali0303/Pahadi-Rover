import { createElement } from "react";
import { Helmet } from "react-helmet-async";
import { DEFAULT_META } from "@/lib/defaultMeta";

// Same template the root layout used in Next.js: `%s | Pahadi Rovers`.
const TITLE_SUFFIX = " | Pahadi Rovers";

// Next resolved `openGraph.images` against metadataBase (which defaulted to the
// dev origin), so the rendered tag was absolute. Reproduce that at runtime.
function absoluteUrl(path) {
  if (!path) return path;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  if (typeof window === "undefined") return path;
  return new URL(path, window.location.origin).href;
}

function resolveTitle(value, fallback) {
  if (!value) return fallback;
  if (typeof value === "string") return value + TITLE_SUFFIX;
  return value.absolute || value.default || fallback;
}

function imageTag(keys, prefix, image) {
  if (!image) return [];
  const url = absoluteUrl(typeof image === "string" ? image : image.url);
  const tags = [createElement("meta", { key: keys[0], property: prefix, content: url })];
  if (typeof image !== "string") {
    if (image.width) tags.push(createElement("meta", { key: keys[1], property: prefix + ":width", content: String(image.width) }));
    if (image.height) tags.push(createElement("meta", { key: keys[2], property: prefix + ":height", content: String(image.height) }));
    if (image.alt) tags.push(createElement("meta", { key: keys[3], property: prefix + ":alt", content: image.alt }));
  }
  return tags;
}

function twitterImageTags(image) {
  if (!image) return [];
  const url = absoluteUrl(typeof image === "string" ? image : image.url);
  return [createElement("meta", { key: "twitter:image", name: "twitter:image", content: url })];
}

// Reproduces how Next.js merged the root layout `metadata` export with each
// page's: the page wins for every top-level key it declares, `title` goes
// through the `%s | Pahadi Rovers` template, and an `openGraph`/`twitter`
// object from a page replaces the root one outright.
//
// Everything is flattened into a single array of tags rendered by one
// <Helmet>. React 19 hoists <title>/<meta>/<link> straight into <head>, and
// Fragment children of <Helmet> are dropped by react-helmet-async v3, so the
// tags must be plain array entries.
export function Seo({ meta }) {
  const page = meta || {};
  const base = DEFAULT_META;

  const title = resolveTitle(page.title, base.title && base.title.default);
  const description = page.description || base.description;
  const applicationName = page.applicationName || base.applicationName;
  const canonical = page.alternates && page.alternates.canonical;
  const og = page.openGraph || base.openGraph;
  const tw = page.twitter || base.twitter;

  const tags = [];
  if (title) tags.push(createElement("title", { key: "title" }, title));
  if (description) tags.push(createElement("meta", { key: "description", name: "description", content: description }));
  if (applicationName) tags.push(createElement("meta", { key: "application-name", name: "application-name", content: applicationName }));
  if (canonical) tags.push(createElement("link", { key: "canonical", rel: "canonical", href: canonical }));

  if (og) {
    if (og.type) tags.push(createElement("meta", { key: "og:type", property: "og:type", content: og.type }));
    if (og.locale) tags.push(createElement("meta", { key: "og:locale", property: "og:locale", content: og.locale }));
    if (og.siteName) tags.push(createElement("meta", { key: "og:site_name", property: "og:site_name", content: og.siteName }));
    if (og.title) tags.push(createElement("meta", { key: "og:title", property: "og:title", content: og.title }));
    if (og.description) tags.push(createElement("meta", { key: "og:description", property: "og:description", content: og.description }));
    if (og.url) tags.push(createElement("meta", { key: "og:url", property: "og:url", content: og.url }));
    tags.push(...imageTag(["og:image", "og:image:width", "og:image:height", "og:image:alt"], "og:image", og.images && og.images[0]));
  }

  if (tw) {
    if (tw.card) tags.push(createElement("meta", { key: "twitter:card", name: "twitter:card", content: tw.card }));
    if (tw.title) tags.push(createElement("meta", { key: "twitter:title", name: "twitter:title", content: tw.title }));
    if (tw.description) tags.push(createElement("meta", { key: "twitter:description", name: "twitter:description", content: tw.description }));
    tags.push(...twitterImageTags(tw.images && tw.images[0]));
  }

  return createElement(Helmet, null, ...tags);
}

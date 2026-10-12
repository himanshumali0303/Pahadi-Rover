// Each route used to export its own `metadata` object from a Next.js page
// file; those objects now live next to their component. This maps a pathname
// back onto them so App.jsx can render exactly one <Seo> per navigation,
// merging the page metadata with the root layout defaults the same way
// Next.js did.
import { META as HOME } from "@/pages/Home";
import { META as ABOUT } from "@/pages/About";
import { META as CAFE } from "@/pages/Cafe";
import { META as MENU } from "@/pages/Menu";
import { META as ROOMS } from "@/pages/Rooms";
import { META as GALLERY } from "@/pages/Gallery";
import { META as CONTACT } from "@/pages/Contact";

const BY_PATH = {
  "/home": HOME,
  "/about": ABOUT,
  "/cafe": CAFE,
  "/cafe/menu": MENU,
  "/rooms": ROOMS,
  "/gallery": GALLERY,
  "/contact": CONTACT,
};

export function pageMetaFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (BY_PATH[path]) return BY_PATH[path];
  // Dynamic room detail pages reuse the rooms listing metadata.
  if (path.startsWith("/rooms/")) return BY_PATH["/rooms"];
  return null;
}

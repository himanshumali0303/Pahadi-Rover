// Route table for the Cafe Management panel. The panel is reachable only on
// its own module paths below; the app root belongs to the public marketing
// site, so it is deliberately not treated as a cafe-admin path.

export const CAFE_ADMIN_BASE = "";

export const PATHS = {
    root: "/",
    dashboard: "/dashboard",
    cafes: "/cafes",
    cafe: (id) => `/cafes/${id}`,
    categories: "/categories",
    menuItems: "/menu-items",
    menuItem: (id) => `/menu-items/${id}`,
    testimonials: "/testimonials",
};

const ADMIN_PATHS = [PATHS.dashboard, PATHS.cafes, PATHS.categories, PATHS.menuItems, PATHS.testimonials];

export function isCafeAdminPath(pathname = "") {
    return ADMIN_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

// Route table for the Cafe Management panel. The panel is the default
// application, so it owns the app root plus the four module paths below.

export const CAFE_ADMIN_BASE = "";

export const PATHS = {
    root: "/",
    dashboard: "/dashboard",
    cafes: "/cafes",
    cafe: (id) => `/cafes/${id}`,
    categories: "/categories",
    menuItems: "/menu-items",
    menuItem: (id) => `/menu-items/${id}`,
};

const ADMIN_PATHS = [PATHS.dashboard, PATHS.cafes, PATHS.categories, PATHS.menuItems];

export function isCafeAdminPath(pathname = "") {
    if (pathname === "/") return true;
    return ADMIN_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

import { useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import {
    ArrowLeft,
    FolderTree,
    LayoutDashboard,
    Menu,
    MessageSquareQuote,
    Store,
    TriangleAlert,
    UtensilsCrossed,
    X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { PATHS } from "../routes.js";
import { DATA_PROVIDER, isApiMode } from "../config/env.js";
import { resetDatabase } from "../data/mock/store.js";
import { useCafes } from "../contexts/cafe-context.js";
import { CafeSwitcher } from "./CafeSwitcher.jsx";

const NAV_ITEMS = [
    { to: PATHS.dashboard, label: "Dashboard", icon: LayoutDashboard },
    { to: PATHS.cafes, label: "Cafes", icon: Store },
];

const MENU_ITEMS = [
    { to: PATHS.categories, label: "Categories", icon: FolderTree },
    { to: PATHS.menuItems, label: "Menu Items", icon: UtensilsCrossed },
];

const CONTENT_ITEMS = [
    { to: PATHS.testimonials, label: "Testimonials", icon: MessageSquareQuote },
];

const PAGE_TITLES = {
    [PATHS.dashboard]: "Dashboard",
    [PATHS.cafes]: "Cafes",
    [PATHS.categories]: "Categories",
    [PATHS.menuItems]: "Menu Items",
    [PATHS.testimonials]: "Testimonials",
};

function pageTitle(pathname) {
    if (pathname.startsWith(`${PATHS.cafes}/`)) return "Cafe details";
    return PAGE_TITLES[pathname] || "Cafe admin";
}

const FUTURE_ITEMS = ["Orders", "Reports", "Settings"];

function navItemClasses({ isActive }) {
    const base =
        "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe";
    return isActive
        ? `${base} bg-ink-inverse/10 text-ink-inverse`
        : `${base} text-ink-inverse/70 hover:bg-ink-inverse/5 hover:text-ink-inverse`;
}

function SidebarContent({ onNavigate }) {
    const { reload } = useCafes();
    return (
        <div className="flex h-full flex-col">
            <div className="px-5 py-6">
                <Logo onDark />
            </div>

            <div className="px-5 pb-4">
                <CafeSwitcher />
            </div>

            <nav aria-label="Cafe admin navigation" className="flex-1 px-3">
                <ul className="space-y-1">
                    {NAV_ITEMS.map((item) => (
                        <li key={item.to}>
                            <NavLink to={item.to} end={item.end} onClick={onNavigate} className={navItemClasses}>
                                <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                                {item.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <p className="mt-6 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-inverse/40">
                    Menu management
                </p>
                <ul className="mt-1 space-y-1">
                    {MENU_ITEMS.map((item) => (
                        <li key={item.to}>
                            <NavLink to={item.to} end={item.end} onClick={onNavigate} className={navItemClasses}>
                                <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                                {item.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <p className="mt-6 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-inverse/40">
                    Content
                </p>
                <ul className="mt-1 space-y-1">
                    {CONTENT_ITEMS.map((item) => (
                        <li key={item.to}>
                            <NavLink to={item.to} end={item.end} onClick={onNavigate} className={navItemClasses}>
                                <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                                {item.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <p className="mt-6 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-inverse/40">
                    Coming soon
                </p>
                <ul className="mt-1 space-y-1">
                    {FUTURE_ITEMS.map((label) => (
                        <li key={label}>
                            <span className="flex min-h-11 cursor-not-allowed items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-inverse/35">
                                {label}
                                <span className="rounded-full border border-ink-inverse/15 px-2 py-0.5 text-[10px] uppercase tracking-wide">
                                    Soon
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="space-y-1 border-t border-ink-inverse/10 px-3 py-4">
                {!isApiMode() ? (
                    <button
                        type="button"
                        onClick={() => {
                            resetDatabase();
                            reload?.();
                            onNavigate?.();
                        }}
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-ink-inverse/70 transition-colors hover:bg-ink-inverse/5 hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe"
                    >
                        <ArrowLeft className="h-4.5 w-4.5 shrink-0 rotate-180" aria-hidden="true" />
                        Reset sample data
                    </button>
                ) : null}
                <Link
                    to="/home"
                    onClick={onNavigate}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-inverse/70 transition-colors hover:bg-ink-inverse/5 hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe"
                >
                    <ArrowLeft className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    Back to site
                </Link>
            </div>
        </div>
    );
}

function breadcrumbsList(pathname) {
    return pathname
        .replace(PATHS.dashboard, "")
        .split("/")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.replace(/-/g, " "));
}

export function CafeAdminLayout() {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { pathname } = useLocation();

    return (
        <div className="min-h-screen bg-mist">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">
                <SidebarContent />
            </aside>

            <div className={ `fixed inset-0 z-50 bg-ink lg:hidden ${drawerOpen ? "block" : "hidden"}` }>
                <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </div>

            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-30 border-b border-line bg-snow/90 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3 px-5 py-3 sm:px-8">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setDrawerOpen((value) => !value)}
                                aria-expanded={drawerOpen}
                                aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi lg:hidden"
                            >
                                {drawerOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
                            </button>
                            <div className="min-w-0">
                                <h1 className="truncate text-lg font-semibold text-text sm:text-xl">{pageTitle(pathname)}</h1>
                                <nav aria-label="Breadcrumb" className="mt-0.5 hidden sm:block">
                                    <ol className="flex items-center gap-2 text-xs text-muted">
                                        <li className="font-medium">Cafe admin</li>
                                        {breadcrumbsList(pathname).map((crumb) => (
                                            <li key={crumb} className="flex items-center gap-2">
                                                <span>/</span>
                                                <span className="truncate capitalize">{crumb}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </nav>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <div className="hidden md:block">
                                <CafeSwitcher variant="light" />
                            </div>
                            <span
                                title={`Data provider: ${DATA_PROVIDER}`}
                                className="hidden shrink-0 rounded-full border border-line bg-mist px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted sm:inline-block"
                            >
                                {isApiMode() ? "API" : "Mock"} data
                            </span>
                        </div>
                    </div>
                </header>

                <div className="border-b border-amber-200 bg-amber-50">
                    <div className="flex items-start gap-2 px-5 py-2.5 text-xs text-amber-800 sm:px-8">
                        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <p>
                            Demo panel running on sample data — it is not connected to the backend. The live
                            admin area is at{" "}
                            <Link to="/admin" className="font-semibold underline underline-offset-2">
                                /admin
                            </Link>.
                        </p>
                    </div>
                </div>

                <main id="cafe-admin-main" className="flex-1 px-5 py-8 sm:px-8 lg:py-10">
                    <div className="mx-auto w-full max-w-6xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

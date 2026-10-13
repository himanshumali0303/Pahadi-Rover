import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  BedDouble,
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Image,
  Star,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "./auth-context";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/gallery", label: "Gallery", icon: Image },
  { to: "/admin/testimonials", label: "Testimonials", icon: Star },
  { to: "/admin/cafe", label: "Café", icon: Coffee },
  { to: "/admin/rooms", label: "Rooms", icon: BedDouble },
];

function SidebarContent({ onNavigate }) {
  const { signOut } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Logo onDark />
      </div>

      <nav aria-label="Admin navigation" className="flex-1 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe ${
                    isActive
                      ? "bg-ink-inverse/10 text-ink-inverse"
                      : "text-ink-inverse/70 hover:bg-ink-inverse/5 hover:text-ink-inverse"
                  }`
                }
              >
                <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-1 border-t border-ink-inverse/10 px-3 py-4">
        <NavLink
          to="/"
          className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-inverse/70 transition-colors hover:bg-ink-inverse/5 hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe"
        >
          <ArrowLeft className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Back to site
        </NavLink>
        <button
          type="button"
          onClick={() => {
            signOut();
            onNavigate?.();
          }}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-inverse/70 transition-colors hover:bg-ink-inverse/5 hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}

/**
 * Admin shell: ink sidebar on desktop, slide-down drawer on mobile. Built from
 * the site's own tokens (ink sidebar, snow canvas, pahadi accents) so the
 * management area reads as part of Pahadi Rovers — not a separate dashboard.
 */
export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const current = NAV_ITEMS.find((item) =>
    location.pathname === item.to || (item.end ? false : location.pathname.startsWith(`${item.to}/`))
  );

  return (
    <div className="min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">
        <SidebarContent />
      </aside>

      <div className={`fixed inset-0 z-40 bg-ink lg:hidden ${drawerOpen ? "block" : "hidden"}`}>
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
      </div>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-snow/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              aria-controls="admin-drawer"
              aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi lg:hidden"
            >
              {drawerOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
            <p className="flex-1 truncate text-sm font-semibold text-text lg:hidden">
              {current?.label ?? "Admin"}
            </p>
            <span className="hidden rounded-full border border-line bg-mist px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted lg:inline-block">
              {current?.label ?? "Admin"}
            </span>
          </div>
        </header>

        <main id="admin-main" className="flex-1 px-5 py-8 sm:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
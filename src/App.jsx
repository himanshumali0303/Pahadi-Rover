import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Seo } from "@/components/Seo";
import { pageMetaFor } from "@/lib/routeMeta";
import { hasWhatsApp } from "@/lib/whatsapp";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Cafe from "@/pages/Cafe";
import Menu from "@/pages/Menu";
import Rooms from "@/pages/Rooms";
import RoomDetails from "@/pages/RoomDetails";
import Gallery from "@/pages/Gallery";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/NotFound";
import CafeAdminApp from "@/cafeadmin/CafeAdminApp";
import { isCafeAdminPath } from "@/cafeadmin/routes.js";
import { AuthProvider } from "@/admin/AuthProvider";
import { AdminLayout } from "@/admin/AdminLayout";
import { RequireAuth } from "@/admin/RequireAuth";
import LoginPage from "@/pages/admin/LoginPage";
import RegisterPage from "@/pages/admin/RegisterPage";
import DashboardPage from "@/pages/admin/DashboardPage";
import GalleryAdminPage from "@/pages/admin/GalleryPage";
import TestimonialsAdminPage from "@/pages/admin/TestimonialsPage";
import CafeCategoriesPage from "@/pages/admin/CafeCategoriesPage";
import CafeItemsPage from "@/pages/admin/CafeItemsPage";
import RoomsAdminPage from "@/pages/admin/RoomsPage";
import RoomCreatePage from "@/pages/admin/RoomCreatePage";
import RoomDetailsPage from "@/pages/admin/RoomDetailsPage";

// Next.js scrolls to the top on navigation and to the anchor on #hash links.
// React Router does neither on its own, so this reproduces that behaviour.
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

// Next.js rendered the root layout metadata plus the active page's on every
// route, so exactly one <Seo> per navigation — merged here rather than one per
// component, which would emit duplicate tags. Admin paths have no page META,
// so they fall back to the site defaults.
function RouteSeo() {
  const { pathname } = useLocation();
  return <Seo meta={pageMetaFor(pathname)} />;
}

function PublicShell() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/cafe" element={<Cafe />} />
          <Route path="/cafe/menu" element={<Menu />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:roomId" element={<RoomDetails />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {hasWhatsApp ? <WhatsAppFloat /> : null}
    </>
  );
}

function AdminShell() {
  return (
    <main id="main">
      <Routes>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/register" element={<RegisterPage />} />
        <Route path="/admin" element={<RequireAuth />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="gallery" element={<GalleryAdminPage />} />
            <Route path="testimonials" element={<TestimonialsAdminPage />} />
            <Route path="cafe" element={<CafeCategoriesPage />} />
            <Route path="cafe/:categoryId" element={<CafeItemsPage />} />
            <Route path="rooms" element={<RoomsAdminPage />} />
            <Route path="rooms/new" element={<RoomCreatePage />} />
            <Route path="rooms/:roomSlug" element={<RoomDetailsPage />} />
          </Route>
        </Route>
      </Routes>
    </main>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  // The public marketing site owns the root route (with "/" redirecting to
  // /home). The Cafe Management panel is reachable only at its own paths
  // (/dashboard, /cafes, /categories, /menu-items) and is gated behind a
  // sign-in, but does not require owner permissions (it is a mock-only demo —
  // see src/cafeadmin/config/env.js).
  if (isCafeAdminPath(pathname)) {
    return (
      <RequireAuth requireOwner={false}>
        <CafeAdminApp />
      </RequireAuth>
    );
  }
  const isAdmin = pathname.startsWith("/admin");
  return isAdmin ? <AdminShell /> : <PublicShell />;
}

export default function App() {
  return (
    <AuthProvider>
      <RouteSeo />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-pahadi focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-snow"
      >
        Skip to content
      </a>
      <AppShell />
      <ScrollManager />
    </AuthProvider>
  );
}
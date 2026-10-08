import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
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
import Gallery from "@/pages/Gallery";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/NotFound";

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
// component, which would emit duplicate tags.
function RouteSeo() {
  const { pathname } = useLocation();
  return <Seo meta={pageMetaFor(pathname)} />;
}

export default function App() {
  return (
    <>
      <RouteSeo />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-pahadi focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-snow"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/cafe" element={<Cafe />} />
          <Route path="/cafe/menu" element={<Menu />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {hasWhatsApp ? <WhatsAppFloat /> : null}
      <ScrollManager />
    </>
  );
}

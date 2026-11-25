import { useState } from "react";
import { Container } from "@/components/Container";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { SectionHeading } from "@/components/SectionHeading";
import { Skeleton } from "@/components/Skeleton";
import { galleryCategories, galleryImages,view_05 } from "@/data/gallery";
import { getGallery } from "@/api/gallery";
import { mapGalleryRecord } from "@/api/normalize";
import { useLiveList } from "@/hooks/useApi";

const STATIC_FILTERS = ["All", ...galleryCategories];

/** Mirrors the filter row + the 2/3-column aspect-[4/3] photo grid. */
function GallerySkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading the gallery…</span>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <li key={index}>
            <Skeleton className="aspect-4/3 w-full rounded-2xl" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GallerySection({ showHeading = true, }) {
    const [filter, setFilter] = useState("All");
    const [lightboxIndex, setLightboxIndex] = useState(null);
    // When a backend is configured, the gallery is whatever the API returns;
    // otherwise the published photo set is used untouched.
    const live = useLiveList(getGallery, mapGalleryRecord, galleryImages);
    const source = live.live ? live.items : galleryImages;
    const categories = live.live
        ? ["All", ...new Set(source.map((image) => image.category))]
        : STATIC_FILTERS;
    const activeFilter = categories.includes(filter) ? filter : "All";
    const images = activeFilter === "All"
        ? source
        : source.filter((image) => image.category === activeFilter);
    const photoCount = source.length;
    return (<section id="gallery" className="scroll-mt-24 py-16 sm:py-24">
     
      <div className="relative isolate mb-12 overflow-hidden sm:mb-16">
        <img src={view_05.src} alt={view_05.alt} width={view_05.width} height={view_05.height} className="h-[240px] w-full object-cover sm:h-[320px] lg:h-[380px]"
        loading="eager"
        fetchPriority="high"/>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/30 to-ink/20" aria-hidden="true"/>
        <div className="absolute inset-x-0 bottom-0">
          <Container className="pb-6 sm:pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cafe">
              Pahadi Rovers
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-snow sm:text-3xl lg:text-4xl">
              What it looks like up here
            </h2>
          </Container>
        </div>
      </div>

      <Container>
        {showHeading ? (<SectionHeading eyebrow="Gallery" title="Moments at Pahadi Rovers" subtitle="A glimpse of the café, the rooms and the views that greet you here."/>) : null}

        {live.loading ? (
          <GallerySkeleton />
        ) : (
          <>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter gallery by category">
              {categories.map((category) => (<button key={category} type="button" aria-pressed={activeFilter === category} onClick={() => setFilter(category)} className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${activeFilter === category
                    ? "bg-pahadi text-snow"
                    : "bg-snow text-muted hover:bg-pahadi/5 hover:text-pahadi"}`}>
                  {category}
                </button>))}
            </div>

            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {images.map((image, index) => (<li key={image.id ?? `${image.category}-${index}`}>
                  <button type="button" onClick={() => setLightboxIndex(index)} aria-label={`Open photo: ${image.title}`} className="group relative block w-full overflow-hidden rounded-2xl border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi">
                    <img src={image.src} alt={image.alt} width={image.width} height={image.height} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy"/>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"/>
                    <p className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3 text-sm font-medium text-snow opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {image.title}
                    </p>
                  </button>
                </li>))}
            </ul>

            <p className="mt-4 text-center text-xs text-muted">
              {photoCount} photos from the café, rooms, views and the property. Tap
              any photo to view it full screen.
            </p>
          </>
        )}

        {lightboxIndex !== null ? (<GalleryLightbox images={images} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onSelect={setLightboxIndex}/>) : null}
      </Container>
    </section>);
}

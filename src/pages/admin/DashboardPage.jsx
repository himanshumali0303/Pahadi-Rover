import { Link } from "react-router-dom";
import { BedDouble, Coffee, Image as ImageIcon, Star } from "lucide-react";
import { getCategories } from "@/api/cafe";
import { getGallery } from "@/api/gallery";
import { getRooms } from "@/api/rooms";
import { getTestimonials } from "@/api/testimonials";
import { errorMessage, isApiConfigured } from "@/api/client";
import { extractList } from "@/api/normalize";
import { Alert } from "@/components/admin/Alert";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/admin/StateViews";
import { useAsync } from "@/hooks/useApi";

function countOrNull(result) {
  return result.status === "fulfilled" ? extractList(result.value).count : null;
}

const STATS = [
  { key: "gallery", label: "Gallery items", href: "/admin/gallery", icon: ImageIcon, accent: "bg-pahadi/10 text-pahadi" },
  { key: "testimonials", label: "Testimonials", href: "/admin/testimonials", icon: Star, accent: "bg-cafe/15 text-cafe-deep" },
  { key: "categories", label: "Menu categories", href: "/admin/cafe", icon: Coffee, accent: "bg-cafe/15 text-cafe-deep" },
  { key: "rooms", label: "Rooms", href: "/admin/rooms", icon: BedDouble, accent: "bg-pahadi/10 text-pahadi" },
];

export default function DashboardPage() {
  const { data, loading, error, reload } = useAsync(async () => {
    const results = await Promise.allSettled([
      getGallery(),
      getTestimonials(),
      getCategories(),
      getRooms(),
    ]);
    return {
      gallery: countOrNull(results[0]),
      testimonials: countOrNull(results[1]),
      categories: countOrNull(results[2]),
      rooms: countOrNull(results[3]),
      failed: results.some((result) => result.status === "rejected"),
    };
  });

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Dashboard"
        subtitle="A quick look at what's published across the site. Everything here is read live from the backend."
      />

      <div className="mt-8 space-y-4">
        {!isApiConfigured() ? (
          <Alert tone="info">
            No backend configured. Set <code className="font-mono">VITE_API_BASE_URL</code> in{" "}
            <code className="font-mono">.env</code> and restart the dev server to load real data.
          </Alert>
        ) : null}

        {error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!error && data?.failed ? (
          <Alert tone="error">
            Some counts couldn't load — the backend may be unreachable. Recheck the list pages for
            details.
          </Alert>
        ) : null}

        {loading ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => (
              <li key={stat.key} className="animate-pulse rounded-3xl border border-line bg-snow p-6 shadow-sm" />
            ))}
          </ul>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => {
              const value = data?.[stat.key];
              return (
                <li key={stat.key} className="flex flex-col rounded-3xl border border-line bg-snow p-6 shadow-sm">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.accent}`}>
                    <stat.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-display text-3xl font-bold text-text">
                    {value == null ? "—" : value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted">{stat.label}</p>
                  <Link
                    to={stat.href}
                    className="mt-4 inline-flex w-fit items-center gap-1 text-sm font-semibold text-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                  >
                    Manage →
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-xl font-semibold text-text">Rooms have no edit or delete</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The supplied API contract has create/retrieve/list endpoints for rooms but no update
            or delete, so the rooms area intentionally only supports adding rooms and managing
            each room's facilities and images.
          </p>
        </div>
      </div>
    </>
  );
}
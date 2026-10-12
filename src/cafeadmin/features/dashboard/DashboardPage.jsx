import { Link } from "react-router-dom";
import { FolderTree, Store, UtensilsCrossed, Eye } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState, LoadingState } from "@/components/admin/StateViews";
import { StatCard } from "../../components/StatCard.jsx";
import { StatusBadge } from "../../components/StatusBadge.jsx";
import { PATHS } from "../../routes.js";
import { useCafes } from "../../contexts/cafe-context.js";
import { useAsyncData } from "../../hooks/useAsyncData.js";
import { errorMessage } from "../../data/errors.js";
import { isApiMode } from "../../config/env.js";

export default function DashboardPage() {
    const { repositories, selectedCafe, setSelectedCafeId } = useCafes();

    const { data, loading, error, reload } = useAsyncData(async () => {
        const [cafes, categories, items] = await Promise.all([
            repositories.cafes.list(),
            repositories.categories.list(),
            repositories.menuItems.list(),
        ]);
        return { cafes, categories, items };
    }, []);

    if (loading) return <LoadingState label="Loading dashboard…" />;
    if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;

    const { cafes, categories, items } = data;
    const recent = [...cafes]
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .slice(0, 4);

    return (
        <>
            <PageHeader
                eyebrow="Overview"
                title="Cafe management"
                subtitle={
                    isApiMode()
                        ? "Live data from the configured backend."
                        : "Working with sample data — switch VITE_CAFE_DATA_PROVIDER to 'api' to connect a backend."
                }
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Store} label="Cafes" value={cafes.length} />
                <StatCard icon={FolderTree} label="Categories" value={categories.length} />
                <StatCard icon={UtensilsCrossed} label="Menu items" value={items.length} />
                <StatCard
                    icon={Eye}
                    label="Available items"
                    value={items.filter((item) => item.isAvailable).length}
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-display text-lg font-semibold text-text">Recent cafes</h2>
                        <Link to={PATHS.cafes} className="text-sm font-semibold text-pahadi hover:underline">
                            View all
                        </Link>
                    </div>
                    {recent.length === 0 ? (
                        <p className="mt-4 text-sm text-muted">
                            No cafes yet.{" "}
                            <Link to={PATHS.cafes} className="font-semibold text-pahadi hover:underline">
                                Create your first cafe
                            </Link>
                            .
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-line">
                            {recent.map((cafe) => (
                                <li key={cafe.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <Link
                                            to={PATHS.cafe(cafe.id)}
                                            className="truncate font-semibold text-text hover:text-pahadi"
                                        >
                                            {cafe.name}
                                        </Link>
                                        <p className="truncate text-xs text-muted">/{cafe.slug}</p>
                                    </div>
                                    <StatusBadge status={cafe.status} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm">
                    <h2 className="font-display text-lg font-semibold text-text">Quick actions</h2>
                    {selectedCafe ? (
                        <p className="mt-2 text-sm text-muted">
                            Active cafe: <span className="font-semibold text-text">{selectedCafe.name}</span>
                        </p>
                    ) : (
                        <p className="mt-2 text-sm text-muted">No active cafe selected yet.</p>
                    )}
                    <div className="mt-5 flex flex-col gap-3">
                        <Link
                            to={PATHS.cafes}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                        >
                            <Store className="h-4 w-4" aria-hidden="true" /> Manage cafes
                        </Link>
                        <Link
                            to={PATHS.categories}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                        >
                            <FolderTree className="h-4 w-4" aria-hidden="true" /> Categories
                        </Link>
                        <Link
                            to={PATHS.menuItems}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                        >
                            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" /> Menu items
                        </Link>
                        {cafes.length > 0 && !selectedCafe ? (
                            <button
                                type="button"
                                onClick={() => setSelectedCafeId(cafes[0].id)}
                                className="text-sm font-semibold text-pahadi hover:underline"
                            >
                                Set {cafes[0].name} as active
                            </button>
                        ) : null}
                    </div>
                </div>
            </div>
        </>
    );
}

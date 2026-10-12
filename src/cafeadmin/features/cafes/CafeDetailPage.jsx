import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, FolderTree, Mail, MapPin, Phone, UtensilsCrossed } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState, LoadingState } from "@/components/admin/StateViews";
import { StatusBadge } from "../../components/StatusBadge.jsx";
import { StatCard } from "../../components/StatCard.jsx";
import { PATHS } from "../../routes.js";
import { useCafes } from "../../contexts/cafe-context.js";
import { useAsyncData } from "../../hooks/useAsyncData.js";
import { errorMessage } from "../../data/errors.js";

export default function CafeDetailPage() {
    const { cafeId } = useParams();
    const { repositories, selectedCafeId, setSelectedCafeId } = useCafes();
    const navigate = useNavigate();

    const { data, loading, error, reload } = useAsyncData(async () => {
        const [cafe, categories, items] = await Promise.all([
            repositories.cafes.get(cafeId),
            repositories.categories.list({ cafeId }),
            repositories.menuItems.list({ cafeId }),
        ]);
        return { cafe, categories, items };
    }, [cafeId]);

    if (loading) return <LoadingState label="Loading cafe…" />;
    if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;

    const { cafe, categories, items } = data;
    const isActive = cafe.id === selectedCafeId;

    function goTo(path) {
        setSelectedCafeId(cafe.id);
        navigate(path);
    }

    return (
        <>
            <Link
                to={PATHS.cafes}
                className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-text"
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All cafes
            </Link>

            <div className="mt-4">
                <PageHeader
                    eyebrow="Cafe"
                    title={cafe.name}
                    subtitle={cafe.description || `/${cafe.slug}`}
                    actions={
                        <>
                            {isActive ? (
                                <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi/10 px-5 py-2.5 text-sm font-semibold text-pahadi">
                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Active cafe
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setSelectedCafeId(cafe.id)}
                                    className="inline-flex items-center justify-center rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                >
                                    Set as active
                                </button>
                            )}
                            <StatusBadge status={cafe.status} />
                        </>
                    }
                />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={FolderTree} label="Categories" value={categories.length} />
                <StatCard icon={UtensilsCrossed} label="Menu items" value={items.length} />
                <StatCard
                    icon={UtensilsCrossed}
                    label="Available items"
                    value={items.filter((item) => item.isAvailable).length}
                />
                <StatCard icon={FolderTree} label="Active categories" value={categories.filter((c) => c.status === "active").length} />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm">
                    <h2 className="font-display text-lg font-semibold text-text">Contact & details</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-start gap-3">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <div>
                                <dt className="text-muted">Address</dt>
                                <dd className="font-medium text-text">{cafe.address || "Not set"}</dd>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <div>
                                <dt className="text-muted">Phone</dt>
                                <dd className="font-medium text-text">{cafe.phone || "Not set"}</dd>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <div>
                                <dt className="text-muted">Email</dt>
                                <dd className="font-medium text-text">{cafe.email || "Not set"}</dd>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <dt className="text-muted">Opening hours</dt>
                                <dd className="font-medium text-text">{cafe.openingHours || "Not set"}</dd>
                            </div>
                            <div>
                                <dt className="text-muted">Currency</dt>
                                <dd className="font-medium text-text">{cafe.currency}</dd>
                            </div>
                        </div>
                    </dl>
                </div>

                <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm">
                    <h2 className="font-display text-lg font-semibold text-text">Manage this menu</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                        Categories and items you add are scoped to this cafe.
                    </p>
                    <div className="mt-5 flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => goTo(PATHS.categories)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                        >
                            <FolderTree className="h-4 w-4" aria-hidden="true" /> Manage categories
                        </button>
                        <button
                            type="button"
                            onClick={() => goTo(PATHS.menuItems)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                        >
                            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" /> Manage menu items
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

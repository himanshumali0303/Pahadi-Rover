import { useMemo, useState } from "react";
import { MessageSquareQuote, Pencil, Plus, Star, ThumbsUp, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Alert } from "@/components/admin/Alert";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { QuoteIcon, StarIcon } from "@/components/Icons";
import { StatCard } from "../../components/StatCard.jsx";
import { SearchInput } from "../../components/SearchInput.jsx";
import { Select } from "../../components/Select.jsx";
import { Pager } from "../../components/Pager.jsx";
import { useCafes } from "../../contexts/cafe-context.js";
import { useToast } from "../../contexts/toast-context.js";
import { useAsyncData } from "../../hooks/useAsyncData.js";
import { errorMessage, fieldErrors } from "../../data/errors.js";
import { paginate, searchRows, sortRows } from "../../lib/list.js";
import { TestimonialForm } from "./TestimonialForm.jsx";
import { MAX_RATING, RATING_FILTERS, SORT_CONFIG, SORT_OPTIONS } from "./schemas.js";

const PAGE_SIZE = 9;

export default function TestimonialsPage() {
    const { repositories } = useCafes();
    const { notify } = useToast();

    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});
    const [formError, setFormError] = useState("");

    const { data, loading, error, reload } = useAsyncData(() => repositories.testimonials.list(), []);

    const testimonials = useMemo(() => data ?? [], [data]);

    const stats = useMemo(() => {
        const total = testimonials.length;
        const sum = testimonials.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
        const fiveStar = testimonials.filter((item) => Number(item.rating) === MAX_RATING).length;
        return {
            total,
            average: total ? (sum / total).toFixed(1) : "—",
            fiveStar,
        };
    }, [testimonials]);

    const filtered = useMemo(() => {
        let rows = searchRows(testimonials, search, ["name", "location", "quote", "context"]);
        if (ratingFilter !== "all") rows = rows.filter((item) => String(item.rating) === ratingFilter);
        return sortRows(rows, SORT_CONFIG[sort]);
    }, [testimonials, search, ratingFilter, sort]);

    const paged = paginate(filtered, page, PAGE_SIZE);

    function openCreate() {
        setEditing(null);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    function openEdit(testimonial) {
        setEditing(testimonial);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    async function handleSubmit(payload) {
        setSubmitting(true);
        setServerErrors({});
        setFormError("");
        try {
            if (editing) await repositories.testimonials.update(editing.id, payload);
            else await repositories.testimonials.create(payload);
            setModalOpen(false);
            notify(editing ? "Testimonial updated." : "Testimonial added.");
            await reload();
        } catch (submitError) {
            const fields = fieldErrors(submitError);
            const rest = { ...fields };
            if (rest._) {
                setFormError(rest._);
                delete rest._;
            } else {
                setFormError(Object.keys(rest).length ? "" : errorMessage(submitError));
            }
            setServerErrors(rest);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete() {
        if (!deleting) return;
        try {
            await repositories.testimonials.remove(deleting.id);
            setDeleting(null);
            notify("Testimonial deleted.");
            await reload();
        } catch (deleteError) {
            setDeleting(null);
            notify(errorMessage(deleteError), "error");
        }
    }

    return (
        <>
            <PageHeader
                eyebrow="Content"
                title="Testimonials"
                subtitle="Guest reviews shown in the “What our guests say” section of the public site."
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add testimonial
                    </button>
                }
            />

            <div className="mt-8 space-y-4">
                {!loading && !error && testimonials.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-3">
                        <StatCard icon={MessageSquareQuote} label="Total reviews" value={stats.total} />
                        <StatCard
                            icon={Star}
                            label="Average rating"
                            value={`${stats.average}${stats.total ? " / 5" : ""}`}
                            hint={stats.total ? "Across all published reviews" : undefined}
                        />
                        <StatCard
                            icon={ThumbsUp}
                            label="5-star reviews"
                            value={stats.fiveStar}
                            hint={stats.total ? `${Math.round((stats.fiveStar / stats.total) * 100)}% of reviews` : undefined}
                        />
                    </div>
                ) : null}

                {!loading && !error && testimonials.length > 0 ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-3 sm:flex-row sm:items-center">
                        <div className="sm:max-w-xs sm:flex-1">
                            <SearchInput
                                value={search}
                                onChange={(value) => {
                                    setSearch(value);
                                    setPage(1);
                                }}
                                placeholder="Search reviews…"
                            />
                        </div>
                        <Select
                            id="testimonial-rating-filter"
                            value={ratingFilter}
                            onChange={(value) => {
                                setRatingFilter(value);
                                setPage(1);
                            }}
                            options={RATING_FILTERS}
                            className="sm:w-44"
                        />
                        <Select
                            id="testimonial-sort"
                            value={sort}
                            onChange={setSort}
                            options={SORT_OPTIONS}
                            className="sm:w-52"
                        />
                    </div>
                ) : null}

                {loading ? <LoadingState label="Loading testimonials…" /> : null}
                {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
                {!loading && !error && testimonials.length === 0 ? (
                    <EmptyState
                        title="No testimonials yet"
                        message="Add your first guest review to publish it on the site."
                        action={
                            <button
                                type="button"
                                onClick={openCreate}
                                className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" /> Add testimonial
                            </button>
                        }
                    />
                ) : null}
                {!loading && !error && testimonials.length > 0 && filtered.length === 0 ? (
                    <EmptyState title="No matches" message="Adjust your search or rating filter." />
                ) : null}

                {!loading && !error && paged.rows.length > 0 ? (
                    <>
                        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {paged.rows.map((testimonial) => (
                                <li key={testimonial.id} className="h-full">
                                    <article className="flex h-full flex-col rounded-3xl border border-line bg-snow p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                                        <div className="flex items-start justify-between gap-3">
                                            <QuoteIcon className="h-7 w-7 text-cafe/60" />
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(testimonial)}
                                                    aria-label={`Edit review by ${testimonial.name}`}
                                                    className="rounded-xl border border-line p-2 text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                >
                                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleting(testimonial)}
                                                    aria-label={`Delete review by ${testimonial.name}`}
                                                    className="rounded-xl border border-rose-200 p-2 text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50"
                                                >
                                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>

                                        <p className="mt-4 flex-1 leading-relaxed text-muted">{testimonial.quote}</p>

                                        <div
                                            className="mt-5 flex items-center gap-0.5 text-cafe"
                                            role="img"
                                            aria-label={`Rated ${testimonial.rating} out of ${MAX_RATING}`}
                                        >
                                            {Array.from({ length: MAX_RATING }).map((_, star) => (
                                                <StarIcon key={star} filled={star < testimonial.rating} className="h-4 w-4" />
                                            ))}
                                        </div>

                                        <div className="mt-4 border-t border-line pt-4">
                                            <p className="font-semibold text-text">{testimonial.name}</p>
                                            {testimonial.location ? (
                                                <p className="text-sm text-muted">{testimonial.location}</p>
                                            ) : null}
                                            {testimonial.context ? (
                                                <p className="mt-1 text-xs uppercase tracking-wide text-muted">
                                                    {testimonial.context}
                                                </p>
                                            ) : null}
                                        </div>
                                    </article>
                                </li>
                            ))}
                        </ul>

                        <Pager
                            page={paged.page}
                            pageCount={paged.pageCount}
                            total={paged.total}
                            from={paged.from}
                            to={paged.to}
                            onChange={setPage}
                            label="testimonials"
                        />
                    </>
                ) : null}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => !submitting && setModalOpen(false)}
                title={editing ? "Edit testimonial" : "Add testimonial"}
                description={
                    editing
                        ? "Update this guest review."
                        : "Add a guest review to publish on the public site."
                }
            >
                {formError ? (
                    <div className="mb-4">
                        <Alert tone="error">{formError}</Alert>
                    </div>
                ) : null}
                <TestimonialForm
                    initial={editing}
                    onSubmit={handleSubmit}
                    onCancel={() => setModalOpen(false)}
                    submitting={submitting}
                    serverErrors={serverErrors}
                />
            </Modal>

            <ConfirmDialog
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={handleDelete}
                title="Delete this testimonial?"
                message={`The review by “${deleting?.name ?? "this guest"}” will be removed from the site. This can't be undone.`}
            />
        </>
    );
}

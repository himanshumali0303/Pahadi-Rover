import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Alert } from "@/components/admin/Alert";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { StatusBadge } from "../../components/StatusBadge.jsx";
import { SearchInput } from "../../components/SearchInput.jsx";
import { Select } from "../../components/Select.jsx";
import { ViewToggle } from "../../components/ViewToggle.jsx";
import { Pager } from "../../components/Pager.jsx";
import { PATHS } from "../../routes.js";
import { useCafes } from "../../contexts/cafe-context.js";
import { useToast } from "../../contexts/toast-context.js";
import { useAsyncData } from "../../hooks/useAsyncData.js";
import { errorMessage, fieldErrors } from "../../data/errors.js";
import { paginate, queryRows } from "../../lib/list.js";
import { CategoryForm } from "./CategoryForm.jsx";

const PAGE_SIZE = 12;
const STATUS_FILTERS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

export default function CategoriesPage() {
    const { repositories, selectedCafeId, selectedCafe, loading: cafesLoading } = useCafes();
    const { notify } = useToast();
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [view, setView] = useState("grid");
    const [page, setPage] = useState(1);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [busyId, setBusyId] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});
    const [formError, setFormError] = useState("");

    const { data, loading, error, reload } = useAsyncData(async () => {
        const [categories, items] = await Promise.all([
            repositories.categories.list({ cafeId: selectedCafeId }),
            repositories.menuItems.list({ cafeId: selectedCafeId }),
        ]);
        return { categories, items };
    }, [selectedCafeId]);

    const categories = useMemo(() => data?.categories ?? [], [data]);
    const items = useMemo(() => data?.items ?? [], [data]);

    const itemCounts = useMemo(() => {
        const counts = {};
        for (const item of items) counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
        return counts;
    }, [items]);

    const filtered = queryRows(categories, {
        search,
        searchFields: ["name", "slug", "description"],
        filters: { status },
    });
    const paged = paginate(filtered, page, PAGE_SIZE);

    if (!selectedCafeId && !cafesLoading) {
        return (
            <>
                <PageHeader eyebrow="Menu" title="Categories" subtitle="Organise your menu into sections." />
                <div className="mt-8">
                    <EmptyState
                        title="No cafe selected"
                        message="Create a cafe first, then add categories to its menu."
                        action={
                            <Link
                                to={PATHS.cafes}
                                className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" /> Go to cafes
                            </Link>
                        }
                    />
                </div>
            </>
        );
    }

    function handleSearch(value) {
        setSearch(value);
        setPage(1);
    }

    function handleStatus(value) {
        setStatus(value);
        setPage(1);
    }

    function openCreate() {
        setEditing(null);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    function openEdit(category) {
        setEditing(category);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    async function handleSubmit(payload) {
        setSubmitting(true);
        setServerErrors({});
        setFormError("");
        try {
            if (editing) await repositories.categories.update(editing.id, payload);
            else await repositories.categories.create({ ...payload, cafeId: selectedCafeId });
            setModalOpen(false);
            notify(editing ? "Category updated." : "Category created.");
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
            await repositories.categories.remove(deleting.id);
            setDeleting(null);
            notify("Category deleted.");
            await reload();
        } catch (deleteError) {
            setDeleting(null);
            notify(errorMessage(deleteError), "error");
        }
    }

    async function move(category, direction) {
        const ordered = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);
        const index = ordered.findIndex((row) => row.id === category.id);
        const swapWith = index + direction;
        if (swapWith < 0 || swapWith >= ordered.length) return;
        const next = [...ordered];
        [next[index], next[swapWith]] = [next[swapWith], next[index]];
        setBusyId(category.id);
        try {
            await repositories.categories.reorder(selectedCafeId, next.map((row) => row.id));
            await reload();
        } catch (moveError) {
            notify(errorMessage(moveError), "error");
        } finally {
            setBusyId("");
        }
    }

    const orderedCategories = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);
    const firstId = orderedCategories[0]?.id;
    const lastId = orderedCategories[orderedCategories.length - 1]?.id;

    return (
        <>
            <PageHeader
                eyebrow={selectedCafe ? `Menu · ${selectedCafe.name}` : "Menu"}
                title="Categories"
                subtitle="Sections of your menu — e.g. Starters, Mains, Drinks. Drag order with the arrows."
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add category
                    </button>
                }
            />

            <div className="mt-8 space-y-4">
                <div className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="sm:max-w-xs sm:flex-1">
                            <SearchInput value={search} onChange={handleSearch} />
                        </div>
                        <Select
                            id="category-status-filter"
                            value={status}
                            onChange={handleStatus}
                            options={STATUS_FILTERS}
                            className="sm:w-44"
                        />
                    </div>
                    <ViewToggle value={view} onChange={setView} />
                </div>

                {loading ? <LoadingState label="Loading categories…" /> : null}
                {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
                {!loading && !error && categories.length === 0 ? (
                    <EmptyState
                        title="No categories yet"
                        message="Add your first category to start building the menu."
                        action={
                            <button
                                type="button"
                                onClick={openCreate}
                                className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" /> Add category
                            </button>
                        }
                    />
                ) : null}
                {!loading && !error && categories.length > 0 && filtered.length === 0 ? (
                    <EmptyState title="No matches" message="Try a different search or status filter." />
                ) : null}

                {!loading && !error && paged.rows.length > 0 ? (
                    <>
                        {view === "grid" ? (
                            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {paged.rows.map((category) => (
                                    <li
                                        key={category.id}
                                        className="flex flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm"
                                    >
                                        {category.image ? (
                                            <img src={category.image} alt="" className="h-32 w-full object-cover" />
                                        ) : (
                                            <div className="flex h-32 w-full items-center justify-center bg-mist text-muted">
                                                <FolderTree className="h-7 w-7" aria-hidden="true" />
                                            </div>
                                        )}
                                        <div className="flex flex-1 flex-col p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-text">{category.name}</p>
                                                    <p className="truncate text-xs text-muted">/{category.slug}</p>
                                                </div>
                                                <StatusBadge status={category.status} />
                                            </div>
                                            {category.description ? (
                                                <p className="mt-2 line-clamp-2 text-sm text-muted">{category.description}</p>
                                            ) : null}
                                            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">
                                                {itemCounts[category.id] ?? 0} item{(itemCounts[category.id] ?? 0) === 1 ? "" : "s"}
                                            </p>
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => move(category, -1)}
                                                    disabled={category.id === firstId || busyId === category.id}
                                                    aria-label={`Move ${category.name} up`}
                                                    className="inline-flex items-center justify-center rounded-xl border border-line p-2 text-text transition-colors hover:border-pahadi hover:text-pahadi disabled:opacity-30 disabled:hover:border-line disabled:hover:text-text"
                                                >
                                                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => move(category, 1)}
                                                    disabled={category.id === lastId || busyId === category.id}
                                                    aria-label={`Move ${category.name} down`}
                                                    className="inline-flex items-center justify-center rounded-xl border border-line p-2 text-text transition-colors hover:border-pahadi hover:text-pahadi disabled:opacity-30 disabled:hover:border-line disabled:hover:text-text"
                                                >
                                                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <Link
                                                    to={`${PATHS.menuItems}?category=${category.id}`}
                                                    className="inline-flex flex-1 items-center justify-center rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                >
                                                    Items
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(category)}
                                                    aria-label={`Edit ${category.name}`}
                                                    className="inline-flex items-center justify-center rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleting(category)}
                                                    aria-label={`Delete ${category.name}`}
                                                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="overflow-hidden rounded-3xl border border-line bg-snow shadow-sm">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-line bg-mist text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">Order</th>
                                            <th className="px-4 py-3 font-semibold">Category</th>
                                            <th className="px-4 py-3 font-semibold">Items</th>
                                            <th className="px-4 py-3 font-semibold">Status</th>
                                            <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paged.rows.map((category) => (
                                            <tr key={category.id} className="border-b border-line last:border-0">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => move(category, -1)}
                                                            disabled={category.id === firstId || busyId === category.id}
                                                            aria-label={`Move ${category.name} up`}
                                                            className="rounded-lg p-1.5 text-muted transition-colors hover:text-pahadi disabled:opacity-30"
                                                        >
                                                            <ArrowUp className="h-4 w-4" aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => move(category, 1)}
                                                            disabled={category.id === lastId || busyId === category.id}
                                                            aria-label={`Move ${category.name} down`}
                                                            className="rounded-lg p-1.5 text-muted transition-colors hover:text-pahadi disabled:opacity-30"
                                                        >
                                                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-text">{category.name}</p>
                                                    <p className="text-xs text-muted">/{category.slug}</p>
                                                </td>
                                                <td className="px-4 py-3 text-muted">{itemCounts[category.id] ?? 0}</td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge status={category.status} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            to={`${PATHS.menuItems}?category=${category.id}`}
                                                            className="rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                        >
                                                            Items
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(category)}
                                                            className="inline-flex items-center gap-1 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleting(category)}
                                                            aria-label={`Delete ${category.name}`}
                                                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <Pager
                            page={paged.page}
                            pageCount={paged.pageCount}
                            total={paged.total}
                            from={paged.from}
                            to={paged.to}
                            onChange={setPage}
                            label="categories"
                        />
                    </>
                ) : null}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => !submitting && setModalOpen(false)}
                title={editing ? "Edit category" : "Add category"}
                description={
                    editing ? "Update this category." : "Categories group your menu items in the public menu."
                }
            >
                {formError ? (
                    <div className="mb-4">
                        <Alert tone="error">{formError}</Alert>
                    </div>
                ) : null}
                <CategoryForm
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
                title="Delete this category?"
                message={`“${deleting?.name ?? "This category"}” will be removed. Categories that still have menu items cannot be deleted.`}
            />
        </>
    );
}

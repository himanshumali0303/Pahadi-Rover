import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, EyeOff, FolderTree, Pencil, Plus, Star, Trash2 } from "lucide-react";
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
import { formatMoney } from "../../lib/money.js";
import { paginate, searchRows, sortRows } from "../../lib/list.js";
import { MenuItemForm } from "./MenuItemForm.jsx";
import { ITEM_TYPE_OPTIONS } from "./schemas.js";

const PAGE_SIZE = 12;
const STATUS_FILTERS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];
const TYPE_FILTERS = [{ value: "all", label: "All types" }, ...ITEM_TYPE_OPTIONS];
const AVAILABILITY_FILTERS = [
    { value: "all", label: "All availability" },
    { value: "available", label: "Available" },
    { value: "unavailable", label: "Unavailable" },
];
const SORT_OPTIONS = [
    { value: "order", label: "Menu order" },
    { value: "name", label: "Name (A–Z)" },
    { value: "price-asc", label: "Price (low → high)" },
    { value: "price-desc", label: "Price (high → low)" },
];

const SORT_CONFIG = {
    name: { field: "name" },
    "price-asc": { field: "price" },
    "price-desc": { field: "price", direction: "desc" },
};

export default function MenuItemsPage() {
    const { repositories, selectedCafeId, selectedCafe, loading: cafesLoading } = useCafes();
    const { notify } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialCategory = searchParams.get("category") || "";

    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState(initialCategory);
    const [status, setStatus] = useState("all");
    const [type, setType] = useState("all");
    const [availability, setAvailability] = useState("all");
    const [sort, setSort] = useState("order");
    const [view, setView] = useState("table");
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

    const categoryName = useMemo(() => {
        const map = {};
        for (const category of categories) map[category.id] = category.name;
        return map;
    }, [categories]);

    const filtered = useMemo(() => {
        let rows = searchRows(items, search, ["name", "slug", "shortDescription", "description"]);
        if (categoryId) rows = rows.filter((item) => item.categoryId === categoryId);
        if (status !== "all") rows = rows.filter((item) => item.status === status);
        if (type !== "all") rows = rows.filter((item) => item.itemType === type);
        if (availability === "available") rows = rows.filter((item) => item.isAvailable);
        if (availability === "unavailable") rows = rows.filter((item) => !item.isAvailable);
        return sortRows(rows, SORT_CONFIG[sort]);
    }, [items, search, categoryId, status, type, availability, sort]);

    const paged = paginate(filtered, page, PAGE_SIZE);
    const canAdd = categories.length > 0;

    if (!selectedCafeId && !cafesLoading) {
        return (
            <>
                <PageHeader eyebrow="Menu" title="Menu items" subtitle="The dishes and drinks guests can order." />
                <div className="mt-8">
                    <EmptyState
                        title="No cafe selected"
                        message="Create a cafe first, then build its menu."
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

    function resetPage() {
        setPage(1);
    }

    function changeCategory(value) {
        setCategoryId(value);
        setPage(1);
        const next = new URLSearchParams(searchParams);
        if (value) next.set("category", value);
        else next.delete("category");
        setSearchParams(next, { replace: true });
    }

    function openCreate() {
        setEditing(null);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    function openEdit(item) {
        setEditing(item);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    async function handleSubmit(payload) {
        setSubmitting(true);
        setServerErrors({});
        setFormError("");
        try {
            if (editing) await repositories.menuItems.update(editing.id, payload);
            else await repositories.menuItems.create({ ...payload, cafeId: selectedCafeId });
            setModalOpen(false);
            notify(editing ? "Menu item updated." : "Menu item created.");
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
            await repositories.menuItems.remove(deleting.id);
            setDeleting(null);
            notify("Menu item deleted.");
            await reload();
        } catch (deleteError) {
            setDeleting(null);
            notify(errorMessage(deleteError), "error");
        }
    }

    async function toggleAvailability(item) {
        setBusyId(item.id);
        try {
            await repositories.menuItems.update(item.id, { isAvailable: !item.isAvailable });
            await reload();
        } catch (toggleError) {
            notify(errorMessage(toggleError), "error");
        } finally {
            setBusyId("");
        }
    }

    const categoryOptions = [
        { value: "", label: "All categories" },
        ...categories.map((category) => ({ value: category.id, label: category.name })),
    ];

    return (
        <>
            <PageHeader
                eyebrow={selectedCafe ? `Menu · ${selectedCafe.name}` : "Menu"}
                title="Menu items"
                subtitle="Every dish, drink and add-on in this cafe's menu."
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        disabled={!canAdd}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add item
                    </button>
                }
            />

            <div className="mt-8 space-y-4">
                {!loading && !error && categories.length === 0 ? (
                    <Alert tone="info">
                        Add a <Link to={PATHS.categories} className="font-semibold underline">category</Link> before creating
                        menu items.
                    </Alert>
                ) : null}

                <div className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="sm:max-w-xs sm:flex-1">
                            <SearchInput value={search} onChange={(value) => { setSearch(value); resetPage(); }} />
                        </div>
                        <Select
                            id="item-category-filter"
                            value={categoryId}
                            onChange={changeCategory}
                            options={categoryOptions}
                            className="sm:w-48"
                        />
                        <Select
                            id="item-status-filter"
                            value={status}
                            onChange={(value) => { setStatus(value); resetPage(); }}
                            options={STATUS_FILTERS}
                            className="sm:w-40"
                        />
                        <Select
                            id="item-type-filter"
                            value={type}
                            onChange={(value) => { setType(value); resetPage(); }}
                            options={TYPE_FILTERS}
                            className="sm:w-40"
                        />
                        <Select
                            id="item-availability-filter"
                            value={availability}
                            onChange={(value) => { setAvailability(value); resetPage(); }}
                            options={AVAILABILITY_FILTERS}
                            className="sm:w-44"
                        />
                        <Select
                            id="item-sort"
                            value={sort}
                            onChange={setSort}
                            options={SORT_OPTIONS}
                            className="sm:w-48"
                        />
                        <div className="flex justify-end">
                            <ViewToggle value={view} onChange={setView} />
                        </div>
                    </div>
                </div>

                {loading ? <LoadingState label="Loading menu items…" /> : null}
                {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
                {!loading && !error && items.length === 0 ? (
                    <EmptyState
                        title="No menu items yet"
                        message={canAdd ? "Add your first item to this cafe's menu." : "Add a category, then create items."}
                        action={
                            canAdd ? (
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                                >
                                    <Plus className="h-4 w-4" aria-hidden="true" /> Add item
                                </button>
                            ) : null
                        }
                    />
                ) : null}
                {!loading && !error && items.length > 0 && filtered.length === 0 ? (
                    <EmptyState title="No matches" message="Adjust your search or filters." />
                ) : null}

                {!loading && !error && paged.rows.length > 0 ? (
                    <>
                        {view === "grid" ? (
                            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {paged.rows.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm"
                                    >
                                        {item.image ? (
                                            <img src={item.image} alt="" className="h-36 w-full object-cover" />
                                        ) : (
                                            <div className="flex h-36 w-full items-center justify-center bg-mist text-muted">
                                                <FolderTree className="h-7 w-7" aria-hidden="true" />
                                            </div>
                                        )}
                                        <div className="flex flex-1 flex-col p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-text">{item.name}</p>
                                                    <p className="truncate text-xs text-muted">
                                                        {categoryName[item.categoryId] ?? "—"}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    {item.isFeatured ? (
                                                        <Star className="h-4 w-4 fill-cafe text-cafe" aria-label="Featured" />
                                                    ) : null}
                                                    <StatusBadge status={item.status} />
                                                </div>
                                            </div>
                                            {item.shortDescription ? (
                                                <p className="mt-2 line-clamp-2 text-sm text-muted">{item.shortDescription}</p>
                                            ) : null}
                                            <p className="mt-3 font-display text-lg font-bold text-text">
                                                {formatMoney(item.price, item.currency)}
                                            </p>
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleAvailability(item)}
                                                    disabled={busyId === item.id}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi disabled:opacity-50"
                                                >
                                                    {item.isAvailable ? (
                                                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                                    ) : (
                                                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                                    )}
                                                    {item.isAvailable ? "Available" : "Hidden"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(item)}
                                                    aria-label={`Edit ${item.name}`}
                                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleting(item)}
                                                    aria-label={`Delete ${item.name}`}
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
                            <div className="overflow-x-auto rounded-3xl border border-line bg-snow shadow-sm">
                                <table className="w-full min-w-[720px] text-left text-sm">
                                    <thead className="border-b border-line bg-mist text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">Item</th>
                                            <th className="px-4 py-3 font-semibold">Category</th>
                                            <th className="px-4 py-3 font-semibold">Price</th>
                                            <th className="px-4 py-3 font-semibold">Status</th>
                                            <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paged.rows.map((item) => (
                                            <tr key={item.id} className="border-b border-line last:border-0">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        {item.image ? (
                                                            <img
                                                                src={item.image}
                                                                alt=""
                                                                className="h-10 w-10 shrink-0 rounded-xl border border-line object-cover"
                                                            />
                                                        ) : (
                                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-muted">
                                                                <FolderTree className="h-4 w-4" aria-hidden="true" />
                                                            </span>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="flex items-center gap-1.5 font-semibold text-text">
                                                                {item.name}
                                                                {item.isFeatured ? (
                                                                    <Star className="h-3.5 w-3.5 text-cafe" aria-label="Featured" />
                                                                ) : null}
                                                            </p>
                                                            {item.shortDescription ? (
                                                                <p className="truncate text-xs text-muted">{item.shortDescription}</p>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-muted">
                                                    {categoryName[item.categoryId] ?? "—"}
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-text">
                                                    {formatMoney(item.price, item.currency)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <StatusBadge status={item.status} />
                                                        {!item.isAvailable ? (
                                                            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                                                unavailable
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleAvailability(item)}
                                                            disabled={busyId === item.id}
                                                            aria-label={item.isAvailable ? `Hide ${item.name}` : `Show ${item.name}`}
                                                            className="rounded-xl border border-line p-2 text-text transition-colors hover:border-pahadi hover:text-pahadi disabled:opacity-50"
                                                        >
                                                            {item.isAvailable ? (
                                                                <Eye className="h-4 w-4" aria-hidden="true" />
                                                            ) : (
                                                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                                                            )}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(item)}
                                                            aria-label={`Edit ${item.name}`}
                                                            className="rounded-xl border border-line p-2 text-text transition-colors hover:border-pahadi hover:text-pahadi"
                                                        >
                                                            <Pencil className="h-4 w-4" aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleting(item)}
                                                            aria-label={`Delete ${item.name}`}
                                                            className="rounded-xl border border-rose-200 p-2 text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
                            label="items"
                        />
                    </>
                ) : null}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => !submitting && setModalOpen(false)}
                title={editing ? "Edit menu item" : "Add menu item"}
                description={
                    editing ? "Update this item's details." : "Add a dish or drink to the selected cafe's menu."
                }
            >
                {formError ? (
                    <div className="mb-4">
                        <Alert tone="error">{formError}</Alert>
                    </div>
                ) : null}
                <MenuItemForm
                    initial={editing}
                    categories={editing ? categories : categories.filter((category) => category.status === "active")}
                    currency={selectedCafe?.currency ?? "INR"}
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
                title="Delete this menu item?"
                message={`“${deleting?.name ?? "This item"}” will be removed from the menu. This can't be undone.`}
            />
        </>
    );
}

import { useState } from "react";
import { CheckCircle2, ExternalLink, Mail, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Alert } from "@/components/admin/Alert";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { StatusBadge } from "../../components/StatusBadge.jsx";
import { SearchInput } from "../../components/SearchInput.jsx";
import { Toolbar } from "../../components/Toolbar.jsx";
import { Pager } from "../../components/Pager.jsx";
import { PATHS } from "../../routes.js";
import { useCafes } from "../../contexts/cafe-context.js";
import { useToast } from "../../contexts/toast-context.js";
import { errorMessage, fieldErrors } from "../../data/errors.js";
import { paginate, queryRows } from "../../lib/list.js";
import { CafeForm } from "./CafeForm.jsx";

const PAGE_SIZE = 9;

export default function CafesPage() {
    const { cafes, loading, error, reload, selectedCafeId, setSelectedCafeId, repositories } = useCafes();
    const { notify } = useToast();
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});
    const [formError, setFormError] = useState("");

    const filtered = queryRows(cafes, {
        search,
        searchFields: ["name", "slug", "address", "email", "phone"],
    });
    const paged = paginate(filtered, page, PAGE_SIZE);

    function handleSearch(value) {
        setSearch(value);
        setPage(1);
    }

    function openCreate() {
        setEditing(null);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    function openEdit(cafe) {
        setEditing(cafe);
        setServerErrors({});
        setFormError("");
        setModalOpen(true);
    }

    async function handleSubmit(payload) {
        setSubmitting(true);
        setServerErrors({});
        setFormError("");
        try {
            if (editing) await repositories.cafes.update(editing.id, payload);
            else await repositories.cafes.create(payload);
            setModalOpen(false);
            notify(editing ? "Cafe updated." : "Cafe created.");
            await reload();
        } catch (submitError) {
            const rest = { ...fieldErrors(submitError) };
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
            await repositories.cafes.remove(deleting.id);
            setDeleting(null);
            notify("Cafe deleted.");
            await reload();
        } catch (deleteError) {
            setDeleting(null);
            notify(errorMessage(deleteError), "error");
        }
    }

    return (
        <>
            <PageHeader
                eyebrow="Cafes"
                title="Cafes"
                subtitle="Each cafe owns its own categories and menu. Create one per location or brand."
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add cafe
                    </button>
                }
            />

            <div className="mt-6">
                <Toolbar>
                    <div className="sm:max-w-sm">
                        <SearchInput value={search} onChange={handleSearch} placeholder="Search cafes…" />
                    </div>
                </Toolbar>
            </div>

            <div className="mt-6">
                {loading ? <LoadingState label="Loading cafes…" /> : null}
                {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
                {!loading && !error && cafes.length === 0 ? (
                    <EmptyState
                        title="No cafes yet"
                        message="Create your first cafe to start building its menu."
                        action={
                            <button
                                type="button"
                                onClick={openCreate}
                                className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" /> Add cafe
                            </button>
                        }
                    />
                ) : null}
                {!loading && !error && cafes.length > 0 && filtered.length === 0 ? (
                    <EmptyState title="No matches" message={`Nothing matches “${search}”.`} />
                ) : null}

                {!loading && !error && paged.rows.length > 0 ? (
                    <>
                        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {paged.rows.map((cafe) => {
                                const isActive = cafe.id === selectedCafeId;
                                return (
                                    <li
                                        key={cafe.id}
                                        className={`flex flex-col overflow-hidden rounded-3xl border bg-snow shadow-sm ${
                                            isActive ? "border-pahadi/40" : "border-line"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 border-b border-line p-4">
                                            {cafe.logo ? (
                                                <img
                                                    src={cafe.logo}
                                                    alt=""
                                                    className="h-12 w-12 shrink-0 rounded-2xl border border-line object-cover"
                                                />
                                            ) : (
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pahadi/10 font-display text-lg font-bold text-pahadi">
                                                    {cafe.name.charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-semibold text-text">{cafe.name}</p>
                                                <p className="truncate text-xs text-muted">/{cafe.slug}</p>
                                            </div>
                                            <StatusBadge status={cafe.status} />
                                        </div>

                                        <div className="flex flex-1 flex-col gap-2 p-4 text-sm text-muted">
                                            {cafe.description ? (
                                                <p className="line-clamp-2 text-text/80">{cafe.description}</p>
                                            ) : null}
                                            {cafe.address ? (
                                                <p className="flex items-start gap-2">
                                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                                    <span>{cafe.address}</span>
                                                </p>
                                            ) : null}
                                            {cafe.phone ? (
                                                <p className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                    <span>{cafe.phone}</span>
                                                </p>
                                            ) : null}
                                            {cafe.email ? (
                                                <p className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                    <span className="truncate">{cafe.email}</span>
                                                </p>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-wrap gap-2 border-t border-line p-3">
                                            {isActive ? (
                                                <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-pahadi/10 px-3 py-2 text-xs font-semibold text-pahadi">
                                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Active
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedCafeId(cafe.id)}
                                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                                                >
                                                    Set active
                                                </button>
                                            )}
                                            <Link
                                                to={PATHS.cafe(cafe.id)}
                                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Manage
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(cafe)}
                                                aria-label={`Edit ${cafe.name}`}
                                                className="inline-flex items-center justify-center rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                                            >
                                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeleting(cafe)}
                                                aria-label={`Delete ${cafe.name}`}
                                                className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        <Pager
                            page={paged.page}
                            pageCount={paged.pageCount}
                            total={paged.total}
                            from={paged.from}
                            to={paged.to}
                            onChange={setPage}
                            label="cafes"
                        />
                    </>
                ) : null}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => !submitting && setModalOpen(false)}
                title={editing ? "Edit cafe" : "Add cafe"}
                description={
                    editing ? "Update the cafe details below." : "Create a cafe, then add its categories and menu items."
                }
            >
                {formError ? (
                    <div className="mb-4">
                        <Alert tone="error">{formError}</Alert>
                    </div>
                ) : null}
                <CafeForm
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
                title="Delete this cafe?"
                message={`“${deleting?.name ?? "This cafe"}” will be removed. Cafes that still have categories or menu items cannot be deleted.`}
            />
        </>
    );
}

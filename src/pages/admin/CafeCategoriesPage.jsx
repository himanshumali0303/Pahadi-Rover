import { useState } from "react";
import { Link } from "react-router-dom";
import { Coffee, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/api/cafe";
import { errorMessage, fieldErrors } from "@/api/client";
import { CATEGORY_FIELDS } from "@/api/schema";
import { Alert } from "@/components/admin/Alert";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { ToggleField } from "@/components/admin/ToggleField";
import { Modal } from "@/components/admin/Modal";
import { Pagination } from "@/components/admin/Pagination";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { usePagedList } from "@/hooks/useApi";
import { useFlash } from "@/hooks/useFlash";

function CategoryForm({ initial, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState(initial?.name ?? initial?.title ?? "");
  const [blurb, setBlurb] = useState(initial?.blurb ?? initial?.description ?? "");
  const [isActive, setIsActive] = useState(initial ? initial.is_active !== false : true);
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add a category name.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      [CATEGORY_FIELDS.name]: name.trim(),
      [CATEGORY_FIELDS.isActive]: isActive,
    };
    if (blurb.trim()) payload[CATEGORY_FIELDS.blurb] = blurb.trim();
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="category-name" label="Category name" required error={errors.name}>
        <input
          id="category-name"
          name="name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Coffee"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "category-name-error" : undefined}
          className={errors.name ? inputErrorClasses : inputClasses}
        />
      </Field>

      <Field id="category-blurb" label="Blurb" error={errors.blurb} hint="Optional — a short line shown under the category heading.">
        <textarea
          id="category-blurb"
          name="blurb"
          rows={3}
          value={blurb}
          onChange={(event) => setBlurb(event.target.value)}
          placeholder="A sentence about this part of the menu"
          className={`${inputClasses} resize-y`}
        />
      </Field>

      <ToggleField
        id="category-active"
        label="Active"
        checked={isActive}
        onChange={setIsActive}
        hint="Inactive categories (and their items) are hidden from the public menu."
      />

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-transparent px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 sm:w-auto"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-60 sm:w-auto"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? "Saving…" : initial ? "Save changes" : "Add category"}
        </button>
      </div>
    </form>
  );
}

export default function CafeCategoriesPage() {
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(getCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, showFlash] = useFlash();

  function openCreate() {
    setEditing(null);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(record) {
    setEditing(record);
    setFormError("");
    setModalOpen(true);
  }

  async function handleSubmit(payload) {
    setSubmitting(true);
    setFormError("");
    try {
      if (editing) await updateCategory(editing.id, payload);
      else await createCategory(payload);
      setModalOpen(false);
      showFlash(editing ? "Category updated." : "Category added.");
      await reload();
    } catch (submitError) {
      const serverErrors = fieldErrors(submitError);
      setFormError(serverErrors._ || errorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteCategory(deleting.id);
      setDeleting(null);
      showFlash("Category deleted.");
      await reload();
    } catch (deleteError) {
      setDeleting(null);
      showFlash(errorMessage(deleteError));
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Café"
        title="Menu categories"
        subtitle="Groups of dishes shown on the menu. Open a category to manage its items."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add category
          </button>
        }
      />

      <div className="mt-8 space-y-4">
        {flash ? <Alert tone="success">{flash}</Alert> : null}

        {loading ? <LoadingState label="Loading categories…" /> : null}
        {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState
            title="No categories yet"
            message="Create your first menu category — items live inside categories."
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2">
              {items.map((record) => {
                const name = record?.name ?? record?.title ?? "Untitled";
                const blurb = record?.blurb ?? record?.description ?? "";
                const isActive = record?.is_active !== false;
                return (
                  <li key={record.id} className="flex flex-col rounded-3xl border border-line bg-snow p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cafe/15 text-cafe-deep">
                          <Coffee className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="font-display text-lg font-semibold text-text">{name}</p>
                      </div>
                      {!isActive ? (
                        <span className="shrink-0 rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    {blurb ? <p className="mt-3 text-sm leading-relaxed text-muted">{blurb}</p> : null}

                    <div className="mt-4 flex flex-1 items-end gap-2">
                      <Link
                        to={`/admin/cafe/${record.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-pahadi px-3 py-2 text-xs font-semibold text-snow transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                      >
                        Manage items
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(record)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(record)}
                        aria-label={`Delete category ${name}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="categories" />
          </>
        ) : null}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit category" : "Add category"}
        description={editing ? "Update this menu category." : "Create a new menu category."}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <CategoryForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete this category?"
        message={`“${deleting?.name ?? "Untitled"}” will be removed. Items inside it may be removed too — depending on the backend.`}
      />
    </>
  );
}
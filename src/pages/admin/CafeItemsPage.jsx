import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Pencil, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import {
  createCategoryItem,
  deleteCategoryItem,
  getCategory,
  getCategoryItems,
  updateCategoryItem,
} from "@/api/cafe";
import { errorMessage, fieldErrors } from "@/api/client";
import { ITEM_FIELDS } from "@/api/schema";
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

function ItemForm({ initial, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState(initial?.name ?? initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? initial?.details ?? "");
  const [price, setPrice] = useState(
    initial?.price != null && initial.price !== "" ? String(initial.price) : ""
  );
  const [tags, setTags] = useState(
    Array.isArray(initial?.tags) ? initial.tags.join(", ") : initial?.tags ?? ""
  );
  const [isAvailable, setIsAvailable] = useState(
    initial ? initial.is_available !== false : true
  );
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add an item name.";
    if (price.trim() && !Number.isFinite(Number(price))) {
      nextErrors.price = "Enter a number, e.g. 220 or 220.50.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      [ITEM_FIELDS.name]: name.trim(),
      [ITEM_FIELDS.isAvailable]: isAvailable,
    };
    if (description.trim()) payload[ITEM_FIELDS.description] = description.trim();
    if (price.trim()) payload[ITEM_FIELDS.price] = String(Number(price));
    const tagList = tags
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    if (tagList.length) payload[ITEM_FIELDS.tags] = tagList;
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="item-name" label="Item name" required error={errors.name}>
        <input
          id="item-name"
          name="name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Cappuccino"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "item-name-error" : undefined}
          className={errors.name ? inputErrorClasses : inputClasses}
        />
      </Field>

      <Field id="item-description" label="Description" error={errors.description}>
        <textarea
          id="item-description"
          name="description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="A short, tempting line about the item"
          className={`${inputClasses} resize-y`}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="item-price" label="Price (₹)" error={errors.price} hint="A number in rupees, e.g. 220 or 220.50.">
          <input
            id="item-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="e.g. 220"
            className={inputClasses}
          />
        </Field>

        <Field id="item-tags" label="Tags" error={errors.tags} hint="Comma-separated: veg, vegan, seasonal, signature, spicy.">
          <input
            id="item-tags"
            name="tags"
            type="text"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="e.g. veg, signature"
            className={inputClasses}
          />
        </Field>
      </div>

      <ToggleField
        id="item-available"
        label="Available"
        checked={isAvailable}
        onChange={setIsAvailable}
        hint="Unavailable items are hidden from the public menu."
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add item"}
        </button>
      </div>
    </form>
  );
}

export default function CafeItemsPage() {
  const { categoryId } = useParams();
  const [category, setCategory] = useState(null);
  const [categoryError, setCategoryError] = useState("");

  const loadItems = useCallback(
    (params) => getCategoryItems(categoryId, params),
    [categoryId]
  );
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(loadItems);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, showFlash] = useFlash();

  useLoadCategory(categoryId, setCategory, setCategoryError);

  const categoryName = category?.name ?? category?.title ?? (categoryError ? "Category" : "…");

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
      if (editing) await updateCategoryItem(categoryId, editing.id, payload);
      else await createCategoryItem(categoryId, payload);
      setModalOpen(false);
      showFlash(editing ? "Item updated." : "Item added.");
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
      await deleteCategoryItem(categoryId, deleting.id);
      setDeleting(null);
      showFlash("Item deleted.");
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
        title={categoryName}
        subtitle={`Items in this category. Ask for ${categoryName} on the menu.`}
        actions={
          <>
            <Link
              to="/admin/cafe"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All categories
            </Link>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Add item
            </button>
          </>
        }
      />

      <div className="mt-8 space-y-4">
        {flash ? <Alert tone="success">{flash}</Alert> : null}

        {loading ? <LoadingState label="Loading items…" /> : null}
        {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState
            title="No items in this category"
            message="Add your first menu item — it will appear under this category on the menu."
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2">
              {items.map((record) => {
                const name = record?.name ?? record?.title ?? "Untitled";
                const description = record?.description ?? record?.details ?? "";
                const price = record?.price ?? null;
                const tags = Array.isArray(record?.tags) ? record.tags : [];
                const isAvailable = record?.is_available !== false;
                return (
                  <li key={record.id} className="flex flex-col rounded-3xl border border-line bg-snow p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cafe/15 text-cafe-deep">
                          <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="font-display text-lg font-semibold text-text">{name}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {price ? <span className="text-sm tabular-nums font-semibold text-pahadi">₹{price}</span> : null}
                        {!isAvailable ? (
                          <span className="rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                            Unavailable
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {description ? <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p> : null}
                    {tags.length ? (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <li key={tag}>
                            <span className="inline-block rounded-full border border-pahadi/25 bg-pahadi/5 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-pahadi">
                              {tag}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="mt-4 flex flex-1 items-end gap-2">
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
                        aria-label={`Delete item ${name}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="items" />
          </>
        ) : null}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit item" : "Add item"}
        description={editing ? "Update this menu item." : `Add an item to ${categoryName}.`}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <ItemForm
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
        title="Delete this item?"
        message={`“${deleting?.name ?? "Untitled"}” will be removed from the menu. This can't be undone.`}
      />
    </>
  );
}

// Small helper hook so CafeItemsPage stays a single component for fast refresh.
function useLoadCategory(categoryId, setCategory, setCategoryError) {
  useEffect(() => {
    let cancelled = false;
    setCategoryError("");
    Promise.resolve()
      .then(() => getCategory(categoryId))
      .then((response) => {
        if (!cancelled) setCategory(response.data);
      })
      .catch((categoryLoadError) => {
        if (!cancelled) setCategoryError(errorMessage(categoryLoadError));
      });
    return () => {
      cancelled = true;
    };
  }, [categoryId, setCategory, setCategoryError]);
}
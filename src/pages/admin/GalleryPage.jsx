import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createGalleryItem,
  deleteGalleryItem,
  getGallery,
  updateGalleryItem,
} from "@/api/gallery";
import { errorMessage, fieldErrors } from "@/api/client";
import { readImage } from "@/api/normalize";
import { GALLERY_FIELDS } from "@/api/schema";
import { buildFormData } from "@/api/uploads";
import { Alert } from "@/components/admin/Alert";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { FileImageField } from "@/components/admin/FileImageField";
import { ToggleField } from "@/components/admin/ToggleField";
import { Modal } from "@/components/admin/Modal";
import { Pagination } from "@/components/admin/Pagination";
import { PageHeader } from "@/components/admin/PageHeader";
import { SafeImage } from "@/components/admin/SafeImage";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { usePagedList } from "@/hooks/useApi";
import { useFlash } from "@/hooks/useFlash";

function GalleryForm({ initial, onSubmit, onCancel, submitting }) {
  const [title, setTitle] = useState(initial?.title ?? initial?.name ?? "");
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState(initial?.category ?? initial?.tag ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isActive, setIsActive] = useState(initial ? initial.is_active !== false : true);
  const [errors, setErrors] = useState({});

  const existingImage = initial ? readImage(initial) : "";

  function validate() {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "Please add a title.";
    if (!initial && !file) nextErrors.image = "Please choose an image to upload.";
    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const record = {
      [GALLERY_FIELDS.title]: title.trim(),
      [GALLERY_FIELDS.category]: category.trim(),
      [GALLERY_FIELDS.description]: description.trim(),
      [GALLERY_FIELDS.isActive]: isActive,
    };
    onSubmit(buildFormData(record, file, GALLERY_FIELDS.image));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="gallery-title" label="Title" required error={errors.title}>
        <input
          id="gallery-title"
          name="title"
          type="text"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Morning at the café"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "gallery-title-error" : undefined}
          className={errors.title ? inputErrorClasses : inputClasses}
        />
      </Field>

      <FileImageField
        id="gallery-image"
        label="Image"
        existingUrl={existingImage}
        file={file}
        onFileChange={setFile}
        error={errors.image}
        required={!initial}
        hint={
          initial
            ? "Leave empty to keep the current image. PNG, JPEG or WebP."
            : "PNG, JPEG or WebP. Uploaded to the backend."
        }
      />

      <Field id="gallery-category" label="Category" error={errors.category} hint="Optional — e.g. Café, Rooms, Views, Property.">
        <input
          id="gallery-category"
          name="category"
          type="text"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. Views"
          className={inputClasses}
        />
      </Field>

      <Field id="gallery-description" label="Description" error={errors.description} hint="Optional — used as the image's alt text.">
        <input
          id="gallery-description"
          name="description"
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the photo"
          className={inputClasses}
        />
      </Field>

      <ToggleField
        id="gallery-active"
        label="Active"
        checked={isActive}
        onChange={setIsActive}
        hint="Inactive items are hidden from the public gallery."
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add gallery item"}
        </button>
      </div>
    </form>
  );
}

export default function GalleryAdminPage() {
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(getGallery);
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
      if (editing) await updateGalleryItem(editing.id, payload);
      else await createGalleryItem(payload);
      setModalOpen(false);
      showFlash(editing ? "Gallery item updated." : "Gallery item added.");
      await reload();
    } catch (submitError) {
      const serverErrors = fieldErrors(submitError);
      setFormError(errorMessage(submitError));
      if (serverErrors._) setFormError(serverErrors._);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteGalleryItem(deleting.id);
      setDeleting(null);
      showFlash("Gallery item deleted.");
      await reload();
    } catch (deleteError) {
      setDeleting(null);
      showFlash(errorMessage(deleteError));
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="Gallery"
        subtitle="Every image shows on the public gallery page. Keep titles short and use the category to group photos."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add gallery item
          </button>
        }
      />

      <div className="mt-8 space-y-4">
        {flash ? <Alert tone="success">{flash}</Alert> : null}

        {loading ? <LoadingState label="Loading gallery…" /> : null}
        {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState
            title="No gallery items yet"
            message="Add your first photo to start filling the public gallery."
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((record) => {
                const image = readImage(record);
                const title = record?.title ?? record?.name ?? "Untitled";
                const category = record?.category ?? record?.tag ?? null;
                const isActive = record?.is_active !== false;
                return (
                  <li key={record.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm">
                    <SafeImage src={image} alt={record?.description ?? title} className="aspect-[4/3] w-full object-cover" />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold text-text">{title}</p>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          {category ? (
                            <span className="rounded-full border border-pahadi/25 bg-pahadi/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-pahadi">
                              {category}
                            </span>
                          ) : null}
                          {!isActive ? (
                            <span className="rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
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
                          aria-label={`Delete ${title}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                        </button>
                      </div>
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
        title={editing ? "Edit gallery item" : "Add gallery item"}
        description={editing ? "Update the photo details below." : "Add a photo to the public gallery."}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <GalleryForm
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
        title="Delete this gallery item?"
        message={`“${deleting?.title ?? "Untitled"}” will be removed from the gallery. This can't be undone.`}
      />
    </>
  );
}
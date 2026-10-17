import { useState } from "react";
import { Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  createTestimonial,
  deleteTestimonial,
  getTestimonials,
  updateTestimonial,
} from "@/api/testimonials";
import { errorMessage, fieldErrors } from "@/api/client";
import { TESTIMONIAL_FIELDS } from "@/api/schema";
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

const RATING_OPTIONS = [1, 2, 3, 4, 5];

function TestimonialForm({ initial, onSubmit, onCancel, submitting }) {
  const [message, setMessage] = useState(
    initial?.message ?? initial?.quote ?? initial?.content ?? initial?.text ?? ""
  );
  const [rating, setRating] = useState(
    initial?.rating != null ? Number(initial.rating) : 5
  );
  const [isActive, setIsActive] = useState(initial ? initial.is_active !== false : true);
  const [errors, setErrors] = useState({});

  function validate() {
    const nextErrors = {};
    if (!message.trim()) nextErrors.message = "Please write the testimonial.";
    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      [TESTIMONIAL_FIELDS.message]: message.trim(),
      [TESTIMONIAL_FIELDS.rating]: rating,
      [TESTIMONIAL_FIELDS.isActive]: isActive,
    };
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="rounded-2xl border border-line bg-mist px-4 py-3 text-xs text-muted">
        The name on a testimonial is set automatically from your account — it isn't editable here.
      </p>

      <Field id="testimonial-message" label="Testimonial" required error={errors.message}>
        <textarea
          id="testimonial-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="What did the guest say?"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "testimonial-message-error" : undefined}
          className={`${errors.message ? inputErrorClasses : inputClasses} resize-y`}
        />
      </Field>

      <Field id="testimonial-rating" label="Rating" error={errors.rating}>
        <div className="flex flex-wrap gap-1.5">
          {RATING_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={rating === option}
              onClick={() => setRating(option)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
                rating === option
                  ? "border-pahadi bg-pahadi text-snow"
                  : "border-line bg-snow text-muted hover:border-pahadi/40 hover:text-pahadi"
              }`}
            >
              <Star className="h-3.5 w-3.5" aria-hidden="true" /> {option}
            </button>
          ))}
        </div>
      </Field>

      <ToggleField
        id="testimonial-active"
        label="Active"
        checked={isActive}
        onChange={setIsActive}
        hint="Inactive testimonials are hidden from the homepage."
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add testimonial"}
        </button>
      </div>
    </form>
  );
}

export default function TestimonialsAdminPage() {
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(getTestimonials);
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
      if (editing) await updateTestimonial(editing.id, payload);
      else await createTestimonial(payload);
      setModalOpen(false);
      showFlash(editing ? "Testimonial updated." : "Testimonial added.");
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
      await deleteTestimonial(deleting.id);
      setDeleting(null);
      showFlash("Testimonial deleted.");
      await reload();
    } catch (deleteError) {
      setDeleting(null);
      showFlash(errorMessage(deleteError));
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Testimonials"
        title="Testimonials"
        subtitle="Guest reviews published in the testimonials section on the homepage."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add testimonial
          </button>
        }
      />

      <div className="mt-8 space-y-4">
        {flash ? <Alert tone="success">{flash}</Alert> : null}

        {loading ? <LoadingState label="Loading testimonials…" /> : null}
        {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState
            title="No testimonials yet"
            message="Add your first guest review and it will appear on the homepage."
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2">
              {items.map((record) => {
                const name = record?.name ?? record?.author ?? "Guest";
                const quoteText =
                  record?.message ?? record?.quote ?? record?.content ?? record?.text ?? record?.review ?? "";
                const ratingValue = record?.rating != null ? Number(record.rating) : 5;
                const isActive = record?.is_active !== false;
                return (
                  <li key={record.id} className="flex h-full flex-col rounded-3xl border border-line bg-snow p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-0.5 text-cafe" aria-label={`Rated ${ratingValue} out of 5`}>
                        {RATING_OPTIONS.map((star) => (
                          <Star key={star} aria-hidden="true" className={`h-4 w-4 ${star <= ratingValue ? "fill-current" : "opacity-30"}`} />
                        ))}
                      </div>
                      {!isActive ? (
                        <span className="rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">“{quoteText}”</p>
                    <div className="mt-4 border-t border-line pt-3">
                      <p className="font-semibold text-text">{name}</p>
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
                        aria-label={`Delete testimonial from ${name}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="testimonials" />
          </>
        ) : null}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit testimonial" : "Add testimonial"}
        description={editing ? "Update this guest review." : "Add a new guest review."}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <TestimonialForm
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
        title="Delete this testimonial?"
        message="The review will be removed from the website. This can't be undone."
      />
    </>
  );
}
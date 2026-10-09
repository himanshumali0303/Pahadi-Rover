import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createRoomFacility,
  createRoomImage,
  deleteRoomFacility,
  deleteRoomImage,
  getRoom,
  getRoomFacilities,
  getRoomImages,
  updateRoomFacility,
  updateRoomImage,
} from "@/api/rooms";
import { errorMessage, fieldErrors } from "@/api/client";
import { FACILITY_FIELDS, ROOM_IMAGE_FIELDS } from "@/api/schema";
import { Alert } from "@/components/admin/Alert";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { Modal } from "@/components/admin/Modal";
import { Pagination } from "@/components/admin/Pagination";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { useAsync, usePagedList } from "@/hooks/useApi";
import { useFlash } from "@/hooks/useFlash";

function RoomSummary({ roomId }) {
  const { data, loading, error, reload } = useAsync(
    () => getRoom(roomId).then((response) => response.data),
    { enabled: Boolean(roomId) }
  );

  if (loading) return <LoadingState label="Loading room details…" />;
  if (error || !data) {
    return (
      <ErrorState
        message={errorMessage(error) || "Room not found."}
        onRetry={reload}
      />
    );
  }

  const name = data?.name ?? data?.title ?? "Room";
  const short =
    data?.short_description ?? data?.shortDescription ?? data?.summary ?? "";
  const long =
    data?.long_description ?? data?.longDescription ?? data?.description ?? "";
  const meta = [
    data?.price,
    data?.availability_text,
    data?.availabilityText,
    data?.max_guests != null ? `Sleeps ${data.max_guests}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-text">{name}</h2>
        {meta ? <p className="text-sm font-medium text-pahadi">{meta}</p> : null}
      </div>
      {short ? <p className="mt-3 text-sm font-medium text-muted">{short}</p> : null}
      {long ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{long}</p>
      ) : null}
    </div>
  );
}

function FacilitiesSection({ roomId }) {
  const loadFacilities = (params) => getRoomFacilities(roomId, params);
  const {
    items,
    loading,
    error,
    reload,
    page,
    goToPage,
    count,
    next,
    previous,
  } = usePagedList(loadFacilities);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, showFlash] = useFlash();

  const openCreate = () => {
    setEditing(null);
    setFormError("");
    setModalOpen(true);
  };
  const openEdit = (record) => {
    setEditing(record);
    setFormError("");
    setModalOpen(true);
  };

  async function handleSubmit(payload) {
    setSubmitting(true);
    setFormError("");
    try {
      if (editing) await updateRoomFacility(roomId, editing.id, payload);
      else await createRoomFacility(roomId, payload);
      setModalOpen(false);
      showFlash(editing ? "Facility updated." : "Facility added.");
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
      await deleteRoomFacility(roomId, deleting.id);
      setDeleting(null);
      showFlash("Facility deleted.");
      await reload();
    } catch (deleteError) {
      setDeleting(null);
      showFlash(errorMessage(deleteError));
    }
  }

  return (
    <section aria-labelledby="facilities-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="facilities-heading" className="font-display text-xl font-semibold text-text">
            Facilities
          </h2>
          <p className="mt-1 text-sm text-muted">Shown as chips on the room details.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-4 py-2 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add facility
        </button>
      </div>

      {flash ? <Alert tone="success">{flash}</Alert> : null}

      {loading ? <LoadingState label="Loading facilities…" /> : null}
      {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
      {!loading && !error && items.length === 0 ? (
        <EmptyState title="No facilities yet" message="Add the first facility for this room." />
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {items.map((record) => {
              const name = record?.name ?? record?.title ?? record?.label ?? "Facility";
              const description = record?.description ?? "";
              return (
                <li key={record.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-text">{name}</p>
                    {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(record)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(record)}
                      aria-label={`Delete facility ${name}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="facilities" />
        </>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit facility" : "Add facility"}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <FacilityForm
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
        title="Delete this facility?"
        message={`“${deleting?.name ?? "Facility"}” will be removed from this room.`}
      />
    </section>
  );
}

function FacilityForm({ initial, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState(initial?.name ?? initial?.title ?? initial?.label ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add a facility name.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const payload = { [FACILITY_FIELDS.name]: name.trim() };
    if (description.trim()) payload[FACILITY_FIELDS.description] = description.trim();
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="facility-name" label="Facility" required error={errors.name}>
        <input
          id="facility-name"
          name="name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Mountain views"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "facility-name-error" : undefined}
          className={errors.name ? inputErrorClasses : inputClasses}
        />
      </Field>
      <Field id="facility-description" label="Description" error={errors.description}>
        <input
          id="facility-description"
          name="description"
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional detail"
          className={inputClasses}
        />
      </Field>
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add facility"}
        </button>
      </div>
    </form>
  );
}

function ImagesSection({ roomId }) {
  const loadImages = (params) => getRoomImages(roomId, params);
  const {
    items,
    loading,
    error,
    reload,
    page,
    goToPage,
    count,
    next,
    previous,
  } = usePagedList(loadImages);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, showFlash] = useFlash();

  const openCreate = () => {
    setEditing(null);
    setFormError("");
    setModalOpen(true);
  };
  const openEdit = (record) => {
    setEditing(record);
    setFormError("");
    setModalOpen(true);
  };

  async function handleSubmit(payload) {
    setSubmitting(true);
    setFormError("");
    try {
      if (editing) await updateRoomImage(roomId, editing.id, payload);
      else await createRoomImage(roomId, payload);
      setModalOpen(false);
      showFlash(editing ? "Image updated." : "Image added.");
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
      await deleteRoomImage(roomId, deleting.id);
      setDeleting(null);
      showFlash("Image deleted.");
      await reload();
    } catch (deleteError) {
      setDeleting(null);
      showFlash(errorMessage(deleteError));
    }
  }

  return (
    <section aria-labelledby="images-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="images-heading" className="font-display text-xl font-semibold text-text">
            Images
          </h2>
          <p className="mt-1 text-sm text-muted">Shown as the room thumbnail and in its photo gallery.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-4 py-2 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add image
        </button>
      </div>

      {flash ? <Alert tone="success">{flash}</Alert> : null}

      {loading ? <LoadingState label="Loading images…" /> : null}
      {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
      {!loading && !error && items.length === 0 ? (
        <EmptyState title="No room images yet" message="Add the first photo of this room." />
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((record) => {
              const image =
                record?.image ?? record?.image_url ?? record?.url ?? record?.src ?? "";
              const alt = record?.alt ?? record?.image_alt ?? record?.caption ?? "Room photo";
              return (
                <li key={record.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm">
                  <img src={image} alt={alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  <div className="p-4">
                    <p className="truncate text-sm font-medium text-muted">{alt}</p>
                    <div className="mt-3 flex gap-2">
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
                        aria-label={`Delete room image`}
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
          <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="images" />
        </>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit image" : "Add image"}
        description={editing ? "Update this room photo." : "Add a photo of this room."}
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <RoomImageForm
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
        title="Delete this image?"
        message="The photo will be removed from this room. This can't be undone."
      />
    </section>
  );
}

function RoomImageForm({ initial, onSubmit, onCancel, submitting }) {
  const [image, setImage] = useState(
    initial
      ? (initial.image ?? initial.image_url ?? initial.url ?? initial.src ?? "")
      : ""
  );
  const [alt, setAlt] = useState(initial?.alt ?? initial?.image_alt ?? initial?.caption ?? "");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!image.trim()) nextErrors.image = "Please paste an image URL.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const payload = { [ROOM_IMAGE_FIELDS.image]: image.trim() };
    if (alt.trim()) payload[ROOM_IMAGE_FIELDS.alt] = alt.trim();
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <ImageField
        id="room-image"
        label="Image URL"
        value={image}
        onChange={setImage}
        error={errors.image}
        required
        hint="Absolute URL or a path the backend serves directly."
      />
      <Field id="room-image-alt" label="Description" error={errors.alt} hint="Optional — used as alt text for accessibility.">
        <input
          id="room-image-alt"
          name="alt"
          type="text"
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
          placeholder="e.g. Room 1, main view"
          className={inputClasses}
        />
      </Field>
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add image"}
        </button>
      </div>
    </form>
  );
}

export default function RoomDetailsPage() {
  const { roomId } = useParams();

  return (
    <>
      <PageHeader
        eyebrow="Rooms"
        title="Room details"
        subtitle="View the room, manage its facilities and photos. The supplied API has no room edit/delete endpoint, so those aren't offered here."
        actions={
          <Link
            to="/admin/rooms"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All rooms
          </Link>
        }
      />

      <div className="mt-8 space-y-10">
        <RoomSummary roomId={roomId} />
        <FacilitiesSection roomId={roomId} />
        <ImagesSection roomId={roomId} />
      </div>
    </>
  );
}
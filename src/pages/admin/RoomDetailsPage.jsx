import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createRoomFacility,
  createRoomImage,
  deleteRoom,
  deleteRoomFacility,
  deleteRoomImage,
  getRoom,
  getRoomFacilities,
  getRoomImages,
  updateRoom,
  updateRoomFacility,
  updateRoomImage,
} from "@/api/rooms";
import { errorMessage, fieldErrors } from "@/api/client";
import { readImage } from "@/api/normalize";
import { FACILITY_FIELDS, ROOM_FIELDS, ROOM_IMAGE_FIELDS } from "@/api/schema";
import { buildFormData } from "@/api/uploads";
import { Alert } from "@/components/admin/Alert";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { FileImageField } from "@/components/admin/FileImageField";
import { ToggleField } from "@/components/admin/ToggleField";
import { Modal } from "@/components/admin/Modal";
import { Pagination } from "@/components/admin/Pagination";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { useAsync, usePagedList } from "@/hooks/useApi";
import { useFlash } from "@/hooks/useFlash";

function roomMeta(room) {
  return [
    room?.price != null && room.price !== "" ? `₹${room.price}` : null,
    room?.availability_text ?? room?.availabilityText,
    room?.max_guests != null ? `Sleeps ${room.max_guests}` : null,
    room?.bedrooms != null ? `${room.bedrooms} bed${Number(room.bedrooms) === 1 ? "" : "s"}` : null,
    room?.bathrooms != null ? `${room.bathrooms} bath` : null,
    room?.bed_type,
  ]
    .filter(Boolean)
    .join(" · ");
}

function RoomSummary({ room }) {
  const name = room?.name ?? room?.title ?? "Room";
  const short = room?.short_description ?? room?.shortDescription ?? "";
  const long = room?.long_description ?? room?.longDescription ?? "";
  const meta = roomMeta(room);
  return (
    <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-text">{name}</h2>
          {room?.slug ? <p className="mt-1 font-mono text-xs text-muted">{room.slug}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          {room?.is_active === false ? (
            <span className="rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
              Hidden
            </span>
          ) : null}
          {meta ? <p className="text-sm font-medium text-pahadi">{meta}</p> : null}
        </div>
      </div>
      {short ? <p className="mt-3 text-sm font-medium text-muted">{short}</p> : null}
      {long ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{long}</p>
      ) : null}
    </div>
  );
}

function RoomForm({ initial, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState(initial?.name ?? initial?.title ?? "");
  const [shortDescription, setShortDescription] = useState(
    initial?.short_description ?? initial?.shortDescription ?? ""
  );
  const [longDescription, setLongDescription] = useState(
    initial?.long_description ?? initial?.longDescription ?? ""
  );
  const [price, setPrice] = useState(
    initial?.price != null && initial.price !== "" ? String(initial.price) : ""
  );
  const [maxGuests, setMaxGuests] = useState(
    initial?.max_guests != null ? String(initial.max_guests) : ""
  );
  const [bedrooms, setBedrooms] = useState(
    initial?.bedrooms != null ? String(initial.bedrooms) : ""
  );
  const [bathrooms, setBathrooms] = useState(
    initial?.bathrooms != null ? String(initial.bathrooms) : ""
  );
  const [bedType, setBedType] = useState(initial?.bed_type ?? "");
  const [availabilityText, setAvailabilityText] = useState(initial?.availability_text ?? "");
  const [isActive, setIsActive] = useState(initial ? initial.is_active !== false : true);
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add a room name.";
    if (price.trim() && !Number.isFinite(Number(price))) {
      nextErrors.price = "Enter a number, e.g. 3500 or 3500.50.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      [ROOM_FIELDS.name]: name.trim(),
      [ROOM_FIELDS.isActive]: isActive,
    };
    if (shortDescription.trim()) payload[ROOM_FIELDS.shortDescription] = shortDescription.trim();
    if (longDescription.trim()) payload[ROOM_FIELDS.longDescription] = longDescription.trim();
    if (price.trim()) payload[ROOM_FIELDS.price] = String(Number(price));
    const intFields = [
      [maxGuests, ROOM_FIELDS.maxGuests],
      [bedrooms, ROOM_FIELDS.bedrooms],
      [bathrooms, ROOM_FIELDS.bathrooms],
    ];
    for (const [value, field] of intFields) {
      if (value.trim()) payload[field] = String(Number(value));
    }
    if (bedType.trim()) payload[ROOM_FIELDS.bedType] = bedType.trim();
    if (availabilityText.trim()) payload[ROOM_FIELDS.availabilityText] = availabilityText.trim();
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="room-name" label="Room name" required error={errors.name}>
        <input
          id="room-name"
          name="name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Room 1"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "room-name-error" : undefined}
          className={errors.name ? inputErrorClasses : inputClasses}
        />
      </Field>

      <Field id="room-short" label="Short description" error={errors.short_description} hint="Shown on the homepage room cards.">
        <input
          id="room-short"
          name="shortDescription"
          type="text"
          value={shortDescription}
          onChange={(event) => setShortDescription(event.target.value)}
          placeholder="A comfortable room with mountain views"
          className={inputClasses}
        />
      </Field>

      <Field id="room-long" label="Long description" error={errors.long_description} hint="Shown on the public rooms page.">
        <textarea
          id="room-long"
          name="longDescription"
          rows={4}
          value={longDescription}
          onChange={(event) => setLongDescription(event.target.value)}
          placeholder="The full description guests read before enquiring."
          className={`${inputClasses} resize-y`}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="room-price" label="Price (₹)" error={errors.price} hint="A number in rupees, e.g. 3500 or 3500.50.">
          <input
            id="room-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="e.g. 3500"
            className={inputClasses}
          />
        </Field>

        <Field id="room-guests" label="Max guests" error={errors.max_guests} hint="Optional — e.g. 2.">
          <input
            id="room-guests"
            name="maxGuests"
            type="number"
            min="1"
            value={maxGuests}
            onChange={(event) => setMaxGuests(event.target.value)}
            placeholder="e.g. 2"
            className={inputClasses}
          />
        </Field>

        <Field id="room-bedrooms" label="Bedrooms" error={errors.bedrooms}>
          <input
            id="room-bedrooms"
            name="bedrooms"
            type="number"
            min="0"
            value={bedrooms}
            onChange={(event) => setBedrooms(event.target.value)}
            placeholder="e.g. 1"
            className={inputClasses}
          />
        </Field>

        <Field id="room-bathrooms" label="Bathrooms" error={errors.bathrooms}>
          <input
            id="room-bathrooms"
            name="bathrooms"
            type="number"
            min="0"
            value={bathrooms}
            onChange={(event) => setBathrooms(event.target.value)}
            placeholder="e.g. 1"
            className={inputClasses}
          />
        </Field>
      </div>

      <Field id="room-bed-type" label="Bed type" error={errors.bed_type} hint="Optional — e.g. Double bed.">
        <input
          id="room-bed-type"
          name="bedType"
          type="text"
          value={bedType}
          onChange={(event) => setBedType(event.target.value)}
          placeholder="e.g. Double bed"
          className={inputClasses}
        />
      </Field>

      <Field id="room-availability" label="Availability note" error={errors.availability_text} hint="Optional — e.g. Only one room left.">
        <input
          id="room-availability"
          name="availabilityText"
          type="text"
          value={availabilityText}
          onChange={(event) => setAvailabilityText(event.target.value)}
          placeholder="e.g. Only one room left"
          className={inputClasses}
        />
      </Field>

      <ToggleField
        id="room-active"
        label="Active"
        checked={isActive}
        onChange={setIsActive}
        hint="Inactive rooms are hidden from the public rooms page."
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
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function FacilitiesSection({ roomId }) {
  const loadFacilities = (params) => getRoomFacilities(roomId, params);
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(loadFacilities);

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
              return (
                <li key={record.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-semibold text-text">{name}</p>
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
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add a facility name.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({ [FACILITY_FIELDS.name]: name.trim() });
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
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(loadImages);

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
              const image = readImage(record);
              const alt = record?.alt_text ?? record?.alt ?? "Room photo";
              return (
                <li key={record.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm">
                  <img src={image} alt={alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-muted">{alt}</p>
                      {record?.is_primary ? (
                        <span className="shrink-0 rounded-full border border-pahadi/25 bg-pahadi/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pahadi">
                          Primary
                        </span>
                      ) : null}
                    </div>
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
                        aria-label="Delete room image"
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
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState(initial?.alt_text ?? initial?.alt ?? "");
  const [isPrimary, setIsPrimary] = useState(Boolean(initial?.is_primary));
  const [errors, setErrors] = useState({});

  const existingImage = initial ? readImage(initial) : "";

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!initial && !file) nextErrors.image = "Please choose an image to upload.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const record = {
      [ROOM_IMAGE_FIELDS.alt]: alt.trim(),
      [ROOM_IMAGE_FIELDS.isPrimary]: isPrimary,
    };
    onSubmit(buildFormData(record, file, ROOM_IMAGE_FIELDS.image));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FileImageField
        id="room-image"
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
      <ToggleField
        id="room-image-primary"
        label="Primary image"
        checked={isPrimary}
        onChange={setIsPrimary}
        hint="The primary image is used as the room's main thumbnail."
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
          {submitting ? "Saving…" : initial ? "Save changes" : "Add image"}
        </button>
      </div>
    </form>
  );
}

export default function RoomDetailsPage() {
  const { roomSlug } = useParams();
  const navigate = useNavigate();
  const { data: room, loading, error, reload } = useAsync(
    () => getRoom(roomSlug).then((response) => response.data),
    { enabled: Boolean(roomSlug) }
  );
  const roomId = room?.id != null ? String(room.id) : null;

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, showFlash] = useFlash();

  async function handleEditSubmit(payload) {
    setSubmitting(true);
    setFormError("");
    try {
      await updateRoom(roomSlug, payload);
      setEditOpen(false);
      showFlash("Room updated.");
      await reload();
    } catch (submitError) {
      const serverErrors = fieldErrors(submitError);
      setFormError(serverErrors._ || errorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setSubmitting(true);
    try {
      await deleteRoom(roomSlug);
      navigate("/admin/rooms", { replace: true });
    } catch (deleteError) {
      setDeleteOpen(false);
      showFlash(errorMessage(deleteError));
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Rooms"
        title="Room details"
        subtitle="Edit the room and manage its facilities and photos. Facilities and photos are saved to the backend."
        actions={
          <>
            <Link
              to="/admin/rooms"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All rooms
            </Link>
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setEditOpen(true);
              }}
              disabled={!room}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-60"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" /> Edit room
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              disabled={!room}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-snow px-5 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
            </button>
          </>
        }
      />

      <div className="mt-8 space-y-10">
        {flash ? <Alert tone="success">{flash}</Alert> : null}

        {loading ? <LoadingState label="Loading room details…" /> : null}
        {!loading && error ? (
          <ErrorState message={errorMessage(error) || "Room not found."} onRetry={reload} />
        ) : null}

        {!loading && !error && room ? (
          <>
            <RoomSummary room={room} />
            {roomId ? (
              <>
                <FacilitiesSection roomId={roomId} />
                <ImagesSection roomId={roomId} />
              </>
            ) : null}
          </>
        ) : null}
      </div>

      <Modal
        open={editOpen}
        onClose={() => !submitting && setEditOpen(false)}
        title="Edit room"
        description="Update this room's details."
      >
        {formError ? <div className="mb-4"><Alert tone="error">{formError}</Alert></div> : null}
        <RoomForm
          initial={room}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditOpen(false)}
          submitting={submitting}
        />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete this room?"
        message={`“${room?.name ?? "This room"}” and its facilities and photos will be removed. This can't be undone.`}
      />
    </>
  );
}

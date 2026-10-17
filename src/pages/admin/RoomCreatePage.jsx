import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { createRoom } from "@/api/rooms";
import { errorMessage, fieldErrors } from "@/api/client";
import { ROOM_FIELDS } from "@/api/schema";
import { Alert } from "@/components/admin/Alert";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/PageHeader";

export default function RoomCreatePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [price, setPrice] = useState("");
  const [maxGuests, setMaxGuests] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Please add a room name.";
    if (price.trim() && !Number.isFinite(Number(price))) {
      nextErrors.price = "Enter a number, e.g. 3500 or 3500.50.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = { [ROOM_FIELDS.name]: name.trim() };
    if (shortDescription.trim()) payload[ROOM_FIELDS.shortDescription] = shortDescription.trim();
    if (longDescription.trim()) payload[ROOM_FIELDS.longDescription] = longDescription.trim();
    if (price.trim()) payload[ROOM_FIELDS.price] = String(Number(price));
    const guests = Number(maxGuests);
    if (maxGuests.trim() && Number.isFinite(guests) && guests > 0) {
      payload[ROOM_FIELDS.maxGuests] = String(guests);
    }

    setSubmitting(true);
    setFormError("");
    try {
      const response = await createRoom(payload);
      const slug = response.data?.slug;
      const newId = response.data?.id ?? response.data?.pk;
      navigate(slug ? `/admin/rooms/${slug}` : newId ? `/admin/rooms/${newId}` : "/admin/rooms", { replace: true });
    } catch (submitError) {
      const serverErrors = fieldErrors(submitError);
      setFormError(serverErrors._ || errorMessage(submitError));
      setErrors(serverErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Rooms"
        title="Add a room"
        subtitle="Details, then add its facilities and photos from the room page."
        actions={
          <Link
            to="/admin/rooms"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-snow px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All rooms
          </Link>
        }
      />

      <div className="mt-8 max-w-2xl space-y-4">
        {formError ? <Alert tone="error">{formError}</Alert> : null}

        <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-line bg-snow p-6 shadow-sm sm:p-8">
          <div className="space-y-4">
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
                rows={5}
                value={longDescription}
                onChange={(event) => setLongDescription(event.target.value)}
                placeholder="The full description guests read before enquiring."
                className={`${inputClasses} resize-y`}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="room-price" label="Price (₹)" error={errors.price} hint="Optional — a number in rupees, e.g. 3500.">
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
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/admin/rooms"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-transparent px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-60 sm:w-auto"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? "Creating…" : "Create room"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
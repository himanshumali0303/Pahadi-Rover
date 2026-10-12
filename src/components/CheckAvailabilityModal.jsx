import { useId, useState } from "react";
import { Button } from "@/components/Button";
import { Modal } from "@/components/admin/Modal";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { CalendarIcon } from "@/components/Icons";
import { maxGuestsOf } from "@/lib/roomDisplay";
import {
  availabilityEnquiryMessage,
  buildWhatsAppUrl,
  hasWhatsApp,
} from "@/lib/whatsapp";

function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function displayDate(iso) {
  if (!iso) return "";
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Check-availability preferences. There is no availability API yet, so this
 * form NEVER claims the room is available or booked: it validates the guest's
 * dates and party size, shows a clear summary, states plainly that live
 * confirmation is not connected, and hands off to the property's contact
 * channel. Deliberately a separate component so a real availability endpoint
 * (room id + check-in + check-out + guests) can be dropped in later.
 */
export function CheckAvailabilityModal({ room, onClose }) {
  const roomName = room?.name || "this room";
  const maxGuests = maxGuestsOf(room);
  const guestCap = maxGuests ?? 10;

  const today = toISODate(new Date());
  const ids = {
    checkIn: useId(),
    checkOut: useId(),
    guests: useId(),
  };

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function validate() {
    const next = {};
    if (!checkIn) next.checkIn = "Choose a check-in date.";
    if (!checkOut) next.checkOut = "Choose a check-out date.";
    if (checkIn && checkOut && checkOut <= checkIn) {
      next.checkOut = "Check-out must be after check-in.";
    }
    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1) {
      next.guests = "Enter at least one guest.";
    } else if (maxGuests && guestCount > maxGuests) {
      next.guests = `This room sleeps up to ${maxGuests} guests.`;
    }
    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitted(true);
  }

  const whatsappHref = buildWhatsAppUrl(
    availabilityEnquiryMessage({
      roomName,
      checkIn: displayDate(checkIn),
      checkOut: displayDate(checkOut),
      guests: `${guests} guest${Number(guests) === 1 ? "" : "s"}`,
    })
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Check availability"
      description={`Tell us your dates and party size for ${roomName}.`}
    >
      {submitted ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-line bg-mist p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Your preferences
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Room</dt>
                <dd className="font-medium text-text">{roomName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Check-in</dt>
                <dd className="font-medium text-text">{displayDate(checkIn)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Check-out</dt>
                <dd className="font-medium text-text">{displayDate(checkOut)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Guests</dt>
                <dd className="font-medium text-text">
                  {guests} guest{Number(guests) === 1 ? "" : "s"}
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-sm leading-relaxed text-muted">
            Your dates and guest preferences are ready. Live room availability
            confirmation is not yet available online. Please contact the
            property to confirm your stay.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            {hasWhatsApp ? (
              <Button
                href={whatsappHref}
                external
                className="w-full sm:w-auto"
              >
                Continue on WhatsApp
              </Button>
            ) : (
              <Button href="/contact" className="w-full sm:w-auto">
                Go to contact page
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setSubmitted(false)}
              className="w-full sm:w-auto"
            >
              Change details
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={ids.checkIn} label="Check-in" required error={errors.checkIn}>
              <input
                id={ids.checkIn}
                name="checkIn"
                type="date"
                min={today}
                value={checkIn}
                onChange={(event) => setCheckIn(event.target.value)}
                aria-invalid={Boolean(errors.checkIn)}
                aria-describedby={errors.checkIn ? `${ids.checkIn}-error` : undefined}
                className={errors.checkIn ? inputErrorClasses : inputClasses}
              />
            </Field>
            <Field id={ids.checkOut} label="Check-out" required error={errors.checkOut}>
              <input
                id={ids.checkOut}
                name="checkOut"
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
                aria-invalid={Boolean(errors.checkOut)}
                aria-describedby={errors.checkOut ? `${ids.checkOut}-error` : undefined}
                className={errors.checkOut ? inputErrorClasses : inputClasses}
              />
            </Field>
          </div>

          <Field
            id={ids.guests}
            label="Guests"
            required
            error={errors.guests}
            hint={
              maxGuests
                ? `This room sleeps up to ${maxGuests} guests.`
                : "Enter the number of guests travelling."
            }
          >
            <input
              id={ids.guests}
              name="guests"
              type="number"
              min={1}
              max={guestCap}
              step={1}
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              aria-invalid={Boolean(errors.guests)}
              aria-describedby={errors.guests ? `${ids.guests}-error` : undefined}
              className={errors.guests ? inputErrorClasses : inputClasses}
            />
          </Field>

          <div className="flex items-start gap-2 rounded-2xl bg-mist p-4 text-xs leading-relaxed text-muted">
            <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-pahadi" />
            <p>
              This is a request, not a confirmed booking. We&apos;ll show your
              details to the property to confirm availability — dates cannot be
              held online yet.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              Review request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

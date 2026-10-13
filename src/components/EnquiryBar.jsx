import { useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "@/components/Container";
import { buildWhatsAppUrl, hasWhatsApp } from "@/lib/whatsapp";
import { formatDate, isNotInPast } from "@/lib/booking";

const EMPTY = { name: "", phone: "", startDate: "", endDate: "" };

const fieldClasses =
    "h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-sm font-medium text-ink shadow-sm transition-colors placeholder:text-muted focus:border-cafe focus:outline-none focus:ring-2 focus:ring-cafe/40";
const fieldErrorClasses =
    "h-12 w-full rounded-xl border border-rose-300 bg-white px-4 text-sm font-medium text-ink shadow-sm transition-colors placeholder:text-muted focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200";

// Local yyyy-mm-dd (avoid toISOString, which shifts the date across timezones).
function todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

function validPhone(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
}

function buildMessage(values) {
    return [
        "Hello Pahadi Rovers, I would like to make an enquiry.",
        "",
        `Name: ${values.name.trim()}`,
        `Phone: ${values.phone.trim()}`,
        `Start date: ${formatDate(values.startDate)}`,
        `End date: ${formatDate(values.endDate)}`,
    ].join("\n");
}

// Compact enquiry strip that sits at the bottom edge of the hero. Submission
// follows the site's existing pattern: validate, then open WhatsApp with the
// enquiry pre-written. It never claims the dates are confirmed.
export function EnquiryBar() {
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle");

    function validate(input) {
        const next = {};
        if (!input.name.trim()) {
            next.name = "Please enter your name.";
        }
        else if (input.name.trim().length < 2) {
            next.name = "Your name looks too short.";
        }
        if (!input.phone.trim()) {
            next.phone = "Please enter your phone number.";
        }
        else if (!validPhone(input.phone)) {
            next.phone = "Please enter a valid phone number.";
        }
        if (!input.startDate) {
            next.startDate = "Please choose a start date.";
        }
        else if (!isNotInPast(input.startDate)) {
            next.startDate = "Start date can't be in the past.";
        }
        if (!input.endDate) {
            next.endDate = "Please choose an end date.";
        }
        else if (!isNotInPast(input.endDate)) {
            next.endDate = "End date can't be in the past.";
        }
        else if (input.startDate && input.endDate < input.startDate) {
            next.endDate = "End date must be on or after the start date.";
        }
        return next;
    }

    function update(field, value) {
        setValues((previous) => ({ ...previous, [field]: value }));
        setStatus("idle");
        setErrors((previous) => {
            if (!previous[field])
                return previous;
            const next = { ...previous };
            delete next[field];
            return next;
        });
    }

    function handleSubmit(event) {
        event.preventDefault();
        const nextErrors = validate(values);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            const firstInvalid = ["name", "phone", "startDate", "endDate"].find((field) => nextErrors[field]);
            if (firstInvalid) {
                event.currentTarget.querySelector(`[name="${firstInvalid}"]`)?.focus();
            }
            return;
        }
        if (!hasWhatsApp) {
            setStatus("no-channel");
            return;
        }
        setStatus("opening");
        window.open(buildWhatsAppUrl(buildMessage(values)), "_blank", "noopener,noreferrer");
    }

    const today = todayISO();

    return (<div className="relative z-30 -mt-6 sm:-mt-8">
      <Container>
        <form onSubmit={handleSubmit} noValidate aria-label="Quick enquiry" className="rounded-2xl border border-white/10 bg-gradient-to-r from-ink/95 via-ink/90 to-ink/95 p-3 shadow-2xl shadow-ink/25 ring-1 ring-black/5 backdrop-blur-md sm:p-4">
          <h2 className="sr-only">Quick enquiry</h2>

          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_1fr_1fr_auto]">
            <div>
              <label htmlFor="enquiry-name" className="sr-only">
                Your Name
              </label>
              <input id="enquiry-name" name="name" type="text" autoComplete="name" placeholder="Your Name" value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "enquiry-name-error" : undefined} className={errors.name ? fieldErrorClasses : fieldClasses}/>
              {errors.name ? (<p id="enquiry-name-error" role="alert" className="mt-1 text-xs font-medium text-rose-300">
                  {errors.name}
                </p>) : null}
            </div>

            <div>
              <label htmlFor="enquiry-phone" className="sr-only">
                Your Phone No.
              </label>
              <input id="enquiry-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Your Phone No." value={values.phone} onChange={(event) => update("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "enquiry-phone-error" : undefined} className={errors.phone ? fieldErrorClasses : fieldClasses}/>
              {errors.phone ? (<p id="enquiry-phone-error" role="alert" className="mt-1 text-xs font-medium text-rose-300">
                  {errors.phone}
                </p>) : null}
            </div>

            <div>
              <label htmlFor="enquiry-start" className="sr-only">
                Start Date
              </label>
              <input id="enquiry-start" name="startDate" type="date" min={today} value={values.startDate} onChange={(event) => update("startDate", event.target.value)} aria-invalid={Boolean(errors.startDate)} aria-describedby={errors.startDate ? "enquiry-start-error" : undefined} className={errors.startDate ? fieldErrorClasses : fieldClasses}/>
              {errors.startDate ? (<p id="enquiry-start-error" role="alert" className="mt-1 text-xs font-medium text-rose-300">
                  {errors.startDate}
                </p>) : null}
            </div>

            <div>
              <label htmlFor="enquiry-end" className="sr-only">
                End Date
              </label>
              <input id="enquiry-end" name="endDate" type="date" min={values.startDate || today} value={values.endDate} onChange={(event) => update("endDate", event.target.value)} aria-invalid={Boolean(errors.endDate)} aria-describedby={errors.endDate ? "enquiry-end-error" : undefined} className={errors.endDate ? fieldErrorClasses : fieldClasses}/>
              {errors.endDate ? (<p id="enquiry-end-error" role="alert" className="mt-1 text-xs font-medium text-rose-300">
                  {errors.endDate}
                </p>) : null}
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <button type="submit" className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-cafe px-6 text-sm font-bold uppercase tracking-wide text-ink shadow-sm transition-all duration-200 hover:bg-cafe-deep hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe lg:w-auto lg:px-7">
                Send Enquiry
              </button>
            </div>
          </div>

          {status === "opening" ? (<p role="status" className="mt-3 text-center text-xs font-medium text-snow/80">
              Opening WhatsApp with your enquiry…
            </p>) : null}
          {status === "no-channel" ? (<p role="status" className="mt-3 text-center text-xs font-medium text-snow/80">
              WhatsApp is unavailable right now — please{" "}
              <Link to="/contact" className="font-semibold text-cafe underline underline-offset-2">
                use the contact form
              </Link>
              .
            </p>) : null}
        </form>
      </Container>
    </div>);
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { register } from "@/api/auth";
import { errorMessage, fieldErrors, isApiConfigured } from "@/api/client";
import { Logo } from "@/components/Logo";
import { Alert } from "@/components/admin/Alert";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { useAuth } from "@/admin/auth-context";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = "Please choose a username.";
    if (!form.email.trim()) nextErrors.email = "Please enter your email address.";
    else if (!EMAIL_PATTERN.test(form.email.trim())) nextErrors.email = "That email doesn't look right.";
    if (!form.password) nextErrors.password = "Please choose a password.";
    else if (form.password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (!form.confirm) nextErrors.confirm = "Please repeat your password.";
    else if (form.confirm !== form.password) nextErrors.confirm = "Passwords don't match.";
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFormError("");
    setFormNotice("");
    setSubmitting(true);
    try {
      const result = await register(form);
      if (result.autoSignedIn) {
        signIn();
        navigate("/admin", { replace: true });
      } else {
        setFormNotice(
          "Registration successful. Please sign in with your new credentials."
        );
        setForm({ username: "", email: "", password: "", confirm: "" });
      }
    } catch (error) {
      setFormError(errorMessage(error));
      setErrors(fieldErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-line bg-snow p-8 shadow-sm sm:p-10">
          <Logo />

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-muted">Admin</p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-text">
            Create an account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Register to manage the gallery, testimonials, café and rooms.
          </p>

          {!isApiConfigured() ? (
            <div className="mt-6">
              <Alert tone="info">
                No backend configured. Set <code className="font-mono">VITE_API_BASE_URL</code> in{" "}
                <code className="font-mono">.env</code> and restart the dev server to enable
                registration.
              </Alert>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {formError ? <Alert tone="error">{formError}</Alert> : null}
            {formNotice ? <Alert tone="success">{formNotice}</Alert> : null}

            <Field id="username" label="Username" required error={errors.username}>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={form.username}
                onChange={(event) => setField("username", event.target.value)}
                placeholder="Choose a username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "username-error" : undefined}
                className={errors.username ? inputErrorClasses : inputClasses}
              />
            </Field>

            <Field id="email" label="Email" required error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={errors.email ? inputErrorClasses : inputClasses}
              />
            </Field>

            <Field id="password" label="Password" required error={errors.password}>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => setField("password", event.target.value)}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={errors.password ? inputErrorClasses : inputClasses}
              />
            </Field>

            <Field id="confirm" label="Confirm password" required error={errors.confirm}>
              <input
                id="confirm"
                name="confirm"
                type="password"
                required
                autoComplete="new-password"
                value={form.confirm}
                onChange={(event) => setField("confirm", event.target.value)}
                placeholder="Repeat your password"
                aria-invalid={Boolean(errors.confirm)}
                aria-describedby={errors.confirm ? "confirm-error" : undefined}
                className={errors.confirm ? inputErrorClasses : inputClasses}
              />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            <Link
              to="/admin/login"
              className="font-semibold text-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              Already have an account? Sign in
            </Link>
            {" · "}
            <Link
              to="/"
              className="font-semibold text-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              Back to site
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
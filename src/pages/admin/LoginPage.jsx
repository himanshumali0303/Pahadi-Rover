import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { login } from "@/api/auth";
import { errorMessage, fieldErrors, isApiConfigured } from "@/api/client";
import { Logo } from "@/components/Logo";
import { Alert } from "@/components/admin/Alert";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { useAuth } from "@/admin/auth-context";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || "/admin";

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!username.trim()) nextErrors.username = "Please enter your username.";
    if (!password) nextErrors.password = "Please enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFormError("");
    setSubmitting(true);
    try {
      await login({ username, password });
      signIn();
      navigate(from, { replace: true });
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
            Sign in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Manage the gallery, testimonials, café and rooms.
          </p>

          {!isApiConfigured() ? (
            <div className="mt-6">
              <Alert tone="info">
                No backend configured. Set <code className="font-mono">VITE_API_BASE_URL</code> in{" "}
                <code className="font-mono">.env</code> and restart the dev server to enable
                sign-in.
              </Alert>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {formError ? <Alert tone="error">{formError}</Alert> : null}

            <Field id="username" label="Username" required error={errors.username}>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Your username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "username-error" : undefined}
                className={errors.username ? inputErrorClasses : inputClasses}
              />
            </Field>

            <Field id="password" label="Password" required error={errors.password}>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={errors.password ? inputErrorClasses : inputClasses}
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
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            <Link
              to="/admin/register"
              className="font-semibold text-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              Create an account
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
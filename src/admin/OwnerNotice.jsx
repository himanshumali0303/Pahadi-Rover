import { Link } from "react-router-dom";
import { Loader2, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/Logo";
import { errorMessage } from "@/api/client";

/** Full-page loading used while the /me check resolves. */
export function OwnerLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="flex items-center gap-3 text-muted" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-pahadi" aria-hidden="true" />
        <span className="text-sm font-medium">Checking your access…</span>
      </div>
    </div>
  );
}

/** A signed-in account that is not the property owner. */
export function NotOwnerNotice({ onSignOut }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-snow p-8 text-center shadow-sm sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-6 flex justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-text">
          This area is for the owner
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your account is signed in, but it doesn't have owner permissions, so the admin area
          isn't available. If you think this is a mistake, contact the site owner.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-snow transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Sign out
          </button>
          <Link
            to="/home"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-transparent px-5 py-3 text-sm font-semibold text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}

/** The /me check failed (e.g. the backend was unreachable). */
export function OwnerError({ error, onRetry, onSignOut }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-snow p-8 shadow-sm sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-text">
          Couldn't verify your access
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {errorMessage(error) || "We couldn't check your account. Please try again."}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-3 text-sm font-semibold text-snow transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-transparent px-5 py-3 text-sm font-semibold text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

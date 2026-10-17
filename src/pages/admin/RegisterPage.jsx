import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Alert } from "@/components/admin/Alert";

/**
 * Public registration is disabled on the backend — POST /api/auth/register/
 * always responds 403 "Public registration is disabled.". Rather than advertise
 * a form that can never succeed, this route explains how accounts are created.
 */
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-line bg-snow p-8 shadow-sm sm:p-10">
          <Logo />

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-muted">Admin</p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-text">
            Registration is disabled
          </h1>

          <div className="mt-6">
            <Alert tone="info">
              <span className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  This site doesn't offer public sign-up. Accounts are created by the owner from
                  the backend, so ask them to set one up for you.
                </span>
              </span>
            </Alert>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            <Link
              to="/admin/login"
              className="font-semibold text-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              Go to sign in
            </Link>
            {" · "}
            <Link
              to="/home"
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

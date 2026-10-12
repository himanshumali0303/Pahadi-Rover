import { Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/StateViews";
import { PATHS } from "./routes.js";

export default function CafeAdminNotFound() {
    return (
        <>
            <PageHeader eyebrow="Cafe admin" title="Page not found" />
            <div className="mt-8">
                <EmptyState
                    title="This screen doesn't exist"
                    message="The page you were looking for is not part of the cafe panel."
                    action={
                        <Link
                            to={PATHS.dashboard}
                            className="inline-flex items-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep"
                        >
                            Back to dashboard
                        </Link>
                    }
                />
            </div>
        </>
    );
}

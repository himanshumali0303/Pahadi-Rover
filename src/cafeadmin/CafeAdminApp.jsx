import { Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./contexts/ToastProvider.jsx";
import { CafeProvider } from "./contexts/CafeProvider.jsx";
import { CafeAdminLayout } from "./components/CafeAdminLayout.jsx";
import { PATHS } from "./routes.js";
import DashboardPage from "./features/dashboard/DashboardPage.jsx";
import CafesPage from "./features/cafes/CafesPage.jsx";
import CafeDetailPage from "./features/cafes/CafeDetailPage.jsx";
import CategoriesPage from "./features/categories/CategoriesPage.jsx";
import MenuItemsPage from "./features/menu-items/MenuItemsPage.jsx";
import TestimonialsPage from "./features/testimonials/TestimonialsPage.jsx";
import CafeAdminNotFound from "./CafeAdminNotFound.jsx";

/**
 * Cafe Management panel — the default application, mounted at the app root.
 * Self-contained: its own providers, layout and data layer, so it stays
 * independent of the public marketing site and the /admin auth area.
 */
export default function CafeAdminApp() {
    return (
        <ToastProvider>
            <CafeProvider>
                <main id="main">
                    <Routes>
                        <Route path="/" element={<CafeAdminLayout />}>
                            <Route index element={<Navigate to={PATHS.dashboard} replace />} />
                            <Route path="dashboard" element={<DashboardPage />} />
                            <Route path="cafes" element={<CafesPage />} />
                            <Route path="cafes/:cafeId" element={<CafeDetailPage />} />
                            <Route path="categories" element={<CategoriesPage />} />
                            <Route path="menu-items" element={<MenuItemsPage />} />
                            <Route path="testimonials" element={<TestimonialsPage />} />
                            <Route path="*" element={<CafeAdminNotFound />} />
                        </Route>
                    </Routes>
                </main>
            </CafeProvider>
        </ToastProvider>
    );
}

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import { Toaster } from 'sonner';
import { ThemeProvider } from "./components/theme-provider";
import PanelLayout from "./components/panel/PanelLayout";
import SignInPage from "./pages/auth/SignInPage";
import SignUpPage from "./pages/auth/SignUpPage";
import Pedidos from "./pages/Pedidos";
import MenuPage from "./pages/MenuPage";
import Reportes from "./pages/Reportes";
import Cuenta from "./pages/Cuenta";
import MiQR from "./pages/MiQR";

/** Rutas privadas: sin sesión se vuelve a la portada. No se llama a login() solo, para que cerrar sesión se note. */
function Protected({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useKindeAuth();
    if (isLoading) return null;
    if (!isAuthenticated) return <Navigate to="/" replace />;
    return <>{children}</>;
}

/** La entrada pública es waadafood.com (login y registro salen de ahí). Sin sesión, "/" manda allá; con sesión, al panel. */
const SITIO = import.meta.env.VITE_KIOSKO_URL || "https://waadafood.com";
function Portada() {
    const { isAuthenticated, isLoading } = useKindeAuth();
    useEffect(() => {
        if (!isLoading && !isAuthenticated) window.location.replace(SITIO);
    }, [isLoading, isAuthenticated]);
    if (isLoading || !isAuthenticated) return null;
    return <Navigate to="/pedidos" replace />;
}

export default function App() {
    return (
        <ThemeProvider defaultTheme="light" storageKey="waada-theme">
            <Toaster position="top-center" richColors offset={{ top: "calc(env(safe-area-inset-top) + 64px)" }} />
            <Routes>
                <Route path="/" element={<Portada />} />
                <Route path="/sign-in/*" element={<SignInPage />} />
                <Route path="/sign-up/*" element={<SignUpPage />} />
                <Route element={<Protected><PanelLayout /></Protected>}>
                    <Route path="/pedidos" element={<Pedidos />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/reportes" element={<Reportes />} />
                    <Route path="/cuenta" element={<Cuenta />} />
                    <Route path="/cuenta/qr" element={<MiQR />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </ThemeProvider>
    );
}

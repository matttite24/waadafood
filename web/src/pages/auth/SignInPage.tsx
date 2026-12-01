import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

/** Abre el inicio de sesión de Kinde. Con sesión activa entra directo al panel (antes se quedaba en el círculo de carga). */
export default function SignInPage() {
    const { login, isAuthenticated, isLoading } = useKindeAuth();
    const started = useRef(false);
    const [failed, setFailed] = useState(false);

    const go = () => {
        setFailed(false);
        Promise.resolve(login({ audience: "convex" })).catch(() => setFailed(true));
    };

    useEffect(() => {
        if (isLoading || isAuthenticated || started.current) return;
        started.current = true;
        go();
        // Si el navegador no sale hacia Kinde en 8 s, se ofrece reintentar.
        const t = setTimeout(() => setFailed(true), 8000);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading, isAuthenticated]);

    if (isAuthenticated) return <Navigate to="/pedidos" replace />;

    return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-background px-6">
            <div className="flex flex-col items-center gap-4 text-center">
                {!failed && <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />}
                <p className="text-sm font-medium text-muted-foreground">
                    {failed ? "No pudimos abrir el inicio de sesión." : "Abriendo el inicio de sesión…"}
                </p>
                {failed && <Button onClick={() => { started.current = true; go(); }}>Reintentar</Button>}
                {failed && <a href="https://waadafood.com" className="text-sm font-medium text-primary underline-offset-4 hover:underline">Volver a waadafood.com</a>}
            </div>
        </div>
    );
}

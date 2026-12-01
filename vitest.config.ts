import { defineConfig } from "vitest/config";

// Pruebas de la lógica de Convex (convex-test). Se corren con: pnpm test
export default defineConfig({
    test: { environment: "edge-runtime", include: ["tests/**/*.test.ts"], server: { deps: { inline: ["convex-test"] } } },
});

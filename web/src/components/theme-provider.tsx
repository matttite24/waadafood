import { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
    children: React.ReactNode
    defaultTheme?: Theme
    storageKey?: string
}

type ThemeProviderState = {
    theme: Theme
    setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
    theme: "system",
    setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
    children,
    defaultTheme = "system",
    storageKey = "vite-ui-theme",
    ...props
}: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(
        () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
    )

    // Aplica el tema (y lo sigue si el sistema cambia mientras está en «Sistema»).
    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)")
        const apply = () => {
            const resolved = theme === "system" ? (media.matches ? "dark" : "light") : theme
            const root = window.document.documentElement
            root.classList.remove("light", "dark")
            root.classList.add(resolved)
            root.dataset.theme = resolved
            // Color de la barra del navegador / de estado del iPhone (coincide con el encabezado, que usa «surface»).
            document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolved === "dark" ? "#1c1c1f" : "#ffffff")
        }
        apply()
        if (theme !== "system") return
        media.addEventListener("change", apply)
        return () => media.removeEventListener("change", apply)
    }, [theme])

    const value = {
        theme,
        setTheme: (theme: Theme) => {
            localStorage.setItem(storageKey, theme)
            setTheme(theme)
        },
    }

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    )
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext)

    if (context === undefined)
        throw new Error("useTheme must be used within a ThemeProvider")

    return context
}

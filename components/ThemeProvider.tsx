"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (next: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: "light",
    toggleTheme: () => undefined,
    setTheme: () => undefined,
});

const THEME_CHANGE_EVENT = "qutor-theme-change";
let themeOverride: Theme | null = null;

function readThemeSnapshot(): Theme {
    if (typeof window === "undefined") return "light";
    if (themeOverride) return themeOverride;

    try {
        const saved = window.localStorage.getItem("qutor_theme");
        if (saved === "dark" || saved === "light") return saved;
        if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    } catch {
        return "light";
    }
    return "light";
}

function subscribeToThemeChanges(listener: () => void): () => void {
    const handleStorage = () => {
        themeOverride = null;
        listener();
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener(THEME_CHANGE_EVENT, listener);
    return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(THEME_CHANGE_EVENT, listener);
    };
}

function readServerTheme(): Theme {
    return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useSyncExternalStore(subscribeToThemeChanges, readThemeSnapshot, readServerTheme);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    const setTheme = useCallback((next: Theme) => {
        themeOverride = next;
        try {
            window.localStorage.setItem("qutor_theme", next);
        } catch {
            themeOverride = next;
        }
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }, []);

    const toggleTheme = useCallback(
        () => setTheme(theme === "dark" ? "light" : "dark"),
        [setTheme, theme]
    );

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}

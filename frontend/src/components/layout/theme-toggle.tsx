"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/primitives";

type Theme = "light" | "dark";

const STORAGE_KEY = "taskmanager-theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
}

function getCurrentTheme(): Theme {
  if (typeof document === "undefined") {
    return "light";
  }

  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme);

  function handleToggle() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  return (
    <Button
      type="button"
      aria-label={`Ativar tema ${theme === "dark" ? "claro" : "escuro"}`}
      title={`Tema ${theme === "dark" ? "claro" : "escuro"}`}
      className="h-10 w-10 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-0 text-[color:var(--foreground)] shadow-none hover:bg-[color:var(--surface-alt)]"
      onClick={handleToggle}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

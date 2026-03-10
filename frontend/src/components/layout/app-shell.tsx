"use client";

import type { PropsWithChildren } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuthToken } from "@/lib/auth/token";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/dashboard", label: "Projetos" },
];

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[color:var(--background)]">
      <header className="border-b border-[color:var(--border)] bg-[color:var(--surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Task Manager SaaS</p>
            <h1 className="text-lg font-semibold text-[color:var(--foreground)]">Kanban colaborativo</h1>
          </div>

          <nav className="flex items-center gap-2">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium text-[color:var(--muted)] transition hover:bg-[color:var(--surface-alt)] hover:text-[color:var(--foreground)]",
                  pathname.startsWith(item.href) && "bg-[color:var(--surface-alt)] text-[color:var(--foreground)]"
                )}
              >
                {item.label}
              </Link>
            ))}
            <ThemeToggle />
            <Button
              type="button"
              className="bg-[color:var(--foreground)] text-[color:var(--background)] hover:opacity-90"
              onClick={() => {
                clearAuthToken();
                router.push("/login");
              }}
            >
              Sair
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

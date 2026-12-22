"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LuChefHat, LuPlus } from "react-icons/lu";
import ThemeControl from "./ThemeControl";
import { useSession } from "@/lib/session";

const GROCERIES = "/meal-plan/grocery-list";

export const NAV = [
  {
    title: "Cookbook",
    path: "/",
    current: (p: string) =>
      p === "/" || p.startsWith("/search") || p.startsWith("/recipe"),
  },
  {
    title: "Meal plan",
    path: "/meal-plan",
    current: (p: string) =>
      p.startsWith("/meal-plan") && !p.startsWith(GROCERIES),
  },
  {
    title: "Grocery list",
    path: GROCERIES,
    current: (p: string) => p.startsWith(GROCERIES),
  },
];

function Account() {
  const { user, loading, logout } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !ref.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (loading) return <span className="size-10 flex-none" />;
  if (!user) {
    return (
      <Link href="/login" className="ghostButton">
        Sign in
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative flex-none">
      <button
        type="button"
        aria-label={`Account: ${user.displayName}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="size-10 rounded-full bg-avatar text-[15px] font-semibold text-on-avatar"
      >
        {user.displayName.charAt(0).toUpperCase()}
      </button>
      {open && (
        <div className="card absolute top-12 right-0 z-50 flex w-56 flex-col gap-2 p-4 shadow-lg">
          <p className="truncate font-medium">{user.displayName}</p>
          <Link href="/profile" className="ghostButton" onClick={() => setOpen(false)}>
            Your profile
          </Link>
          <button type="button" className="ghostButton" onClick={logout}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line">
      <div className="pageWrap flex items-center gap-6 py-3 max-sm:gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-heading text-2xl whitespace-nowrap text-foreground max-sm:text-xl"
        >
          <LuChefHat aria-hidden="true" className="size-6 text-primary" />
          Culinary Code
        </Link>
        <nav aria-label="Main" className="ml-auto flex gap-5 max-sm:hidden">
          {NAV.map((item) => {
            const current = item.current(pathname);
            return (
              <Link
                key={item.path}
                href={item.path}
                aria-current={current ? "page" : undefined}
                className={`inline-flex min-h-11 items-center px-1 text-[15px] font-medium hover:text-foreground ${
                  current
                    ? "text-foreground shadow-[inset_0_-2px_0_var(--accent)]"
                    : "text-soft"
                }`}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>
        {pathname === "/" && (
          <Link
            href="/recipe/create"
            className="primaryButton min-h-11 px-[18px] text-[15px] max-sm:hidden"
          >
            <LuPlus aria-hidden="true" className="size-[18px]" /> Add recipe
          </Link>
        )}
        <div className="flex items-center gap-6 max-sm:ml-auto max-sm:gap-3">
          <ThemeControl />
          <Account />
        </div>
      </div>
    </header>
  );
}

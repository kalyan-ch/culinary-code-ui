"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FaBars,
  FaFileImport,
  FaPlus,
  FaSearch,
  FaUtensils,
} from "react-icons/fa";
import { FaX } from "react-icons/fa6";
import { MdLocalGroceryStore } from "react-icons/md";
import { TbChefHat } from "react-icons/tb";

const menuItems = [
  { icon: <FaPlus aria-hidden="true" />, title: "Create", path: "/recipe/create" },
  { icon: <FaFileImport aria-hidden="true" />, title: "Import", path: "/recipe/import" },
  { icon: <FaUtensils aria-hidden="true" />, title: "Meal Plan", path: "/meal-plan" },
  { icon: <FaSearch aria-hidden="true" />, title: "Search", path: "/search" },
  {
    icon: <MdLocalGroceryStore aria-hidden="true" />,
    title: "Grocery List",
    path: "/meal-plan/grocery-list",
  },
];

export default function Header() {
  const [showMenu, setShowMenu] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu on route change
  useEffect(() => {
    setShowMenu(false);
  }, [pathname]);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/95 backdrop-blur">
      <div className="container relative mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="menuLink font-heading text-xl text-primary">
          <TbChefHat className="mt-0.5 shrink-0" aria-hidden="true" />
          Culinary Code
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className={`menuLink rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted ${
                    isActive(item.path)
                      ? "text-primary"
                      : "text-surface-foreground"
                  }`}
                >
                  <span className="mt-0.5">{item.icon}</span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="ghostButton px-3 py-2 md:hidden"
          aria-expanded={showMenu}
          aria-controls="mobile-menu"
          aria-label={showMenu ? "Close menu" : "Open menu"}
          onClick={() => setShowMenu((v) => !v)}
        >
          {showMenu ? <FaX aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>
      </div>

      {showMenu && (
        <nav
          id="mobile-menu"
          aria-label="Primary"
          className="border-t border-border md:hidden"
        >
          <ul className="flex flex-col px-4 py-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className={`menuLink rounded-lg px-2 py-3 text-base font-medium transition-colors hover:bg-muted ${
                    isActive(item.path)
                      ? "text-primary"
                      : "text-surface-foreground"
                  }`}
                >
                  <span className="mt-0.5">{item.icon}</span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

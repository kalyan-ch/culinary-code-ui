"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaBars,
  FaCheese,
  FaFileImport,
  FaPlus,
  FaSearch,
  FaUtensils,
} from "react-icons/fa";
import { FaX } from "react-icons/fa6";
import { MdLocalGroceryStore } from "react-icons/md";
import { TbChefHat } from "react-icons/tb";

export default function Header() {
  const menuItems = [
    {
      icon: <FaPlus />,
      title: "Create",
      path: "/recipe/create",
    },
    {
      icon: <FaFileImport />,
      title: "Import",
      path: "/recipe/import",
    },
    {
      icon: <FaUtensils />,
      title: "Meal Plan",
      path: "/meal-plan",
    },
    {
      icon: <FaSearch />,
      title: "Search",
      path: "/search",
    },
    {
      icon: <MdLocalGroceryStore />,
      title: "Grocery List",
      path: "/meal-plan/grocery-list",
    },
  ];

  const [showMenu, setShowMenu] = useState(false);

  const renderedNormalMenu = menuItems.map((item, i) => {
    return (
      <Link key={i} href={item.path}>
        <div className="flex flex-wrap justify-between">
          <span className="mt-1">{item.icon}</span>&nbsp;{item.title}
        </div>
      </Link>
    );
  });

  const renderedHiddenMenu = menuItems.map((item, i) => {
    return (
      <Link key={i} href={item.path} className="menuLink">
        <span className="mt-1">{item.icon}</span>&nbsp;{item.title}
      </Link>
    );
  });
  return (
    <div className="w-full border-b border-slate-400">
      <div className="container relative flex flex-wrap items-center justify-between mx-auto p-2">
        <Link href="/" className="text-xl menuLink">
          <TbChefHat className="mt-1" />
          Culinary Code
        </Link>
        <nav className="hidden sm:flex justify-between items-center gap-4">
          {renderedNormalMenu}
        </nav>

        <div className="sm:hidden flex flex-col items-end gap-1">
          <button onClick={() => setShowMenu(!showMenu)}>
            {showMenu ? <FaX /> : <FaBars />}
          </button>
        </div>
      </div>
      <nav className="flex flex-col items-end gap-2">
        {showMenu && <>{renderedHiddenMenu}</>}
      </nav>
    </div>
  );
}

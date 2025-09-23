"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaBars,
  FaCheese,
  FaFileImport,
  FaPlus,
  FaSearch,
} from "react-icons/fa";
import { FaPlateWheat, FaX } from "react-icons/fa6";

export default function Header() {
  const [showMenu, setShowMenu] = useState(false);
  return (
    <div className="w-full border-b border-slate-400">
      <div className="container relative flex flex-wrap items-center justify-between mx-auto p-2">
        <Link href="/" className="text-2xl menuLink">
          <FaCheese />
          &nbsp;CC
        </Link>
        <nav className="hidden sm:flex justify-between items-center gap-4">
          <Link href="/recipe/create">
            Create <FaPlus />
          </Link>
          <Link href="/recipe/create">
            Import <FaFileImport />
          </Link>
          <Link href="/recipe/create">
            Meal Plan <FaPlateWheat />
          </Link>
          <Link href="/search">
            Search <FaSearch />
          </Link>
        </nav>

        <div className="sm:hidden flex flex-col items-end gap-1">
          <button onClick={() => setShowMenu(!showMenu)}>
            {showMenu ? <FaX /> : <FaBars />}
          </button>
        </div>
      </div>
      <nav className="flex flex-col items-end gap-2">
        {showMenu && (
          <>
            <Link href="/recipe/create" className="menuLink">
              <FaPlus /> Create
            </Link>
            <Link href="/recipe/create" className="menuLink">
              <FaFileImport /> Import
            </Link>
            <Link href="/recipe/create" className="menuLink">
              <FaPlateWheat /> Meal Plan
            </Link>
            <Link href="/search" className="menuLink">
              <FaSearch />
              Search
            </Link>
          </>
        )}
      </nav>
    </div>
  );
}

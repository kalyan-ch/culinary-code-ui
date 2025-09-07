import Link from "next/link";
import { BiPlus } from "react-icons/bi";
import { FaPlus, FaSearch } from "react-icons/fa";

export default function Header() {
  return (
    <div className="w-full">
      <nav className="container relative flex flex-wrap items-center justify-between mx-auto p-4">
        <Link href="/" className="font-bold text-2xl">
          Culinary Code
        </Link>
        <div className="space-x-4 flex flex-wrap">
          <Link href="/recipe/create" className="flex flex-auto">
            Create <FaPlus /> 
          </Link>
          <Link href="/search" className="flex flex-auto">
            Search <FaSearch /> 
          </Link>
        </div>
      </nav>
    </div>
  );
}

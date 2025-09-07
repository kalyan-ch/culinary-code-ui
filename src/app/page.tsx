import Link from "next/link";

export default function Home() {
  return (
    <div className="">
      <div className="pt-50 ml-10">
        <h1 className="text-6xl">Culinary Code</h1>
        <p className="mt-10">Welcome to your cook book. <br/> Now start cooking</p>
        <div className="mt-5">
          <Link href="/" className="rounded  bg-green-900 p-2">
            Random Recipe
          </Link>
        </div>
      </div>
    </div>
  );
}

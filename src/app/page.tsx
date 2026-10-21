import Image from "next/image";
import Link from "next/link";
import kitchen from "public/kitchen.jpg";
import { FaFileImport, FaPlus, FaSearch, FaUtensils } from "react-icons/fa";
import { MdLocalGroceryStore } from "react-icons/md";
import LinkedAccountNotice from "@/components/LinkedAccountNotice";

const features = [
  {
    icon: <FaPlus aria-hidden="true" className="text-2xl text-primary" />,
    title: "Create recipes",
    description: "Capture ingredients, steps and notes for every dish you love.",
    href: "/recipe/create",
  },
  {
    icon: <FaSearch aria-hidden="true" className="text-2xl text-primary" />,
    title: "Find anything fast",
    description: "Search and filter your whole cookbook by cuisine or tag.",
    href: "/search",
  },
  {
    icon: <FaUtensils aria-hidden="true" className="text-2xl text-primary" />,
    title: "Plan your meals",
    description: "Line up the week's meals without the last-minute scramble.",
    href: "/meal-plan",
  },
  {
    icon: (
      <MdLocalGroceryStore aria-hidden="true" className="text-2xl text-primary" />
    ),
    title: "Shop with a plan",
    description: "Generate a grocery list straight from your meal plan.",
    href: "/meal-plan/grocery-list",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ linked?: string }>;
}) {
  const { linked } = await searchParams;

  return (
    <div>
      {linked === "google" && <LinkedAccountNotice />}

      <section className="relative overflow-hidden rounded-b-3xl">
        <div className="absolute inset-0 -z-10">
          <Image
            src={kitchen}
            alt=""
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#14161a]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14161a]/95 via-[#14161a]/70 to-[#14161a]/30" />
        </div>
        <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col justify-center gap-6 px-6 py-24 text-[#edf2ee] sm:min-h-[70vh]">
          <h1 className="font-heading text-5xl leading-tight sm:text-6xl">
            Culinary Code
          </h1>
          <p className="max-w-xl text-lg text-[#c8d6cc]">
            Welcome to your cook book. Organize recipes, plan meals and shop
            smarter — now start cooking.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/search" className="primaryButton">
              <FaSearch aria-hidden="true" />
              Browse Recipes
            </Link>
            <Link
              href="/recipe/create"
              className="secondaryButton"
            >
              <FaPlus aria-hidden="true" />
              Create a Recipe
            </Link>
            <Link href="/recipe/import" className="secondaryButton">
              <FaFileImport aria-hidden="true" />
              Import from a website
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6" aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">
          What you can do with Culinary Code
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="card flex flex-col gap-3 p-6 transition-transform hover:-translate-y-0.5 hover:shadow-md"
            >
              {feature.icon}
              <h3 className="font-heading text-xl">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

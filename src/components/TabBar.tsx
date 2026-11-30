import Link from "next/link";
import { LuBookOpen, LuCalendar, LuPlus, LuShoppingCart } from "react-icons/lu";

const tab =
  "flex min-h-14 flex-1 flex-col items-center justify-center gap-[3px] text-[11px] font-medium";

/** Home's bottom navigation on phones (spec §2). The header carries the nav on wider screens. */
export default function TabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface px-2 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] sm:hidden"
    >
      <Link href="/" aria-current="page" className={`${tab} text-link`}>
        <LuBookOpen aria-hidden="true" className="size-[22px]" /> Cookbook
      </Link>
      <Link href="/recipe/create" aria-label="Add recipe" className={tab}>
        <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <LuPlus aria-hidden="true" className="size-5" strokeWidth={2.4} />
        </span>
      </Link>
      <Link href="/meal-plan" className={`${tab} text-muted-foreground`}>
        <LuCalendar aria-hidden="true" className="size-[22px]" /> Plan
      </Link>
      <Link
        href="/meal-plan/grocery-list"
        className={`${tab} text-muted-foreground`}
      >
        <LuShoppingCart aria-hidden="true" className="size-[22px]" /> Groceries
      </Link>
    </nav>
  );
}

import { TbChefHat } from "react-icons/tb";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="container mx-auto flex flex-col items-center gap-2 px-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="menuLink text-lg font-heading">
          <TbChefHat className="text-primary" aria-hidden="true" />
          Culinary Code
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Culinary Code. Your personal cook
          book.
        </p>
      </div>
    </footer>
  );
}

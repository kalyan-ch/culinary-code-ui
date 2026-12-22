"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import { deleteRecipe } from "@/lib/api/recipes";

export default function DeleteRecipeButton({ recipeId }: { recipeId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Delete this recipe? This can't be undone.")) {
      return;
    }
    setDeleting(true);
    try {
      await deleteRecipe(recipeId);
      router.push("/search");
    } catch {
      setDeleting(false);
      window.alert("Couldn't delete this recipe. Please try again.");
    }
  };

  return (
    <button
      type="button"
      className="flex size-12 items-center justify-center rounded-[10px] border border-border text-muted-foreground transition-colors hover:bg-band hover:text-destructive disabled:opacity-50"
      onClick={handleDelete}
      disabled={deleting}
      aria-label="Delete recipe"
      title="Delete recipe"
    >
      <FaTrash aria-hidden="true" />
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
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
      className="dangerButton px-4 py-2.5"
      onClick={handleDelete}
      disabled={deleting}
    >
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}

"use client";

import { useState } from "react";
import { FaX } from "react-icons/fa6";

export default function LinkedAccountNotice() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      className="card mx-4 mt-4 flex items-start gap-3 border-secondary/40 bg-secondary/10 p-4 text-sm"
      role="status"
    >
      <p className="flex-1">
        We&apos;ve connected your Google account to your existing Culinary Code
        account.
      </p>
      <button
        type="button"
        className="ghostButton px-2 py-1"
        aria-label="Dismiss"
        onClick={() => setDismissed(true)}
      >
        <FaX aria-hidden="true" />
      </button>
    </div>
  );
}

"use client";

import { useFormStatus } from "react-dom";

// Shows feedback the moment a search is submitted, before the results page loads.
export function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button className="primary" type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? "Searching…" : "Search"}
    </button>
  );
}

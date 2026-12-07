"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cinecircle-privacy-seen";

export function PrivacyBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = window.localStorage.getItem(STORAGE_KEY);
    if (!seen) setVisible(true);
  }, []);

  function dismiss() {
    window.localStorage.setItem(STORAGE_KEY, "true");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div role="status" style={{ padding: "0.75rem 1rem", background: "#eef", display: "flex", gap: "1rem", alignItems: "center" }}>
      <p style={{ margin: 0 }}>
        We use your account data to personalize CineCircle. Read our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <button type="button" onClick={dismiss}>Got it</button>
    </div>
  );
}

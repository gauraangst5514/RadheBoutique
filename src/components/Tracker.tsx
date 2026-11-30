"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** Records each page a shopper opens (admin pages are skipped inside track). */
export function Tracker() {
  const path = usePathname();
  useEffect(() => track("page_view"), [path]);
  return null;
}

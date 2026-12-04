"use client";
import { usePathname } from "next/navigation";
import { newYork } from "@/data/newYork";

/** On the NY page every estimate action goes to the NY form; everywhere else it stays /estimate. */
export function useEstimateHref(): string {
  const pathname = usePathname();
  return pathname === newYork.path ? "#ny-estimate" : "/estimate";
}

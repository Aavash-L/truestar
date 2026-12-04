"use client";
import Link from "next/link";
import { useEstimateHref } from "@/lib/useEstimateHref";

/** Drop-in replacement for <Link href="/estimate"> in server components (e.g. the footer). */
export function EstimateLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const href = useEstimateHref();
  return <Link href={href} className={className}>{children}</Link>;
}

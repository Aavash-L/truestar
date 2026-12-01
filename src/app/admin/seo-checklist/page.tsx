import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SeoChecklistClient } from "./SeoChecklistClient";
import { seoChecklist } from "@/data/seo-checklist";
import { hasValidAccess, SEO_COOKIE } from "@/lib/adminAccess";

export const metadata: Metadata = {
  title: "SEO Checklist | Admin",
  robots: { index: false, follow: false },
};

export default async function SeoChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const params = await searchParams;
  // Old ?key= links go through the access route, which sets a signed httpOnly cookie.
  if (params.key) redirect(`/api/admin/seo-access?key=${encodeURIComponent(params.key)}`);

  const cookieStore = await cookies();
  if (!(await hasValidAccess(cookieStore.get(SEO_COOKIE)?.value))) {
    redirect("/");
  }

  return <SeoChecklistClient checklist={seoChecklist} />;
}

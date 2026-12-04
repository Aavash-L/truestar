import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { GalleryClient } from "./GalleryClient";

export const metadata: Metadata = pageMetadata({
  title: "Project Gallery: Demolition, Asbestos & Mold Work",
  description:
    "Photos from True Star Contracting jobs across North Jersey: asbestos abatement in sealed containment, interior and structural demolition, and mold remediation.",
  path: "/gallery",
});

export default function GalleryPage() {
  return <GalleryClient />;
}

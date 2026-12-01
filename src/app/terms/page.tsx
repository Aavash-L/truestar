import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { siteConfig } from "@/data/siteConfig";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using the True Star Contracting website.",
  alternates: { canonical: `${siteConfig.url}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="December 1, 2026">
      <div>
        <h2>Using this website</h2>
        <p>This website describes {siteConfig.name}&apos;s services and lets you request estimates. Please use it only for those purposes and don&apos;t misuse the forms or try to access areas meant for staff.</p>
      </div>
      <div>
        <h2>Estimates</h2>
        <p>Submitting a form is a request for an estimate, not a contract. Pricing, scope and scheduling are confirmed in a written estimate after we assess the property.</p>
      </div>
      <div>
        <h2>Information on this site</h2>
        <p>We work to keep this website accurate, but service details, coverage areas and timelines can change. Contact us to confirm anything important to your project.</p>
      </div>
      <div>
        <h2>Licensing</h2>
        <p>NJ License {siteConfig.licenses.njLicense} · NY License {siteConfig.licenses.nyLicense} · NJ DEP {siteConfig.licenses.njDep}</p>
      </div>
      <div>
        <h2>Privacy</h2>
        <p>How we handle your information is explained in our <a href="/privacy">Privacy Policy</a>.</p>
      </div>
      <div>
        <h2>Contact</h2>
        <p>{siteConfig.name}, {siteConfig.address.full} · <a href={siteConfig.phone.href}>{siteConfig.phone.display}</a></p>
      </div>
    </LegalPage>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/LegalPage";
import { siteConfig } from "@/data/siteConfig";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How True Star Contracting collects, uses and protects the information you share through our website.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 1, 2026">
      <div>
        <h2>What we collect</h2>
        <p>When you request an estimate, send a quote request or use the chat box, we collect the details you enter: your name, phone number, email address, property address or town, the service you need, and any message you add.</p>
      </div>
      <div>
        <h2>How we use it</h2>
        <ul>
          <li>To contact you about your project and prepare an estimate.</li>
          <li>To schedule site visits and follow up on work.</li>
        </ul>
        <p className="mt-3">We don&apos;t sell your information or share it with marketers.</p>
      </div>
      <div>
        <h2>Service providers</h2>
        <p>We use a small number of providers to run this website: our host, an email service that delivers form submissions to our inbox, Google reCAPTCHA to block spam, and an address lookup service that suggests addresses as you type. They process information only to provide those services.</p>
      </div>
      <div>
        <h2>Cookies and analytics</h2>
        <p>With your permission, we use Google Analytics to understand which pages are useful. Analytics cookies stay off unless you choose &quot;Accept&quot; in the cookie bar. Google reCAPTCHA may set its own cookies to tell people from bots.</p>
      </div>
      <div>
        <h2>Your choices</h2>
        <p>You can ask us to see, correct or delete the information we hold about you. Call <a href={siteConfig.phone.href}>{siteConfig.phone.display}</a> or write to us at {siteConfig.address.full}.</p>
      </div>
      <div>
        <h2>Security</h2>
        <p>Information you send is encrypted in transit (HTTPS), and form submissions go only to our business inbox.</p>
      </div>
      <div>
        <h2>Changes</h2>
        <p>If this policy changes, we&apos;ll update this page and the date above.</p>
      </div>
    </LegalPage>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy and advertising disclosure for ${SITE.url}.`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--cobalt)]">
        Legal &amp; Disclosure
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)]">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-[var(--ink-muted)]">Last updated: December 25, 2026</p>

      <div className="prose-editorial mt-8">
        <p>
          This Privacy Policy explains how <strong>{SITE.name}</strong> (<strong>{SITE.url}</strong>) handles
          information when you visit the website, read articles, or submit the contact form.
        </p>

        <h2>Information You Submit</h2>
        <p>
          When you send a message through the contact form, the details you enter (name, phone number, email
          address, and message) are used strictly to respond to your inquiry and are never sold to third parties.
        </p>

        <h2>Cookies &amp; Local Preferences</h2>
        <p>
          This website stores minimal browser preferences (such as light/dark theme selection) using local
          storage so the site remembers your reading preference on return visits.
        </p>

        <h2>Advertising &amp; Third-Party Services</h2>
        <p>
          To support free educational and civic content, this website reserves dedicated advertisement slots and
          may display ads served by third-party networks such as <strong>Google AdSense</strong> once approved.
          Third-party vendors, including Google, may use cookies to serve ads based on a visitor&apos;s prior
          visits to this website or other websites. You may opt out of personalized advertising through{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
            Google Ads Settings
          </a>
          .
        </p>

        <h2>External Links</h2>
        <p>
          Articles and project pages may link to external websites (such as news reports, GitHub repositories,
          and social profiles). We are not responsible for the privacy practices of external sites.
        </p>

        <h2>Contact</h2>
        <p>
          If you have any questions regarding this policy, please email{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or visit the{" "}
          <Link href="/#contact">contact section</Link>.
        </p>
      </div>
    </div>
  );
}

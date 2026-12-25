import type { Metadata } from "next";
import { LegalPage, type LegalSectionItem } from "@/components/public/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Bin Smart collects, uses, shares and protects account, pickup, payment and browser information.",
};

const SECTIONS: readonly LegalSectionItem[] = [
  {
    id: "information-we-collect",
    heading: "Information we collect",
    content: (
      <>
        <p>
          We collect the details you give us and the records needed to run a
          pickup:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>
            <strong className="font-medium text-foreground">Account details</strong>{" "}
            — your name, email address, phone number, account role, and an
            optional profile image.
          </li>
          <li>
            <strong className="font-medium text-foreground">Pickup details</strong>{" "}
            — the waste categories and accepted materials you select, your
            pickup area and address, preferred timing, status history, verified
            weights and fees.
          </li>
          <li>
            <strong className="font-medium text-foreground">Payment and notification records</strong>{" "}
            — payment status, transaction references and the notifications sent
            to your account. Payment credentials are handled by the payment
            provider rather than stored in your Bin Smart profile.
          </li>
          <li>
            <strong className="font-medium text-foreground">Technical basics</strong>{" "}
            — the session cookie that keeps you signed in and security or error
            logs needed to keep the platform reliable.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    heading: "How we use information",
    content: (
      <>
        <p>We use your information to:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>create and secure your account, including role-based access;</li>
          <li>
            review, approve, assign, collect and track your waste pickup
            requests;
          </li>
          <li>
            calculate fees from verified weights, reconcile payments and send
            transaction or request notifications;
          </li>
          <li>
            respond to support questions, prevent misuse and improve the
            reliability of the platform.
          </li>
        </ul>
        <p>
          We do not sell your personal information, and public pages can be
          browsed without creating an account.
        </p>
      </>
    ),
  },
  {
    id: "who-can-see-it",
    heading: "Who can see your information",
    content: (
      <>
        <p>
          Access is limited to the people and services who need it for their
          role:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>
            <strong className="font-medium text-foreground">Customers</strong>{" "}
            can see their own profile, requests, payments and notifications.
          </li>
          <li>
            <strong className="font-medium text-foreground">Operators</strong>{" "}
            see the pickup and contact details needed for requests assigned to
            them.
          </li>
          <li>
            <strong className="font-medium text-foreground">Administrators</strong>{" "}
            manage accounts, categories, areas, requests and platform records.
          </li>
          <li>
            Trusted service providers — such as hosting, database,
            authentication, notification, image and payment services — process
            information on our behalf. We may also disclose information where
            required by law.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies-and-browser-storage",
    heading: "Cookies and browser storage",
    content: (
      <>
        <p>
          Bin Smart uses an essential session cookie to keep you signed in and
          protect authenticated requests. Your light or dark theme choice is
          stored locally in your browser so the page loads without a flash. We
          do not use advertising trackers. Signing out clears the server
          session; you can also clear local browser storage from your browser
          settings.
        </p>
      </>
    ),
  },
  {
    id: "how-long-we-keep-it",
    heading: "How long we keep information",
    content: (
      <>
        <p>
          We keep account information while your account remains active and
          pickup records for as long as needed to operate the service, resolve
          disputes and meet accounting or legal obligations. When information
          is no longer needed for those purposes, we remove it or de-identify
          it. Some records may be retained where the law requires it.
        </p>
      </>
    ),
  },
  {
    id: "security",
    heading: "How we protect it",
    content: (
      <>
        <p>
          Role and ownership checks are enforced on the server, passwords are
          handled by our authentication system and are never shown back in your
          profile, and access to operational records is limited by role. No
          internet service can promise perfect security; if you believe your
          account or information has been compromised, contact us promptly so
          we can help you secure it.
        </p>
      </>
    ),
  },
  {
    id: "your-choices",
    heading: "Your choices and requests",
    content: (
      <>
        <p>
          You can update your name, phone number and optional profile image from
          your profile page. To ask for access to, correction of or deletion of
          other personal information, contact us using the details on this
          page. We may need to verify your identity before acting on a request,
          and some records may be kept where we have a legal or operational
          reason to retain them. Operator and admin account changes are managed
          through an administrator.
        </p>
      </>
    ),
  },
  {
    id: "changes-and-contact",
    heading: "Changes and contact",
    content: (
      <>
        <p>
          We may update this policy as Bin Smart evolves. The revised version
          will be posted here with a new &ldquo;Last updated&rdquo; date, and
          we will highlight material changes in the platform where appropriate.
          Questions about privacy can be sent to the contact channels shown on
          this page.
        </p>
        <p className="text-xs text-muted-foreground/80">
          Contact details shown on this site are placeholder channels for the
          current build until official operations accounts are published.
        </p>
      </>
    ),
  },
] as const;

export default function PrivacyPage() {
  return (
    <LegalPage
      slot="privacy-page"
      page="privacy"
      eyebrow="Privacy Policy · Plain-language overview"
      title={
        <>
          Your waste is physical.{" "}
          <span className="marker-highlight">Your data deserves care too.</span>
        </>
      }
      description="How Bin Smart collects, uses and protects the information you share when you browse public pages, create an account or request a pickup."
      updated="25 December 2026"
      updatedDateTime="2026-12-25"
      intro={
        <p>
          Bin Smart only asks for information needed to run your account and
          pickups. We don&apos;t sell personal data, and you can browse every
          public page without signing in.
        </p>
      }
      sections={SECTIONS}
    />
  );
}

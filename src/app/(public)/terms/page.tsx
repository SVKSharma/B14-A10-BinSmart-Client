import type { Metadata } from "next";
import { LegalPage, type LegalSectionItem } from "@/components/public/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms for using Bin Smart public pages, requesting waste pickups, accepted materials, verified-weight pricing and payments.",
};

const SECTIONS: readonly LegalSectionItem[] = [
  {
    id: "using-bin-smart",
    heading: "Using Bin Smart",
    content: (
      <>
        <p>
          Bin Smart is a smart waste collection and recycling platform that
          connects customers, collection operators and administrators. By
          browsing the public website or using an account, you agree to these
          terms. Use the platform only for lawful waste collection in
          neighbourhoods and material categories that are active at the time.
        </p>
        <p>
          Public pages are available without an account. Requesting a pickup,
          tracking a request or using role workspaces requires signing in.
        </p>
      </>
    ),
  },
  {
    id: "accounts-and-roles",
    heading: "Accounts and roles",
    content: (
      <>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>
            Provide accurate, current account information and keep your phone
            number up to date so an operator can reach you about a pickup.
          </li>
          <li>
            Keep your sign-in credentials confidential. Activity performed
            through your account is your responsibility; tell us promptly if you
            believe it has been accessed without permission.
          </li>
          <li>
            Public sign-up creates a Customer account only. Operator and Admin
            accounts are created and managed through authorised platform
            administrators. Do not attempt to change your own role or access
            another role&apos;s workspace.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "pickup-requests",
    heading: "Pickup requests",
    content: (
      <>
        <p>
          Submitting a request does not by itself guarantee a pickup. Requests
          are reviewed by an administrator and may be approved, rescheduled or
          declined based on active service areas, capacity and the details you
          provide. A pickup is confirmed only when the platform shows the
          appropriate approved or scheduled status.
        </p>
        <p>
          Make sure the selected materials, pickup location and preferred time
          are accurate and that someone can provide safe access during the
          agreed window. If details change, update the request or contact the
          team before collection.
        </p>
      </>
    ),
  },
  {
    id: "accepted-materials-and-safety",
    heading: "Accepted materials and safety",
    content: (
      <>
        <p>
          Only place materials from active waste categories that match the
          accepted examples shown in the catalog. Keep hazardous, medical,
          explosive, toxic, corrosive, radioactive or unknown mixed waste out of
          every pickup, along with anything prohibited by law. Drain liquids and
          securely contain items that could injure a collector.
        </p>
        <p>
          An operator may refuse or stop handling material that is unsafe,
          misrepresented or not accepted for the selected category. Repeated
          unsafe or inaccurate requests may lead to account restrictions.
        </p>
      </>
    ),
  },
  {
    id: "prices-weight-and-payment",
    heading: "Prices, weight and payment",
    content: (
      <>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>
            Collection rates are shown per kilogram for each active category in
            the catalog. The fee is calculated from the verified weight recorded
            at handover, not from an estimate.
          </li>
          <li>
            Pay only through the payment flow provided in your dashboard. The
            platform records a payment as completed only after it is verified
            on the server or by the payment provider.
          </li>
          <li>
            Do not submit false payment information or try to manipulate rates,
            weights or payment status. If you spot an error, report it rather
            than relying on it.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "collection-and-material-ownership",
    heading: "Collection and material ownership",
    content: (
      <>
        <p>
          Once material is accepted and collected at handover, it passes to Bin
          Smart and its recovery partners for sorting, recycling or other
          lawful processing. Operators record how each category was processed
          so the request can be closed with an outcome. Recycling does not
          guarantee a specific end product from any single batch, but the
          recorded outcome reflects what happened to your material.
        </p>
        <p>
          Unless a specific request says otherwise, no collection fee is due
          for material that is not collected.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    content: (
      <>
        <p>You agree not to:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
          <li>
            submit false, duplicate or premature pickup requests, or request
            collection of material you are not entitled to dispose of;
          </li>
          <li>
            harass, threaten or obstruct operators, administrators or other
            users;
          </li>
          <li>
            probe, bypass or interfere with account roles, security controls,
            the API or other users&apos; requests;
          </li>
          <li>
            scrape, overload or disrupt the platform, or upload unlawful or
            harmful content or images.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "availability-and-changes",
    heading: "Availability, suspension and changes",
    content: (
      <>
        <p>
          Active areas, material categories, rates and features may change as
          operations evolve. We aim to keep the service available but may pause
          or maintain it, and we may suspend or close accounts that breach
          these terms, create safety risks or remain unpaid for a valid
          collection fee.
        </p>
        <p>
          Public content is provided for general information. To the extent
          permitted by law, Bin Smart is not responsible for indirect losses
          from reliance on general public content; nothing here limits
          liability that cannot lawfully be limited. These terms are governed
          by the laws of Bangladesh.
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
          We may update these terms from time to time. The current version is
          always posted on this page with its &ldquo;Last updated&rdquo; date,
          and continuing to use the platform after an update means you accept
          the revised terms. Questions about pickups, payments or these terms
          can be sent through the contact channels shown on this page.
        </p>
        <p className="text-xs text-muted-foreground/80">
          Contact details shown on this site are placeholder channels for the
          current build until official operations accounts are published.
        </p>
      </>
    ),
  },
] as const;

export default function TermsPage() {
  return (
    <LegalPage
      slot="terms-page"
      page="terms"
      eyebrow="Terms & Conditions · Using Bin Smart"
      title={
        <>
          Clear terms for{" "}
          <span className="marker-highlight">clean handovers.</span>
        </>
      }
      description="The rules for using Bin Smart's public pages and accounts, requesting pickups, preparing accepted materials and paying for collected material."
      updated="25 December 2026"
      updatedDateTime="2026-12-25"
      intro={
        <p>
          Bin Smart works best when both sides know the rules: what can be
          collected, how prices are calculated and what happens after handover.
          These terms set that out plainly.
        </p>
      }
      sections={SECTIONS}
    />
  );
}

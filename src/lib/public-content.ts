/**
 * Editorial content for the public landing page.
 *
 * Partner marks and reviews are clearly labelled showcase content for this
 * assignment/portfolio demo. Live catalog counts, service areas and impact
 * numbers always come from the API — never from this file.
 */

/** Confirmed launch narrative year for the demo showcase. */
export const PUBLIC_FOUNDING_YEAR = 2021;

/** Caption shown beside showcase partner/review content. */
export const SHOWCASE_DISCLOSURE = "Showcase content for this demo project.";

export interface ShowcasePartner {
  id: string;
  name: string;
  role: string;
  monogram: string;
  accent: "lime" | "sky" | "clay" | "forest";
}

export const PUBLIC_TRUSTED_BY: readonly ShowcasePartner[] = [
  {
    id: "greenloop",
    name: "GreenLoop Materials",
    role: "Recycling partner",
    monogram: "GL",
    accent: "lime",
  },
  {
    id: "river-city",
    name: "River City Recyclers",
    role: "Processing partner",
    monogram: "RC",
    accent: "sky",
  },
  {
    id: "uttara-forum",
    name: "Uttara Residents' Forum",
    role: "Community partner",
    monogram: "UF",
    accent: "clay",
  },
  {
    id: "padma-packaging",
    name: "Padma Packaging",
    role: "Material buyer",
    monogram: "PP",
    accent: "forest",
  },
  {
    id: "dhaka-clean-crew",
    name: "Dhaka Clean Crew",
    role: "Collection partner",
    monogram: "DC",
    accent: "lime",
  },
  {
    id: "delta-circular",
    name: "Delta Circular Hub",
    role: "Innovation partner",
    monogram: "DH",
    accent: "sky",
  },
] as const;

export const TRUST_PROMISES = [
  "Live per-kg rates",
  "Weighed handovers",
  "Tracked to recycling",
  "Doorstep pickup",
] as const;

export interface ShowcaseReview {
  id: string;
  quote: string;
  name: string;
  area: string;
  role: string;
  material: string;
  rating: number;
}

export const PUBLIC_REVIEWS: readonly ShowcaseReview[] = [
  {
    id: "nusrat",
    quote:
      "I used to keep old bottles in a corner for weeks. Now the pickup comes to my door, the weight is shown to me and I know exactly where the material goes.",
    name: "Nusrat Jahan",
    area: "Dhanmondi, Dhaka",
    role: "Customer",
    material: "Plastic & paper",
    rating: 5,
  },
  {
    id: "tanvir",
    quote:
      "The part I like most is the handover record. Weighed at the door, priced from the live rate, paid through the dashboard — nothing is a guess.",
    name: "Tanvir Ahmed",
    area: "Mirpur, Dhaka",
    role: "Customer",
    material: "Metal & e-waste",
    rating: 5,
  },
  {
    id: "farhana",
    quote:
      "Sorting felt confusing until the field guide showed me what belongs where. The crew actually arrived in the time window they gave us.",
    name: "Farhana Rahman",
    area: "Uttara, Dhaka",
    role: "Customer",
    material: "Glass & plastic",
    rating: 5,
  },
  {
    id: "sabbir",
    quote:
      "I schedule pickups for our building every week. One request, clear status, and the recycling outcome is visible after the handover.",
    name: "Sabbir Hossain",
    area: "Bashundhara, Dhaka",
    role: "Building coordinator",
    material: "Mixed recyclables",
    rating: 5,
  },
  {
    id: "mehnaz",
    quote:
      "The kitchen scraps used to go straight into the bin. Now they leave at the same time as the paper and I get a receipt of the weight.",
    name: "Mehnaz Karim",
    area: "Mohammadpur, Dhaka",
    role: "Customer",
    material: "Organic waste",
    rating: 5,
  },
  {
    id: "arif",
    quote:
      "As a collector, the route is clear before I start. I know the address, the materials and what to weigh — the app keeps the handover honest.",
    name: "Arif Mahmud",
    area: "Banani, Dhaka",
    role: "Collection operator",
    material: "Field crew",
    rating: 5,
  },
  {
    id: "sharmin",
    quote:
      "Seeing the collected kilograms turn into material for something new makes sorting feel worth it. My children ask which bin each item goes in now.",
    name: "Sharmin Sultana",
    area: "Gulshan, Dhaka",
    role: "Customer",
    material: "Paper & cardboard",
    rating: 5,
  },
  {
    id: "rasel",
    quote:
      "The rates are live, so I know what my bag is worth before the truck arrives. Payment comes through the dashboard and the amount matches.",
    name: "Rasel Uddin",
    area: "Jatrabari, Dhaka",
    role: "Customer",
    material: "Paper & metal",
    rating: 5,
  },
] as const;

export interface PublicFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const PUBLIC_FAQ_ITEMS: readonly PublicFaqItem[] = [
  {
    id: "accepted",
    question: "What can Bin Smart collect?",
    answer:
      "We collect the materials shown as active in the live catalog — typically plastic, paper and cardboard, glass, metal, organic waste and e-waste. Each active category lists accepted examples, preparation notes and the current rate per kilogram. Inactive materials are hidden from the public catalog.",
  },
  {
    id: "coverage",
    question: "Where do pickups run today, and when will my city go live?",
    answer:
      "Pickups run only in the active service areas listed in the Service Area Finder and on the coverage map. Dhaka neighbourhoods are live today, and the map shows every district with its network status. New areas appear as operations activates them — we never promise a date for a district that isn't live yet.",
  },
  {
    id: "pricing",
    question: "How is the pickup fee calculated?",
    answer:
      "Each active category has a rate per kilogram. After the operator records the verified weight at handover, the server calculates the amount from the actual grams and the saved category rate. The final amount at payment is always the server-calculated figure, never an estimate from the browser.",
  },
  {
    id: "after-request",
    question: "What happens after I submit a pickup request?",
    answer:
      "Your request enters a visible queue: an administrator reviews the route and approves it, an operator is assigned and schedules a pickup window, then the operator collects and records the weight. You follow each step from your customer dashboard and receive notifications when the status changes.",
  },
  {
    id: "payment",
    question: "How do I pay, and when am I charged?",
    answer:
      "You pay from the customer dashboard after the operator has recorded the collected weight. The dashboard shows the verified amount and opens the secure payment step. You can track the payment result and see the completed handover in the same request timeline.",
  },
  {
    id: "operator",
    question: "How do I become a Bin Smart Operator?",
    answer:
      "Public registration is for Customer accounts only. Bin Smart Operators are created by an administrator from the admin operators page, with a temporary password and a forced password change on first sign-in. If you would like to join the collection crew, contact us and our team will follow up.",
  },
  {
    id: "partners",
    question: "Can my organisation partner with Bin Smart?",
    answer:
      "Yes. We collaborate with housing societies, neighbourhood groups, recycling partners and material buyers. Send us a note with your organisation, city and the kind of partnership you have in mind, and our team will get back to you.",
  },
] as const;

export const CLOSING_PROMISES = [
  "Tracked from doorstep to recycling",
  "Live per-kg catalog rates",
  "Built for every district of Bangladesh",
] as const;

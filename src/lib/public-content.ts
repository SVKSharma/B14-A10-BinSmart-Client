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
  "Verified weights",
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
      "I used to store old bottles for weeks. Now pickup comes to my door, I see the weight on my dashboard, and I know exactly where the material goes.",
    name: "Nusrat Jahan",
    area: "Dhanmondi, Dhaka",
    role: "Customer",
    material: "Plastic & paper",
    rating: 5,
  },
  {
    id: "tanvir",
    quote:
      "The best part is the record. Weighed at the door, priced at the live rate and paid through the dashboard — nothing is left to guesswork.",
    name: "Tanvir Ahmed",
    area: "Mirpur, Dhaka",
    role: "Customer",
    material: "Metal & e-waste",
    rating: 5,
  },
  {
    id: "farhana",
    quote:
      "Sorting felt confusing until the sorting guide showed me what goes where. The crew also arrived inside the time window they promised.",
    name: "Farhana Rahman",
    area: "Uttara, Dhaka",
    role: "Customer",
    material: "Glass & plastic",
    rating: 5,
  },
  {
    id: "sabbir",
    quote:
      "I book pickups for our building every week. One request, clear status at every step, and the recycling outcome is visible once pickup is done.",
    name: "Sabbir Hossain",
    area: "Bashundhara, Dhaka",
    role: "Building coordinator",
    material: "Mixed recyclables",
    rating: 5,
  },
  {
    id: "mehnaz",
    quote:
      "Kitchen scraps used to go straight into the bin. Now they leave with the paper, and the weight is recorded on my request.",
    name: "Mehnaz Karim",
    area: "Mohammadpur, Dhaka",
    role: "Customer",
    material: "Organic waste",
    rating: 5,
  },
  {
    id: "arif",
    quote:
      "As a collector, I see the address, materials and expected weight before I start. The app keeps every handover accurate.",
    name: "Arif Mahmud",
    area: "Banani, Dhaka",
    role: "Collection operator",
    material: "Field crew",
    rating: 5,
  },
  {
    id: "sharmin",
    quote:
      "Seeing the collected weight turn into new material makes sorting worth the effort. My children now ask which bin each item belongs in.",
    name: "Sharmin Sultana",
    area: "Gulshan, Dhaka",
    role: "Customer",
    material: "Paper & cardboard",
    rating: 5,
  },
  {
    id: "rasel",
    quote:
      "Rates are live, so I know what my bag is worth before the truck arrives. The dashboard shows the final amount and it matches.",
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
      "We collect the materials marked active in the live catalog — plastic, paper and cardboard, glass, metal, organic waste and e-waste when available. Every category lists accepted examples, preparation notes and the current rate per kilogram.",
  },
  {
    id: "coverage",
    question: "Where do pickups run today?",
    answer:
      "Doorstep pickup is available across all 64 districts of Bangladesh. Search the Service Area Finder or coverage map by district, upazila or neighbourhood to find your area and start a request. Only active pickup areas appear as available.",
  },
  {
    id: "pricing",
    question: "How is the pickup amount calculated?",
    answer:
      "Each active material has a rate per kilogram. After the operator records the verified weight at pickup, the server calculates the amount from the actual grams and the current rate. The figure at payment is always the server-calculated amount — never a browser estimate.",
  },
  {
    id: "after-request",
    question: "What happens after I submit a pickup request?",
    answer:
      "Your request enters the pickup queue for review. Our team confirms the route and time window, then an assigned operator collects the materials and records the weight. You can follow every status change in your dashboard and by notification.",
  },
  {
    id: "payment",
    question: "How do I pay, and when am I charged?",
    answer:
      "You pay from your dashboard after the operator records the collected weight. The dashboard shows the verified amount, opens the secure payment step and tracks the payment result on the same request timeline.",
  },
  {
    id: "operator",
    question: "How do I become a Bin Smart Operator?",
    answer:
      "Public registration is for customer accounts only. Bin Smart operators are created by an administrator from the admin operators page, with a temporary password and a forced password change on first sign-in. If you would like to join a collection crew, contact us and our team will follow up.",
  },
  {
    id: "partners",
    question: "Can my organisation partner with Bin Smart?",
    answer:
      "Yes. We work with housing societies, neighbourhood groups, recycling partners and material buyers. Email us with your organisation, location and the kind of partnership you have in mind, and our team will get back to you.",
  },
] as const;

export const CLOSING_PROMISES = [
  "Tracked from doorstep to recycling",
  "Live per-kg catalog rates",
  "Available across Bangladesh",
] as const;

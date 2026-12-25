import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoadingCard } from "@/components/auth/auth-gate";
import { RegisterView } from "./register-view";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a Bin Smart customer account to request waste pickups and follow every recycling handover.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoadingCard />}>
      <RegisterView />
    </Suspense>
  );
}

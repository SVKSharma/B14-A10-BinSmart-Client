import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginPageSkeleton } from "@/components/skeletons/pages";
import { LoginView } from "./login-view";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Bin Smart to request pickups, track collections and manage payments.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageSkeleton />}>
      <LoginView />
    </Suspense>
  );
}

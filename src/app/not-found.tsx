import Link from "next/link";
import { CompassIcon, HomeIcon } from "lucide-react";
import { ErrorState } from "@/components/errors/error-state";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      eyebrow="Off the route"
      title="This page isn't on the map."
      description="The address may have changed, or the page was never here. Check the link, or head back to familiar ground."
      icon={<CompassIcon aria-hidden="true" />}
      actions={
        <>
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            <HomeIcon aria-hidden="true" />
            Back to home
          </Link>
          <Link
            href="/login"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Sign in
          </Link>
        </>
      }
      footnote="Error 404 — page not found"
    />
  );
}

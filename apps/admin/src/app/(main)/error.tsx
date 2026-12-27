"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";
import { Button } from "@lemonade/ui";

// Catches a render failure anywhere under (main) — the nav/sidebar (from
// the layout) stays usable, only the failed segment's content is replaced.
// docs/ARCHITECTURE.md's "Error boundaries per route segment": blast radius
// is one segment, not the app.
export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Unhandled (main) route error", {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 p-6 text-center">
      <p className="font-semiBold text-light-black text-body-xl">Something went wrong</p>
      <p className="text-text-grey text-body-s font-normal">
        {error.digest ? `Reference: ${error.digest}` : "Please try again."}
      </p>
      <Button variant="brand" className="mt-2" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}

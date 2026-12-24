"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RiRefreshLine, RiDashboardLine, RiAlertLine } from "@remixicon/react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function NewsletterErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Admin Newsletter Error Caught:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground transition-colors duration-150">
      <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-red-500/10 blur-3xl sm:h-96 sm:w-96" />

      <div className="relative z-10 mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 mb-6">
          <RiAlertLine className="h-8 w-8" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Newsletter Section Error
        </h1>

        <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
          An unexpected error occurred while loading the newsletter view. You can try refreshing
          this section or return to the admin dashboard.
        </p>

        {error?.digest && (
          <p className="mt-2 text-xs font-mono text-muted-foreground/70">
            Error ID: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => reset()} variant="primary" size="md">
            <RiRefreshLine className="h-4 w-4" />
            <span>Try Again</span>
          </Button>

          <Button href="/admin" variant="outline" size="md">
            <RiDashboardLine className="h-4 w-4" />
            <span>Admin Dashboard</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RiHome4Line, RiMailCheckLine, RiInformationLine } from "@remixicon/react";

interface UnsubscribeViewProps {
  status?: string;
}

export function UnsubscribeView({ status }: UnsubscribeViewProps) {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(5);
  const isNotFound = status === "not_found";

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.replace("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground transition-colors duration-150">
      {/* Subtle Glow Aura */}
      <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-primary/10 blur-3xl sm:h-96 sm:w-96" />

      {/* Main Content Card */}
      <div className="relative z-10 mx-auto max-w-lg text-center">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border mb-6 ${
            isNotFound
              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
              : "bg-primary/10 text-primary border-primary/20"
          }`}
        >
          {isNotFound ? (
            <RiInformationLine className="h-8 w-8" />
          ) : (
            <RiMailCheckLine className="h-8 w-8" />
          )}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {isNotFound ? "Subscription Not Found" : "You're Unsubscribed"}
        </h1>

        <p className="mt-3 leading-relaxed text-muted-foreground sm:text-base">
          {isNotFound
            ? "This unsubscribe link is invalid or your subscription has already been removed."
            : "You have been successfully unsubscribed from Trader's Community newsletter emails. You won't receive further updates unless you subscribe again."}
        </p>

        <p className="mt-4 text-xs sm:text-sm font-medium text-muted-foreground">
          Redirecting to home page in{" "}
          <span className="font-bold text-primary">{secondsLeft}</span>{" "}
          second{secondsLeft === 1 ? "" : "s"}...
        </p>

        {/* Quick Navigation Action Button */}
        <div className="mt-8 flex justify-center">
          <Button href="/" variant="primary" size="md">
            <RiHome4Line className="h-4 w-4" />
            <span>Return Home Now</span>
          </Button>
        </div>

        {/* Helpful Support Link */}
        <p className="mt-10 text-sm text-muted-foreground">
          Need assistance? Reach out to{" "}
          <a
            href="mailto:care.traderscommunity@gmail.com"
            className="text-primary underline underline-offset-4 hover:text-primary-hover transition-colors"
          >
            care.traderscommunity@gmail.com
          </a>
        </p>
      </div>
    </div>
  );
}

import React from "react";
import { RiCheckLine } from "@remixicon/react";

export default function OrderSuccessLoading() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center bg-background">
      <div className="relative mb-5 flex items-center justify-center">
        <div className="absolute h-24 w-24 rounded-full bg-emerald-500/15 blur-xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-500">
          <RiCheckLine className="h-8 w-8" />
        </div>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-foreground font-heading">
        Loading Your Order Confirmation...
      </h2>
      <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-sm">
        Verifying your private receipt link and preparing your access details.
      </p>
      <div className="mt-6 h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

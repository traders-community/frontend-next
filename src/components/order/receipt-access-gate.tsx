"use client";

import React, { useState } from "react";
import { RiLock2Line, RiMailSendLine, RiCheckLine, RiLoader4Line, RiHome4Line } from "@remixicon/react";
import { toast } from "react-toastify";
import { orderService } from "@/services/order.service";
import { Button } from "@/components/ui/button";

interface ReceiptAccessGateProps {
  orderNumber: string;
}

export function ReceiptAccessGate({ orderNumber }: ReceiptAccessGateProps) {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentMessage, setSentMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter the email address used during checkout.");
      return;
    }

    try {
      setIsSending(true);
      const res = await orderService.sendReceiptLink(orderNumber, cleanEmail);
      if (res.data?.success) {
        setSentMessage(
          res.data.message ||
            "If an order matches that reference and email address, we have sent the private receipt link to your inbox."
        );
        toast.success("Check your inbox for the private receipt link.");
      } else {
        toast.error(res.data?.message || "Could not process request. Please try again.");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Could not process request. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="relative min-h-[75vh] flex flex-col items-center justify-center px-4 py-12 sm:px-6 overflow-hidden">
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-border/80 bg-card p-6 sm:p-8 text-center shadow-xl space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/25">
          <RiLock2Line className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground font-heading">
            Private Receipt Link Required
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            For customer privacy, order{" "}
            <span className="font-mono font-semibold text-foreground break-all">
              #{orderNumber}
            </span>{" "}
            can only be viewed using the private link from your confirmation email.
          </p>
        </div>

        {sentMessage ? (
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 flex items-start gap-2.5 text-left">
            <RiCheckLine className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{sentMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <div>
              <label
                htmlFor="receipt-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5"
              >
                Checkout Email Address
              </label>
              <input
                id="receipt-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={isSending}
                className="w-full h-11 px-4 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSending || !email.trim()}
              className="w-full"
            >
              {isSending ? (
                <>
                  <RiLoader4Line className="h-4 w-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <RiMailSendLine className="h-4 w-4" />
                  <span>Email Me My Receipt Link</span>
                </>
              )}
            </Button>
          </form>
        )}

        <div className="pt-2 border-t border-border/60 flex justify-center">
          <Button href="/" variant="ghost" size="sm">
            <RiHome4Line className="h-4 w-4" />
            <span>Return Home</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState, useRef } from "react";
import confetti from "canvas-confetti";
import { motion } from "motion/react";
import {
  RiCheckLine,
  RiTelegramLine,
  RiFileCopyLine,
  RiCheckDoubleLine,
  RiDownload2Line,
  RiShieldCheckLine,
  RiTimeLine,
  RiCalendarEventLine,
  RiCustomerService2Line,
  RiArrowRightLine,
  RiSparklingLine,
  RiMailCheckLine,
  RiLoader4Line,
  RiSmartphoneLine,
  RiLinkM,
  RiLineChartLine,
} from "@remixicon/react";
import { toast } from "react-toastify";
import { Order } from "@/types";
import { orderService } from "@/services/order.service";
import { Button } from "@/components/ui/button";
import { formatDate, cn } from "@/lib/utils";

interface OrderSuccessViewProps {
  order: Order;
  receiptToken?: string;
}

const formatDuration = (value: number, unit: string) => {
  const normalized = String(unit || "months").toLowerCase().replace(/s$/, "");
  return `${value} ${normalized}${value === 1 ? "" : "s"}`;
};

const formatInr = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export function OrderSuccessView({ order, receiptToken }: OrderSuccessViewProps) {
  const [copied, setCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [inviteLink, setInviteLink] = useState(order.telegramInviteLink || "");
  const [inviteExpiry, setInviteExpiry] = useState(order.telegramInviteLinkExpiry);
  const ensuredOnceRef = useRef(false);

  const isPaid = order.paymentStatus === "PAID";
  const isActive = order.subscriptionStatus === "ACTIVE";
  const hasJoinedTelegram = Boolean(order.telegramJoinedAt);
  const actualPrice = Number(order.actualPrice) || 0;
  const amountPaid = Number(order.amount) || 0;
  const hasDiscount = actualPrice > amountPaid;
  const discountAmount = hasDiscount ? actualPrice - amountPaid : 0;

  // Dual bottom-corner confetti celebration on successful payment load
  useEffect(() => {
    if (!isPaid) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const colors = ["#00c950", "#10b981", "#34d399", "#facc15", "#38bdf8", "#ffffff"];
    const duration = 2200;
    const end = Date.now() + duration;
    let rafId = 0;

    confetti({
      particleCount: 45,
      angle: 60,
      spread: 62,
      startVelocity: 55,
      origin: { x: 0, y: 1 },
      colors,
      zIndex: 60,
    });
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 62,
      startVelocity: 55,
      origin: { x: 1, y: 1 },
      colors,
      zIndex: 60,
    });

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 1 },
        colors,
        zIndex: 60,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 1 },
        colors,
        zIndex: 60,
      });

      if (Date.now() < end) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      confetti.reset();
    };
  }, [isPaid]);

  // Self-heal missing Telegram invite link via POST (never mutates inside GET)
  useEffect(() => {
    if (ensuredOnceRef.current) return;
    if (!isActive || hasJoinedTelegram || inviteLink) return;
    ensuredOnceRef.current = true;

    orderService
      .ensureInviteLink(order.orderNumber, receiptToken)
      .then((res) => {
        if (res.data?.success && res.data.telegramInviteLink) {
          setInviteLink(res.data.telegramInviteLink);
          setInviteExpiry(res.data.telegramInviteLinkExpiry);
        }
      })
      .catch(() => {
        // Non-blocking: buyer still gets the invite link via confirmation email
      });
  }, [isActive, hasJoinedTelegram, inviteLink, order.orderNumber, receiptToken]);

  const handleCopyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      toast.success("Telegram invite link copied to clipboard!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("Unable to copy automatically. Please copy the link manually.");
    }
  };

  // Single smart button: generates & uploads private PDF if missing, else returns signed URL and downloads directly
  const handleDownloadReceipt = async () => {
    if (isDownloadingPdf) return;
    try {
      setIsDownloadingPdf(true);
      const res = await orderService.generateReceiptPdf(order.orderNumber, receiptToken);
      const signedUrl = res.data?.pdfUrl;
      const fileName = res.data?.fileName || `receipt-${order.orderNumber}.pdf`;

      if (res.data?.success && signedUrl) {
        const link = document.createElement("a");
        link.href = signedUrl;
        link.download = fileName;
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success("Receipt download started.");
      } else {
        toast.error(res.data?.message || "Could not download receipt. Please try again.");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Failed to download receipt.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const statusClasses = isActive
    ? "text-emerald-600 dark:text-emerald-400"
    : order.subscriptionStatus === "EXPIRED" || order.subscriptionStatus === "REVOKED"
      ? "text-rose-500"
      : "text-amber-500";

  const guideSteps = [
    {
      step: "1",
      icon: RiSmartphoneLine,
      title: "Open Telegram",
      description: "Make sure Telegram is installed on your mobile or desktop device.",
    },
    {
      step: "2",
      icon: RiLinkM,
      title: "Click the Link",
      description: "Tap the join button. Your single-use link verifies your entry.",
    },
    {
      step: "3",
      icon: RiLineChartLine,
      title: "Receive Live Trades",
      description: "Enjoy uninterrupted real-time analysis, strategies, and updates.",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background py-8 sm:py-16 px-4 sm:px-6">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[40rem] max-w-full rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6 sm:space-y-8">
        {/* Hero Celebration Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center text-center pt-2 pb-1"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.05 }}
            className="relative mb-5 flex items-center justify-center"
          >
            <div className="absolute h-28 w-28 rounded-full bg-emerald-500/15 blur-xl" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 ring-8 ring-emerald-500/5 border border-emerald-500/30 text-emerald-500 shadow-lg shadow-emerald-500/15">
              <RiCheckLine className="h-10 w-10" />
            </div>
          </motion.div>

          <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 mb-3 max-w-full">
            <RiSparklingLine className="h-3.5 w-3.5 shrink-0" />
            <span>Order Confirmed</span>
            <span className="opacity-40">&bull;</span>
            <span className="font-mono tracking-tight break-all">#{order.orderNumber}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-foreground font-heading tracking-tight leading-tight">
            Payment Successful!
          </h1>

          <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
            Thank you, <span className="font-semibold text-foreground">{order.firstName}</span>. Your
            subscription to{" "}
            <span className="font-semibold text-foreground">{order.productTitle}</span> is now active.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border/80">
              <RiShieldCheckLine className="h-3.5 w-3.5 text-primary" />
              <span>Verified Payment</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border/80">
              <RiTelegramLine className="h-3.5 w-3.5 text-primary" />
              <span>Instant Access Ready</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border/80">
              <RiMailCheckLine className="h-3.5 w-3.5 text-primary" />
              <span>Confirmation Sent</span>
            </span>
          </div>
        </motion.div>

        {/* Main Telegram Gateway Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="relative overflow-hidden rounded-3xl border border-primary/35 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-8 shadow-xl shadow-black/5 dark:shadow-black/30"
        >
          <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary tracking-wider uppercase">
                  <RiShieldCheckLine className="h-4 w-4" />
                  <span>Instant Access Gateway</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground font-heading tracking-tight">
                  Join the Private Telegram VIP Channel
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {hasJoinedTelegram
                    ? "Your Telegram membership has already been verified and linked to this order."
                    : "Use your private, single-use invite link below to enter immediately."}
                </p>
              </div>

              {!hasJoinedTelegram && inviteLink && (
                <Button
                  href={inviteLink}
                  target="_blank"
                  variant="primary"
                  size="lg"
                  className="w-full md:w-auto shrink-0 font-bold text-sm px-6 shadow-lg shadow-primary/25"
                >
                  <RiTelegramLine className="h-5 w-5 shrink-0" />
                  <span>Join VIP Telegram Channel</span>
                </Button>
              )}
            </div>

            {hasJoinedTelegram ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5">
                <RiCheckDoubleLine className="h-5 w-5 shrink-0" />
                <span>
                  Joined Telegram Channel{order.telegramUsername ? ` as ${order.telegramUsername}` : ""}. For security, the single-use invite link is now hidden.
                </span>
              </div>
            ) : inviteLink ? (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-background/80 border border-border/90 backdrop-blur-sm">
                  <div className="flex-1 min-w-0 font-mono text-xs sm:text-[13px] text-foreground truncate px-2 py-1 select-all">
                    {inviteLink}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyLink}
                    className="shrink-0 w-full sm:w-auto"
                  >
                    {copied ? (
                      <>
                        <RiCheckDoubleLine className="h-4 w-4 text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <RiFileCopyLine className="h-4 w-4" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </Button>
                </div>

                {inviteExpiry && (
                  <p className="text-[11px] text-muted-foreground px-1">
                    Single-use private link &bull; Expires on{" "}
                    <span className="font-medium text-foreground">{formatDate(inviteExpiry)}</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-surface/70 border border-border text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Your Telegram channel invite link will be issued and emailed to{" "}
                <strong className="text-foreground break-all">{order.email}</strong> shortly.
              </div>
            )}

            {/* 3-Step Guide */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-border/70">
              {guideSteps.map((item) => {
                const StepIcon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col gap-2 p-4 rounded-2xl bg-background/60 border border-border/60"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary text-xs font-bold">
                        {item.step}
                      </span>
                      <StepIcon className="h-4 w-4 text-muted-foreground/80" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xs sm:text-sm font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Subscription & Payment Receipt Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="rounded-3xl border border-border/80 bg-card shadow-lg shadow-black/5 dark:shadow-black/25 overflow-hidden"
        >
          {/* Card Header with Single Smart Download Receipt Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6 border-b border-border/80 bg-surface/30">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-foreground font-heading">
                Subscription &amp; Payment Receipt
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Official digital receipt generated from your verified order record.
              </p>
            </div>

            {isPaid && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadReceipt}
                disabled={isDownloadingPdf}
                className="w-full sm:w-auto text-xs shrink-0"
              >
                {isDownloadingPdf ? (
                  <>
                    <RiLoader4Line className="h-4 w-4 animate-spin" />
                    <span>Preparing PDF...</span>
                  </>
                ) : (
                  <>
                    <RiDownload2Line className="h-4 w-4 text-primary" />
                    <span>Download Receipt</span>
                  </>
                )}
              </Button>
            )}
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            {/* 4 Key Summary Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-surface/50 border border-border/70 space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <RiTimeLine className="h-3.5 w-3.5 text-primary" />
                  <span>Status</span>
                </span>
                <div className={cn("text-sm font-bold", statusClasses)}>
                  {isActive ? "ACTIVE & VERIFIED" : order.subscriptionStatus}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface/50 border border-border/70 space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <RiCalendarEventLine className="h-3.5 w-3.5 text-primary" />
                  <span>Activated On</span>
                </span>
                <div className="text-sm font-bold text-foreground tabular-nums">
                  {order.startDate ? formatDate(order.startDate) : formatDate(order.createdAt)}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface/50 border border-border/70 space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <RiCalendarEventLine className="h-3.5 w-3.5 text-amber-500" />
                  <span>Valid Until</span>
                </span>
                <div className="text-sm font-bold text-foreground tabular-nums">
                  {order.expiryDate ? formatDate(order.expiryDate) : "Lifetime"}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/25 space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Amount Paid
                </span>
                <div className="text-lg font-extrabold text-primary tabular-nums">
                  {formatInr(amountPaid)}
                </div>
              </div>
            </div>

            {/* Itemized Breakdown Table */}
            <div className="rounded-2xl border border-border/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm min-w-[460px]">
                  <thead className="bg-surface/80 text-muted-foreground text-[11px] uppercase tracking-wider font-semibold border-b border-border/80">
                    <tr>
                      <th className="py-3 px-4">Plan Description</th>
                      <th className="py-3 px-4 text-center">Duration</th>
                      <th className="py-3 px-4 text-center">SKU</th>
                      <th className="py-3 px-4 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-foreground bg-card">
                    <tr>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-foreground">{order.productTitle}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {order.variationTitle}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-center text-muted-foreground whitespace-nowrap">
                        {formatDuration(order.durationValue, order.durationUnit)}
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-surface border border-border/70 font-mono text-[11px] text-muted-foreground">
                          {order.sku}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-bold text-foreground tabular-nums whitespace-nowrap">
                        {hasDiscount && (
                          <span className="block text-[11px] font-normal text-muted-foreground line-through">
                            {formatInr(actualPrice)}
                          </span>
                        )}
                        <span>{formatInr(amountPaid)}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Totals Strip */}
              <div className="bg-surface/40 border-t border-border/80 px-4 py-3.5 flex flex-col sm:items-end gap-1.5 text-xs sm:text-sm">
                <div className="w-full sm:w-64 space-y-1.5">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-foreground font-medium">
                      {formatInr(hasDiscount ? actualPrice : amountPaid)}
                    </span>
                  </div>
                  {hasDiscount && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount</span>
                      <span className="tabular-nums font-medium">
                        -{formatInr(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-border/70 text-foreground font-bold">
                    <span>Total Paid</span>
                    <span className="text-base text-primary tabular-nums">
                      {formatInr(amountPaid)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-dashed border-border/90" />

            {/* Customer & Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2.5 p-4 sm:p-5 rounded-2xl bg-surface/40 border border-border/70">
                <div className="font-bold text-xs uppercase tracking-wider text-primary">
                  Subscriber Details
                </div>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Name</span>
                    <span className="text-foreground font-medium text-right">
                      {order.firstName} {order.lastName}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Verified Email</span>
                    <span className="text-foreground font-medium text-right break-all">
                      {order.email}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Phone</span>
                    <span className="text-foreground font-medium text-right tabular-nums">
                      {order.phoneNumber}
                    </span>
                  </div>
                  {order.telegramUsername && (
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-muted-foreground shrink-0">Telegram</span>
                      <span className="text-foreground font-medium text-right break-all">
                        {order.telegramUsername}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 p-4 sm:p-5 rounded-2xl bg-surface/40 border border-border/70">
                <div className="font-bold text-xs uppercase tracking-wider text-primary">
                  Payment Details
                </div>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Gateway</span>
                    <span className="text-foreground font-medium text-right">
                      {order.paymentGateway || "RAZORPAY"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Payment Status</span>
                    <span
                      className={cn(
                        "font-semibold text-right",
                        isPaid ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"
                      )}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Order Reference</span>
                    <span className="font-mono text-foreground text-right break-all">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Confirmation Email</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium text-right">
                      Dispatched
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Support & CTA */}
            <div className="pt-4 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground text-center sm:text-left">
                <RiCustomerService2Line className="h-4 w-4 text-primary shrink-0" />
                <span>
                  Need assistance? Contact{" "}
                  <a
                    href="mailto:care.traderscommunity@gmail.com"
                    className="text-foreground font-medium underline underline-offset-4 hover:text-primary transition-colors"
                  >
                    care.traderscommunity@gmail.com
                  </a>
                </span>
              </div>

              <Button
                href="/courses"
                variant="secondary"
                size="md"
                className="w-full sm:w-auto text-xs shrink-0"
              >
                <span>Explore More Courses &amp; Analysis</span>
                <RiArrowRightLine className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

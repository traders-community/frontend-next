"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  RiArrowLeftLine,
  RiMailSendLine,
  RiImageAddLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiSearchLine,
  RiCheckLine,
  RiGroupLine,
  RiUserFollowLine,
  RiSendPlaneLine,
} from "@remixicon/react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { newsletterService } from "@/services/newsletter.service";
import { Subscriber } from "@/types";
import { QuillEditor } from "@/components/admin/quill-editor";
import { ConfirmationModal } from "@/components/admin/confirmation-modal";
import { FadeIn } from "@/components/motion";
import { useDebounce } from "@/hooks/use-debounce";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { cn } from "@/lib/utils";

export default function AdminNewsletterComposePage() {
  const router = useRouter();

  // Form fields
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [badge, setBadge] = useState("");
  const [heading, setHeading] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [linkTarget, setLinkTarget] = useState<"both" | "image" | "button">("both");

  // Optional image (natural aspect ratio)
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Audience / "Whom to send"
  const [recipientMode, setRecipientMode] = useState<"all" | "selected">("all");
  const [activeSubscribersCount, setActiveSubscribersCount] = useState<number>(0);
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const debouncedSubSearch = useDebounce(subscriberSearch, 300);
  const [availableSubscribers, setAvailableSubscribers] = useState<Subscriber[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Test & Send states
  const [testEmail, setTestEmail] = useState("");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);

  // Load active subscriber stats
  useEffect(() => {
    newsletterService
      .getStats()
      .then((res) => {
        if (res.data?.success && res.data.stats) {
          setActiveSubscribersCount(res.data.stats.activeSubscribers || 0);
        }
      })
      .catch(() => {});
  }, []);

  // Load searchable active subscribers when recipientMode === "selected"
  const fetchActiveSubscribers = useCallback(async () => {
    if (recipientMode !== "selected") return;
    try {
      setLoadingSubscribers(true);
      const res = await newsletterService.getSubscribers({
        page: 1,
        limit: 30,
        status: "active",
        search: debouncedSubSearch.trim() || undefined,
      });
      if (res.data?.success) {
        setAvailableSubscribers(res.data.subscribers || []);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoadingSubscribers(false);
    }
  }, [recipientMode, debouncedSubSearch]);

  useEffect(() => {
    fetchActiveSubscribers();
  }, [fetchActiveSubscribers]);

  // Revoke object URL on change/unmount
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, WebP)");
      return;
    }
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    setUploadedImageUrl("");
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview("");
    setUploadedImageUrl("");
  };

  const toggleSubscriber = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cleanBodyHtml = sanitizeHtml(bodyHtml);
  const hasBodyText = Boolean(cleanBodyHtml.replace(/<[^>]*>/g, "").trim());
  const hasImage = Boolean(imageFile || uploadedImageUrl);

  const validateForm = (isBroadcast: boolean): boolean => {
    if (!subject.trim()) {
      toast.error("Email subject is required");
      return false;
    }
    if (!heading.trim() && !hasBodyText && !hasImage) {
      toast.error("Please add a heading, message body, or attach a newsletter image");
      return false;
    }
    if (ctaUrl.trim() && !/^https?:\/\//i.test(ctaUrl.trim())) {
      toast.error("Destination URL must start with http:// or https://");
      return false;
    }
    if (ctaUrl.trim() && (linkTarget === "button" || linkTarget === "both") && !ctaLabel.trim()) {
      toast.error("Please enter button text or select Image Only for the link");
      return false;
    }
    if (ctaUrl.trim() && linkTarget === "image" && !hasImage) {
      toast.error("Attach a newsletter image or select Button for the link");
      return false;
    }
    if (isBroadcast) {
      if (recipientMode === "selected" && selectedIds.length === 0) {
        toast.error("Please select at least one subscriber");
        return false;
      }
      if (recipientMode === "all" && activeSubscribersCount === 0) {
        toast.error("There are no active subscribers to send to");
        return false;
      }
    }
    return true;
  };

  const buildFormData = (extra?: Record<string, unknown>) => {
    const payload = {
      title: title.trim() || heading.trim() || subject.trim(),
      subject: subject.trim(),
      badge: badge.trim(),
      heading: heading.trim(),
      bodyHtml: hasBodyText ? cleanBodyHtml : "",
      imageUrl: uploadedImageUrl || undefined,
      ctaLabel: ctaLabel.trim(),
      ctaUrl: ctaUrl.trim(),
      linkTarget,
      recipientMode,
      subscriberIds: recipientMode === "selected" ? selectedIds : undefined,
      ...extra,
    };
    const formData = new FormData();
    formData.append("campaign", JSON.stringify(payload));
    if (imageFile && !uploadedImageUrl) {
      formData.append("image", imageFile);
    }
    return formData;
  };

  const handleSendTest = async () => {
    if (!validateForm(false)) return;
    try {
      setIsSendingTest(true);
      const res = await newsletterService.sendCustomTestEmail(
        buildFormData({ testEmail: testEmail.trim() || undefined })
      );
      if (res.data?.success) {
        if (res.data.imageUrl) {
          setUploadedImageUrl(res.data.imageUrl);
          setImageFile(null);
        }
        toast.success(res.data.message || "Test email sent");
      } else {
        toast.error(res.data?.message || "Failed to send test email");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Error sending test email");
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleConfirmBroadcast = async () => {
    if (!validateForm(true)) {
      setShowSendConfirm(false);
      return;
    }
    try {
      setIsSendingBroadcast(true);
      const res = await newsletterService.sendCustomCampaign(buildFormData());
      if (res.data?.success) {
        toast.success(res.data.message || "Custom mail queued successfully");
        setShowSendConfirm(false);
        router.push("/admin/newsletter/history");
      } else {
        toast.error(res.data?.message || "Failed to send custom mail");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Error sending custom mail");
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  const targetCount =
    recipientMode === "selected" ? selectedIds.length : activeSubscribersCount;

  return (
    <FadeIn duration={0.35} distance={14}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/60">
          <div>
            <button
              type="button"
              onClick={() => router.push("/admin/newsletter/history")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer mb-2"
            >
              <RiArrowLeftLine className="h-4 w-4" />
              <span>Back to Sent History</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Send Custom Mail
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Compose a custom mail with an optional poster image, rich message, and audience targeting.
            </p>
          </div>
        </div>

        {/* 2-Column Layout: Composer Form (Left) + Live Preview & Dispatch (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Composer Form */}
          <div className="xl:col-span-7 space-y-6 rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-5 sm:p-7 shadow-xs">
            {/* Subject & Heading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Email Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Weekly Nifty 500 Market Outlook"
                  className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Email Heading (Optional)
                </label>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  placeholder="Optional headline inside email"
                  className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {/* Badge & Internal Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Badge / Tag (Optional)
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Market Alert"
                  className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Campaign Name (Internal History)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Defaults to Email Heading"
                  className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {/* Optional Newsletter Image (Natural Aspect Ratio) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Newsletter Image (Optional — Natural Aspect Ratio)
                </label>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="text-xs font-semibold text-red-500 hover:underline cursor-pointer"
                  >
                    Remove image
                  </button>
                )}
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              {imagePreview ? (
                <PhotoProvider speed={() => 300} maskOpacity={0.85}>
                  <div className="relative w-full rounded-2xl overflow-hidden border border-border/80 dark:border-admin-field-border-strong group bg-neutral-50 dark:bg-admin-field p-2">
                    <PhotoView src={imagePreview}>
                      <img
                        src={imagePreview}
                        alt="Newsletter attachment preview"
                        className="max-h-72 w-auto mx-auto rounded-xl object-contain block cursor-zoom-in"
                      />
                    </PhotoView>
                    <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <PhotoView src={imagePreview}>
                        <button
                          type="button"
                          className="px-2.5 py-1.5 text-xs font-semibold bg-white text-black rounded-lg shadow cursor-pointer flex items-center gap-1 hover:bg-neutral-100"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </button>
                      </PhotoView>
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-white text-black rounded-lg shadow cursor-pointer hover:bg-neutral-100"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="p-1.5 text-xs font-semibold bg-red-500 text-white rounded-lg shadow cursor-pointer hover:bg-red-600"
                        title="Remove image"
                      >
                        <RiDeleteBinLine className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </PhotoProvider>
              ) : (
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="w-full py-8 px-4 rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RiImageAddLine className="h-7 w-7 text-primary" />
                  <span className="text-xs font-semibold">Upload Newsletter Banner / Poster Image</span>
                  <span className="text-[11px] text-muted-foreground">
                    Renders at full original height &amp; ratio — no cropping
                  </span>
                </button>
              )}
            </div>

            {/* Message Body */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Message Body {!hasImage && !heading.trim() && <span className="text-red-500">*</span>}
              </label>
              <QuillEditor
                value={bodyHtml}
                onChange={setBodyHtml}
                placeholder="Write your newsletter message (optional if you attached an image)..."
              />
            </div>

            {/* Optional Action Link (Image, Button, or Both) */}
            <div className="space-y-3 pt-2 border-t border-border/60">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Action Link URL (Optional — Tracked)
                  </label>
                  <input
                    type="url"
                    value={ctaUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCtaUrl(val);
                      if (val.trim() && hasImage && !ctaLabel.trim() && linkTarget === "both") {
                        setLinkTarget("image");
                      }
                    }}
                    placeholder="https://www.traderscommunity.in/..."
                    className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {(linkTarget === "button" || linkTarget === "both") && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Button Text {ctaUrl.trim() && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      placeholder="e.g. Explore Full Report"
                      className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                )}
              </div>

              {ctaUrl.trim() && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-muted-foreground mr-1">
                    Attach link to:
                  </span>
                  {(
                    [
                      { val: "image", label: "Image Only" },
                      { val: "button", label: "Button Only" },
                      { val: "both", label: "Both Image & Button" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setLinkTarget(opt.val)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                        linkTarget === opt.val
                          ? "bg-primary text-primary-foreground border-primary font-semibold"
                          : "bg-surface/40 text-muted-foreground border-border/80 hover:text-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Recipients ("Whom to send") */}
            <div className="pt-2 border-t border-border/60 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Recipients (Whom to Send)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRecipientMode("all")}
                  className={cn(
                    "p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3",
                    recipientMode === "all"
                      ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/30"
                      : "border-border/80 bg-surface/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <RiGroupLine className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">All Active Subscribers</p>
                    <p className="text-[11px] text-muted-foreground">
                      {activeSubscribersCount} active recipient{activeSubscribersCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRecipientMode("selected")}
                  className={cn(
                    "p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3",
                    recipientMode === "selected"
                      ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/30"
                      : "border-border/80 bg-surface/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <RiUserFollowLine className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">Specific Subscribers</p>
                    <p className="text-[11px] text-muted-foreground">
                      {selectedIds.length} selected
                    </p>
                  </div>
                </button>
              </div>

              {recipientMode === "selected" && (
                <div className="rounded-2xl border border-border/80 bg-neutral-50 dark:bg-admin-field p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <RiSearchLine className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={subscriberSearch}
                        onChange={(e) => setSubscriberSearch(e.target.value)}
                        placeholder="Search active subscribers by email or name..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border/80 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          const visibleIds = availableSubscribers.map((s) => s._id);
                          setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
                        }}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Select visible
                      </button>
                      {selectedIds.length > 0 && (
                        <>
                          <span className="text-muted-foreground">•</span>
                          <button
                            type="button"
                            onClick={() => setSelectedIds([])}
                            className="font-semibold text-red-500 hover:underline cursor-pointer"
                          >
                            Clear ({selectedIds.length})
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="max-h-52 overflow-y-auto divide-y divide-border/50 rounded-xl border border-border/70 bg-card">
                    {loadingSubscribers ? (
                      <div className="py-6 text-center text-xs text-muted-foreground">
                        Loading subscribers...
                      </div>
                    ) : availableSubscribers.length === 0 ? (
                      <div className="py-6 text-center text-xs text-muted-foreground">
                        No active subscribers match your search.
                      </div>
                    ) : (
                      availableSubscribers.map((sub) => {
                        const checked = selectedIds.includes(sub._id);
                        return (
                          <button
                            key={sub._id}
                            type="button"
                            onClick={() => toggleSubscriber(sub._id)}
                            className="w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-surface-hover transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">
                                {sub.email}
                              </p>
                              {sub.name && sub.name !== "Trader" && (
                                <p className="text-[11px] text-muted-foreground truncate">
                                  {sub.name}
                                </p>
                              )}
                            </div>
                            <span
                              className={cn(
                                "h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                                checked
                                  ? "bg-primary border-primary text-primary-foreground"
                                  : "border-border/80 bg-background"
                              )}
                            >
                              {checked && <RiCheckLine className="h-3.5 w-3.5" />}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Composer Footer: Send Broadcast */}
            <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Target audience:{" "}
                <span className="font-semibold text-foreground">
                  {targetCount} active subscriber{targetCount === 1 ? "" : "s"}
                </span>
              </p>

              <button
                type="button"
                onClick={() => {
                  if (validateForm(true)) setShowSendConfirm(true);
                }}
                disabled={isSendingBroadcast || isSendingTest}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black text-white dark:bg-white dark:text-black font-semibold text-sm hover:opacity-90 transition-opacity shadow-xs cursor-pointer disabled:opacity-50"
              >
                <RiMailSendLine className="h-4 w-4" />
                <span>
                  Send Custom Mail to {targetCount} Subscriber{targetCount === 1 ? "" : "s"}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Test Email & Live Email Preview */}
          <div className="xl:col-span-5 space-y-5">
            {/* Test Email Card (Isolated from Broadcast) */}
            <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-5 space-y-2.5 shadow-xs">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Send Test Email (Preview Only)
                </label>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Sends only to the test address below — does not email subscribers.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Admin email (optional override)"
                  className="flex-1 min-w-0 px-3.5 py-2 text-xs rounded-xl border border-border/80 bg-neutral-50 dark:bg-admin-field text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={isSendingTest || isSendingBroadcast}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border/80 bg-surface hover:bg-surface-hover text-xs font-semibold text-foreground transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <RiSendPlaneLine className="h-3.5 w-3.5 text-primary" />
                  <span>{isSendingTest ? "Sending..." : "Send Test"}</span>
                </button>
              </div>
            </div>

            {/* Live Branded Email Preview */}
            <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Live Email Preview
                </span>
                <span className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                  {subject.trim() || "Email Subject"}
                </span>
              </div>

              <div className="rounded-xl bg-[#0d162c] border border-[#1a2542] text-[#f4f4f4] overflow-hidden">
                {/* Natural Aspect-Ratio Image */}
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Email preview banner"
                      className="w-full h-auto block border-b border-[#1a2542]"
                    />
                  )}

                  {/* Content (omitted completely for pure image-only newsletters) */}
                  {(badge.trim() ||
                    heading.trim() ||
                    hasBodyText ||
                    (ctaUrl.trim() &&
                      ctaLabel.trim() &&
                      (linkTarget === "button" || linkTarget === "both"))) && (
                    <div className="p-5 space-y-3 text-xs sm:text-sm">
                      {badge.trim() && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#00c950]/15 text-[#00c950]">
                          {badge.trim()}
                        </span>
                      )}

                      {heading.trim() && (
                        <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                          {heading.trim()}
                        </h3>
                      )}

                      {hasBodyText && (
                        <div
                          className="text-[#cbd5e1] text-xs leading-relaxed space-y-2 [&_a]:text-[#00c950] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                          dangerouslySetInnerHTML={{ __html: cleanBodyHtml }}
                        />
                      )}

                      {ctaUrl.trim() &&
                        ctaLabel.trim() &&
                        (linkTarget === "button" || linkTarget === "both") && (
                          <div className="pt-2 text-center">
                            <span className="inline-block px-5 py-2.5 rounded-full bg-[#00c950] text-black font-bold text-xs">
                              {ctaLabel.trim()}
                            </span>
                          </div>
                        )}
                    </div>
                  )}

                  {/* Email Footer */}
                  <div className="px-5 py-3 bg-[#080e1e] border-t border-[#1a2542] text-center text-[10px] text-[#64748b] space-y-1">
                    <p>Disclaimer: Educational content only. Not investment advice.</p>
                    <p className="underline">Unsubscribe from these emails</p>
                  </div>
              </div>
            </div>
          </div>
        </div>

        {/* Confirm Custom Mail Modal */}
        <ConfirmationModal
          isOpen={showSendConfirm}
          title="Send Custom Mail?"
          description={`This will immediately queue "${subject.trim()}" to ${targetCount} active subscriber${targetCount === 1 ? "" : "s"}. This action cannot be undone.`}
          confirmText="Send Custom Mail"
          cancelText="Cancel"
          confirmVariant="primary"
          isLoading={isSendingBroadcast}
          onConfirm={handleConfirmBroadcast}
          onCancel={() => setShowSendConfirm(false)}
        />
      </div>
    </FadeIn>
  );
}

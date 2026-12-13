"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import {
  RiCloseLine,
  RiFileCopyLine,
  RiCheckLine,
  RiWhatsappLine,
  RiTwitterXLine,
  RiLinkedinBoxLine,
  RiFacebookBoxLine,
  RiMailLine,
} from "@remixicon/react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  url: string;
}

export function ShareModal({ isOpen, onClose, title, url }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Article URL copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const openProvider = (
    provider: "whatsapp" | "twitter" | "linkedin" | "facebook" | "email"
  ) => {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title || "Trading Research Article");

    if (provider === "whatsapp") {
      window.open(`https://wa.me/?text=${encodedUrl}`, "_blank", "noopener,noreferrer");
      return;
    }

    if (provider === "email") {
      window.location.href = `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(
        `${title}\n\n${url}`
      )}`;
      return;
    }

    let shareUrl = "";
    if (provider === "twitter") {
      shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
    } else if (provider === "linkedin") {
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    } else if (provider === "facebook") {
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    }

    const width = 640;
    const height = 480;
    const left = window.screenX + (window.innerWidth - width) / 2;
    const top = window.screenY + (window.innerHeight - height) / 2;
    window.open(
      shareUrl,
      "share-dialog",
      `toolbar=0,status=0,width=${width},height=${height},left=${left},top=${top}`
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Share article"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground">Share this article</h3>
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
          >
            <RiCloseLine className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => openProvider("whatsapp")}
            title="Share on WhatsApp"
            aria-label="Share on WhatsApp"
            className="h-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:border-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors cursor-pointer"
          >
            <RiWhatsappLine className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openProvider("twitter")}
            title="Share on X (Twitter)"
            aria-label="Share on X"
            className="h-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:border-foreground hover:text-foreground hover:bg-foreground/10 transition-colors cursor-pointer"
          >
            <RiTwitterXLine className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openProvider("linkedin")}
            title="Share on LinkedIn"
            aria-label="Share on LinkedIn"
            className="h-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-500/10 transition-colors cursor-pointer"
          >
            <RiLinkedinBoxLine className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openProvider("facebook")}
            title="Share on Facebook"
            aria-label="Share on Facebook"
            className="h-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-600/10 transition-colors cursor-pointer"
          >
            <RiFacebookBoxLine className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openProvider("email")}
            title="Share via Email"
            aria-label="Share via Email"
            className="h-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:border-primary hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <RiMailLine className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-background/60 p-1.5 pl-3">
          <span className="text-xs text-muted-foreground truncate flex-1 select-all">
            {url}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <RiCheckLine className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <RiFileCopyLine className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ShareModal;

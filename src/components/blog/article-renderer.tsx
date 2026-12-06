"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

export interface ArticleRendererProps {
  html: string;
  className?: string;
}

/**
 * Ensures any <table> element is wrapped in a responsive .table-wrapper container
 * allowing smooth horizontal scrolling on mobile while preventing viewport overflow.
 */
function wrapTables(html = ""): string {
  if (!html || !/<table\b/i.test(html)) return html;

  // 1. Repair any malformed tag from earlier runs (e.g. `< class="table-wrapper">`)
  let clean = html.replace(/<\s*class="[^"]*table-wrapper[^"]*">/gi, '<div class="table-wrapper">');
  // Remove any legacy inline swipe hint markup
  clean = clean.replace(/<div class="table-scroll-hint[^"]*"[^>]*>[\s\S]*?<\/div>/gi, "");

  // 2. Wrap only bare unwrapped <table> elements
  return clean.replace(
    /(<div[^>]*class="[^"]*table-wrapper[^"]*"[^>]*>[\s\S]*?<\/div>)|(<table[\s\S]*?<\/table>)/gi,
    (match, alreadyWrapped, bareTable) => {
      if (alreadyWrapped) return alreadyWrapped;
      return `<div class="table-wrapper">${bareTable}</div>`;
    }
  );
}

/**
 * Normalizes empty Quill paragraphs (<p><br></p>) so authors pressing Enter multiple times
 * get natural, consistent spacing rather than huge vertical voids.
 */
function normalizeSpacing(html = ""): string {
  if (!html) return "";
  // Collapse 2 or more consecutive empty paragraphs (<p><br></p>, <p>&nbsp;</p>, etc.) into a single one
  return html.replace(/(<p>\s*(?:<br\s*\/?>|&nbsp;|\s*)\s*<\/p>\s*){2,}/gi, "<p><br></p>");
}

/**
 * Removes target="_blank" and rel attributes from same-page hash anchor links
 * (e.g. table-of-contents / index links) so they scroll in-place instead of opening a new tab.
 */
function normalizeHashLinks(html = ""): string {
  if (!html || !/<a\b/i.test(html)) return html;
  return html.replace(/<a\b([^>]*\bhref\s*=\s*(["'])#[^"']*\2[^>]*)>/gi, (match, attrs: string) => {
    const cleaned = attrs
      .replace(/\s+target\s*=\s*(["'])[^"']*\1/gi, "")
      .replace(/\s+rel\s*=\s*(["'])[^"']*\1/gi, "");
    return `<a${cleaned}>`;
  });
}

/**
 * Shared ArticleRenderer Component
 * Single source of truth for article HTML rendering across both the
 * public published blog page (/blog/[slug]) and the admin Live Preview.
 */
export function ArticleRenderer({ html, className }: ArticleRendererProps) {
  const processedHtml = useMemo(() => {
    if (!html) return "";
    const cleanHtml = normalizeSpacing(html);
    return normalizeHashLinks(wrapTables(cleanHtml));
  }, [html]);

  const handleArticleClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest("a");
    if (!anchor) return;

    const href = anchor.getAttribute("href")?.trim();
    if (!href || !href.startsWith("#") || href.length <= 1) return;

    const rawId = href.slice(1);
    let el = document.getElementById(rawId);
    if (!el) {
      try {
        el = document.getElementById(decodeURIComponent(rawId));
      } catch {
        // Ignore malformed URI components
      }
    }
    if (!el) return;

    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", href);
    }
  };

  return (
    <article
      onClick={handleArticleClick}
      className={cn("rich-text w-full", className)}
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
}

export default ArticleRenderer;

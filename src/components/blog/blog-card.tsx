"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { RiTimeLine, RiCalendarLine, RiFilePdf2Line, RiShareLine } from "@remixicon/react";
import { Blog } from "@/types";
import { formatDate, getPlainExcerpt, calculateReadingTime } from "@/lib/utils";
import { EASE } from "@/lib/motion";
import { ViewCount } from "@/components/blog/view-count";
import { ShareModal } from "@/components/blog/share-modal";

interface BlogCardProps {
  blog: Blog;
  priority?: boolean;
}

export function BlogCard({ blog, priority = false }: BlogCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const readingTime = calculateReadingTime(blog.description);
  const formattedDate = formatDate(blog.createdAt);
  const excerpt = getPlainExcerpt(blog.description, 140);
  const hasPdf = Boolean(blog.pdf && blog.pdf.name);
  const blogHref = `/blog/${blog.slug || blog._id}`;

  const handleShareClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${blogHref}`
        : blogHref;
    setShareUrl(fullUrl);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: blog.title, url: fullUrl });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    setIsShareOpen(true);
  };

  return (
    <>
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22, ease: EASE.outCubic }}
        className="group h-full flex flex-col rounded-2xl border border-border/70 bg-card/90 backdrop-blur-sm overflow-hidden shadow-xs hover:shadow-xl hover:shadow-primary/5 hover:border-primary/50 transition-colors duration-200"
      >
        <Link
          href={blogHref}
          scroll={true}
          prefetch={true}
          aria-label={`Read article: ${blog.title}`}
          className="flex flex-col flex-1"
        >
          {/* Thumbnail Image Container */}
          <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
            {!imageError && blog.image ? (
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                priority={priority}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                onError={() => setImageError(true)}
                unoptimized={blog.image.startsWith("http://localhost") || blog.image.startsWith("data:")}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/15 via-card to-muted text-primary font-bold text-base p-4 text-center">
                <span>{blog.category || "Trading Insight"}</span>
              </div>
            )}
          </div>

          {/* Card Body: Category, PDF, Title, Excerpt */}
          <div className="px-5 pt-5 sm:px-6 sm:pt-6 flex-1 flex flex-col">
            {/* Category (left) & Optional PDF Text (right) */}
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <span className="text-xs font-semibold text-primary min-w-0 truncate">
                {blog.category}
              </span>

              {hasPdf && (
                <span
                  title="Includes PDF Attachment"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 dark:text-rose-400 shrink-0"
                >
                  <RiFilePdf2Line className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Pdf</span>
                </span>
              )}
            </div>

            {/* Article Title */}
            <h2 className="text-base sm:text-lg font-bold text-card-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {blog.title}
            </h2>

            {/* Description */}
            <p className="mt-2 mb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
              {excerpt}
            </p>
          </div>
        </Link>

        {/* Footer Meta: Date, Reading Time, Views & Share Button */}
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="pt-3.5 border-t border-border/50 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <Link
              href={blogHref}
              scroll={true}
              prefetch={true}
              className="flex items-center gap-1.5 min-w-0 flex-1 flex-nowrap overflow-hidden"
            >
              {formattedDate && (
                <>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <RiCalendarLine className="w-3 h-3 text-primary/70 shrink-0" />
                    <span>{formattedDate}</span>
                  </span>
                  <span className="text-border shrink-0">•</span>
                </>
              )}
              <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums">
                <RiTimeLine className="w-3 h-3 text-primary/70 shrink-0" />
                <span>{readingTime} min</span>
              </span>
              <span className="text-border shrink-0">•</span>
              <ViewCount
                count={blog.views ?? 0}
                className="shrink-0"
                iconClassName="w-3 h-3 text-primary/70"
              />
            </Link>

            <button
              type="button"
              onClick={handleShareClick}
              aria-label={`Share article: ${blog.title}`}
              title="Share article"
              className="p-2 -m-2 lg:p-1 lg:-m-1 rounded-lg lg:rounded-md text-primary opacity-85 hover:opacity-100 hover:bg-primary/10 transition-all shrink-0 cursor-pointer"
            >
              <RiShareLine className="w-4.5 h-4.5 lg:w-3.5 lg:h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.article>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={blog.title}
        url={shareUrl}
      />
    </>
  );
}

export default BlogCard;

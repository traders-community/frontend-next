"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { RiTimeLine, RiCalendarLine, RiFilePdf2Line, RiArrowRightUpLine } from "@remixicon/react";
import { Blog } from "@/types";
import { formatDate, getPlainExcerpt, calculateReadingTime } from "@/lib/utils";
import { EASE } from "@/lib/motion";
import { ViewCount } from "@/components/blog/view-count";

interface BlogCardProps {
  blog: Blog;
  priority?: boolean;
}

export function BlogCard({ blog, priority = false }: BlogCardProps) {
  const [imageError, setImageError] = useState(false);
  const readingTime = calculateReadingTime(blog.description);
  const formattedDate = formatDate(blog.createdAt);
  const excerpt = getPlainExcerpt(blog.description, 140);
  const hasPdf = Boolean(blog.pdf && blog.pdf.name);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: EASE.outCubic }}
      className="group h-full flex flex-col rounded-2xl border border-border/70 bg-card/90 backdrop-blur-sm overflow-hidden shadow-xs hover:shadow-xl hover:shadow-primary/5 hover:border-primary/50 transition-colors duration-200"
    >
      <Link
        href={`/blog/${blog.slug || blog._id}`}
        scroll={true}
        prefetch={true}
        aria-label={`Read article: ${blog.title}`}
        className="flex flex-col h-full"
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

        {/* Card Body: Category, PDF, Title, Excerpt, and Footer Meta */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col">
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

          {/* Footer Meta: Date, Reading Time, Views & North-East Arrow */}
          <div className="mt-auto pt-3.5 border-t border-border/50 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1.5 min-w-0 flex-nowrap overflow-hidden">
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
            </div>

            <RiArrowRightUpLine
              aria-hidden="true"
              className="w-3.5 h-3.5 text-primary opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default BlogCard;

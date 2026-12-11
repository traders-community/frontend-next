import React from "react";
import Image from "next/image";
import { Blog, AdminProfile, Comment } from "@/types";
import { formatDate, calculateReadingTime } from "@/lib/utils";
import { ArticleRenderer } from "@/components/blog/article-renderer";
import { PdfAttachment } from "@/components/blog/pdf-attachment";
import { AuthorBio } from "@/components/blog/author-bio";
import { SocialShare } from "@/components/blog/social-share";
import { BlogComments } from "@/components/blog/blog-comments";
import { AdminPreviewBanner } from "@/components/blog/admin-preview-banner";
import { BlogViewCounter } from "@/components/blog/blog-view-counter";
import { BlogHeroCarousel } from "@/components/blog/blog-hero-carousel";
import { FadeIn } from "@/components/motion";
import { api } from "@/lib/api/client";
import { RiFilePdf2Line, RiExternalLinkLine } from "@remixicon/react";

interface BlogDetailViewProps {
  blog: Blog;
  profile?: AdminProfile | null;
  initialComments?: Comment[];
  initialTotal?: number;
  initialHasMore?: boolean;
  isDraftPreview?: boolean;
}

export function BlogDetailView({
  blog,
  profile,
  initialComments = [],
  initialTotal,
  initialHasMore,
  isDraftPreview = false,
}: BlogDetailViewProps) {
  const readingTime = calculateReadingTime(blog.description);
  const formattedDate = formatDate(blog.createdAt);
  const authorName = profile?.displayName || "Yash Adhiya";

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14 overflow-x-hidden">
      {/* Floating Admin Preview Banner for unpublished drafts */}
      {isDraftPreview && <AdminPreviewBanner blog={blog} />}

      {/* Article Header */}
      <FadeIn direction="up" distance={18} duration={0.48}>
        <header className="w-full text-center px-2 mb-6 sm:mb-8">
          {/* Unified Metadata Row: Category, Date/Draft status, Reading Time */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium text-primary mb-3.5">
            <span className="font-semibold">{blog.category}</span>
            <span className="text-muted-foreground/60">•</span>
            {blog.isPublished ? (
              formattedDate ? (
                <>
                  <time dateTime={blog.createdAt}>Published on {formattedDate}</time>
                  <span className="text-muted-foreground/60">•</span>
                </>
              ) : null
            ) : (
              <>
                <span className="font-semibold text-primary">Draft</span>
                <span className="text-muted-foreground/60">•</span>
              </>
            )}
            <span>{readingTime} min read</span>
            {!isDraftPreview && (
              <>
                <span className="text-muted-foreground/60">•</span>
                <BlogViewCounter
                  blogId={blog._id}
                  initialViews={blog.views ?? 0}
                  isDraftPreview={isDraftPreview}
                />
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground leading-tight sm:leading-[1.18] tracking-tight text-balance">
            {blog.title}
          </h1>

          {/* Subtitle */}
          {blog.subTitle ? (
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed text-balance">
              {blog.subTitle}
            </p>
          ) : null}

          {/* Author Badge */}
          <div className="mt-5 inline-flex items-center gap-1 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-xs sm:text-sm font-medium text-primary">
            <span>By</span>
            <span className="font-semibold">{authorName}</span>
          </div>
        </header>

        {/* Hero Image / Carousel Banner - 16:9 Aspect Ratio */}
        <div className="w-full my-6 sm:my-10">
          {blog.useCarousel && blog.images && blog.images.length > 0 ? (
            <BlogHeroCarousel images={blog.images} title={blog.title} />
          ) : (
            <div className="relative w-full aspect-video overflow-hidden rounded-2xl sm:rounded-3xl border border-border/80 shadow-xl shadow-primary/5 bg-muted">
              {blog.image ? (
                <Image
                  src={blog.image}
                  alt={blog.title}
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                  unoptimized={blog.image.startsWith("http://localhost") || blog.image.startsWith("data:")}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-card text-primary font-bold text-xl">
                  {blog.category}
                </div>
              )}
            </div>
          )}
        </div>
      </FadeIn>

      {/* Content Container - Full Width matching Navbar and Footer */}
      <div className="w-full">
        {/* Top Article Utility Strip: Compact PDF Attachment & Google Preferred Source */}
        <div
          className={`mb-6 sm:mb-8 pb-5 border-b border-border/60 flex flex-col sm:flex-row sm:items-center gap-3 ${
            blog.pdf && blog.pdf.name ? "sm:justify-between" : "sm:justify-end"
          }`}
        >
          {blog.pdf && blog.pdf.name && (
            <a
              href={`${api.baseURL}/blog/${blog.slug || blog._id}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              title={`Preview ${blog.pdf.name}`}
              className="group w-full sm:w-auto h-[40px] inline-flex items-center justify-between gap-3 px-3 bg-card/80 border border-border/80 hover:border-primary/50 rounded-xl transition-all duration-200 sm:max-w-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 bg-red-500/10 text-red-500 rounded-lg shrink-0 group-hover:bg-red-500 group-hover:text-white transition-colors">
                  <RiFilePdf2Line className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-foreground truncate max-w-[200px] sm:max-w-[220px] group-hover:text-primary transition-colors">
                  {blog.pdf.name}
                </span>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-85 group-hover:opacity-100 transition-opacity">
                <span>Preview</span>
                <RiExternalLinkLine className="w-3.5 h-3.5" />
              </span>
            </a>
          )}

          <a
            href="https://www.google.com/preferences/source?q=traderscommunity.in"
            target="_blank"
            rel="noopener noreferrer"
            title="Add Traders Community as a preferred source on Google"
            className="self-center sm:self-auto h-[48px] inline-flex items-center transition-transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none rounded-xl shrink-0"
          >
            <img
              src="/google_light.png"
              alt="Add Traders Community as a preferred source on Google"
              className="google-badge-light h-[46px] w-auto object-contain cursor-pointer"
            />
            <img
              src="/google_dark.png"
              alt="Add Traders Community as a preferred source on Google"
              className="google-badge-dark h-[46px] w-auto object-contain cursor-pointer"
            />
          </a>
        </div>

        {/* Main Rich-Text Content with Table & Media Overflow Containment */}
        <ArticleRenderer html={blog.description} />

        {/* Attachments (PDF) */}
        {blog.pdf && blog.pdf.name && (
          <PdfAttachment
            blogIdOrSlug={blog.slug || blog._id}
            pdf={blog.pdf}
          />
        )}

        {/* Social Sharing */}
        <SocialShare
          title={blog.title}
          subTitle={blog.subTitle}
        />

        {/* Author Bio Card */}
        <AuthorBio profile={profile} />

        {/* Comments & Discussion - Hidden completely on draft previews */}
        {!isDraftPreview && (
          <BlogComments
            blogId={blog._id}
            initialComments={initialComments}
            initialTotal={initialTotal}
            initialHasMore={initialHasMore}
          />
        )}
      </div>
    </div>
  );
}

export default BlogDetailView;

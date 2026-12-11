"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  RiArrowLeftLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiLoader4Line,
} from "@remixicon/react";
import { AddBlogForm, AutoSaveStatus } from "@/components/admin/add-blog-form";
import { ConfirmationModal } from "@/components/admin/confirmation-modal";
import { FadeIn } from "@/components/motion";
import { blogService } from "@/services/blog.service";
import { Blog } from "@/types";

export default function AdminEditBlogPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const blogId = typeof params?.id === "string" ? params.id : "";

  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [showConfirmLeave, setShowConfirmLeave] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>("idle");

  useEffect(() => {
    if (!blogId) {
      setErrorMessage("Invalid blog post ID");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMessage("");

    blogService
      .getBlogById(blogId, false)
      .then((res) => {
        if (cancelled) return;
        if (res.data?.success && res.data.blog) {
          setBlog(res.data.blog);
        } else {
          setErrorMessage(res.data?.message || "Blog post not found");
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load blog post";
        setErrorMessage(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [blogId]);

  const handleBack = () => {
    if (isDirty) {
      setShowConfirmLeave(true);
    } else {
      router.push("/admin/listBlog");
    }
  };

  return (
    <FadeIn duration={0.38} distance={14}>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
          <div className="min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer mb-2"
            >
              <RiArrowLeftLine className="h-4 w-4" />
              <span>Back to Blog Posts</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Edit Blog Post
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground truncate">
              {blog?.title
                ? `Updating: ${blog.title}`
                : "Full page editor with cover thumbnail, categories, attachments, and rich article content."}
            </p>
          </div>

          {autoSaveStatus === "saving" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground self-start sm:self-center shrink-0">
              <RiLoader4Line className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>Saving draft...</span>
            </span>
          )}
          {autoSaveStatus === "saved" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 self-start sm:self-center shrink-0">
              <RiCheckLine className="h-3.5 w-3.5" />
              <span>Auto saved</span>
            </span>
          )}
        </div>

        {/* Main Form Card Container */}
        {loading ? (
          <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-10 sm:p-16 shadow-xs flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <RiLoader4Line className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm font-medium">Loading blog post...</p>
          </div>
        ) : errorMessage || !blog ? (
          <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-8 sm:p-12 shadow-xs flex flex-col items-center justify-center text-center gap-3">
            <RiErrorWarningLine className="h-8 w-8 text-red-500" />
            <p className="text-sm font-semibold text-foreground">
              {errorMessage || "Blog post not found"}
            </p>
            <button
              type="button"
              onClick={() => router.push("/admin/listBlog")}
              className="mt-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Return to Blog Posts
            </button>
          </div>
        ) : (
          <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 sm:p-6 md:p-8 shadow-xs">
            <AddBlogForm
              initialData={blog}
              isEdit={true}
              onSuccess={() => {
                router.push("/admin/listBlog");
              }}
              onCancel={handleBack}
              onDirtyChange={setIsDirty}
              onAutoSaveStatusChange={setAutoSaveStatus}
            />
          </div>
        )}

        {/* Discard Confirmation Dialog */}
        <ConfirmationModal
          isOpen={showConfirmLeave}
          title="Discard unsaved changes?"
          description="You have unsaved changes in this post. Leaving this page will discard your current progress."
          confirmText="Discard & Leave"
          cancelText="Stay on Page"
          confirmVariant="warning"
          onConfirm={() => {
            setShowConfirmLeave(false);
            router.push("/admin/listBlog");
          }}
          onCancel={() => setShowConfirmLeave(false)}
        />
      </div>
    </FadeIn>
  );
}

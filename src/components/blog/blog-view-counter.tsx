"use client";

import React, { useEffect, useRef, useState } from "react";
import { RiEyeLine } from "@remixicon/react";
import { blogService } from "@/services/blog.service";

interface BlogViewCounterProps {
  blogId: string;
  initialViews?: number;
  isDraftPreview?: boolean;
}

export function BlogViewCounter({
  blogId,
  initialViews = 0,
  isDraftPreview = false,
}: BlogViewCounterProps) {
  const [views, setViews] = useState<number>(initialViews);
  const hasIncrementedRef = useRef(false);

  useEffect(() => {
    setViews(initialViews);
  }, [initialViews]);

  useEffect(() => {
    if (isDraftPreview || !blogId || hasIncrementedRef.current) return;
    hasIncrementedRef.current = true;

    const storageKey = `viewed_blog_${blogId}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      // Ignore storage access errors in restricted contexts
    }

    blogService
      .incrementView(blogId)
      .then((res) => {
        if (res.data?.success && typeof res.data.views === "number") {
          setViews(res.data.views);
          try {
            sessionStorage.setItem(storageKey, "1");
          } catch {
            // Ignore storage access errors
          }
        }
      })
      .catch(() => {
        // Non-critical telemetry; fail silently
      });
  }, [blogId, isDraftPreview]);

  return (
    <span className="inline-flex items-center gap-1">
      <RiEyeLine className="w-3.5 h-3.5" aria-hidden="true" />
      <span>
        {views.toLocaleString("en-IN")} {views === 1 ? "view" : "views"}
      </span>
    </span>
  );
}

export default BlogViewCounter;

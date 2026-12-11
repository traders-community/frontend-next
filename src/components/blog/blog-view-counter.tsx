"use client";

import React, { useEffect, useRef, useState } from "react";
import { blogService } from "@/services/blog.service";
import { ViewCount } from "@/components/blog/view-count";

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

  return <ViewCount count={views} showLabel />;
}

export default BlogViewCounter;

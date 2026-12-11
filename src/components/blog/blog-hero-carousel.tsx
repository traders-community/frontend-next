"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "@remixicon/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface BlogHeroCarouselProps {
  images: string[];
  title: string;
}

export function BlogHeroCarousel({ images, title }: BlogHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const total = images.length;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  // Native touch swipe (reliable on iOS/Android alongside vertical page scroll)
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    suppressClickRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      suppressClickRef.current = true;
    }

    if (total > 1 && Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Mouse drag swipe on desktop
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    suppressClickRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      suppressClickRef.current = true;
    }

    if (total > 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (total <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <PhotoProvider speed={() => 300} maskOpacity={0.85}>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} image gallery`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="w-full space-y-3 select-none focus:outline-none"
      >
        {/* Clean 16:9 Image Viewport (zero overlaid arrows covering image content) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onClickCapture={(e) => {
            if (suppressClickRef.current) {
              e.stopPropagation();
              suppressClickRef.current = false;
            }
          }}
          className="relative w-full aspect-video overflow-hidden rounded-2xl sm:rounded-3xl border border-border/80 shadow-xl shadow-primary/5 bg-muted touch-pan-y group"
        >
          {/* Sliding Track */}
          <motion.div
            animate={{ x: `-${activeIndex * 100}%` }}
            transition={{ duration: 0.34, ease: EASE.outCubic }}
            className="flex h-full w-full"
          >
            {images.map((src, idx) => (
              <div key={`${src}-${idx}`} className="relative h-full w-full shrink-0">
                <PhotoView src={src}>
                  <div className="relative h-full w-full cursor-zoom-in">
                    <Image
                      src={src}
                      alt={`${title} — image ${idx + 1} of ${total}`}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1280px) 100vw, 1280px"
                      className="object-cover pointer-events-none"
                      unoptimized={src.startsWith("http://localhost") || src.startsWith("data:")}
                    />
                  </div>
                </PhotoView>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Clean Controls Bar Below Image */}
        {total > 1 && (
          <div className="flex items-center justify-between gap-3 px-1">
            {/* Left: Slide Counter */}
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {activeIndex + 1} / {total}
            </span>

            {/* Center: Dot Indicators */}
            <div className="flex items-center gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to image ${idx + 1}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className={cn(
                    "h-2 rounded-full transition-all cursor-pointer",
                    idx === activeIndex
                      ? "w-5 bg-primary"
                      : "w-2 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                  )}
                />
              ))}
            </div>

            {/* Right: Navigation Arrows */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="inline-flex h-8 w-8 rounded-full border border-border/80 bg-card hover:border-primary hover:text-primary text-foreground items-center justify-center transition-colors cursor-pointer active:scale-95"
              >
                <RiArrowLeftSLine className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="inline-flex h-8 w-8 rounded-full border border-border/80 bg-card hover:border-primary hover:text-primary text-foreground items-center justify-center transition-colors cursor-pointer active:scale-95"
              >
                <RiArrowRightSLine className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </PhotoProvider>
  );
}

export default BlogHeroCarousel;

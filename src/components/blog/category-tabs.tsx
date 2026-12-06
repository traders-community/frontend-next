"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";

interface CategoryTabsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function CategoryTabsSkeleton({ className = "" }: { className?: string }) {
  return (
    <nav
      aria-label="Loading categories"
      className={cn(
        "w-full overflow-x-auto no-scrollbar py-3 px-2 sm:px-4",
        className
      )}
    >
      <div className="flex items-center gap-2.5 sm:gap-3.5 flex-nowrap w-max mx-auto px-1 animate-pulse">
        {[48, 128, 140, 110, 96, 76, 56].map((width, idx) => (
          <div
            key={idx}
            className="shrink-0 min-h-10 rounded-full bg-muted/60 border border-border/40"
            style={{ width: `${width}px` }}
          />
        ))}
      </div>
    </nav>
  );
}

export function CategoryTabs({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading = false,
  className = "",
}: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(el);
    window.addEventListener("resize", updateScrollState);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [categories, updateScrollState]);

  const scrollByDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = Math.max(200, el.clientWidth * 0.6);
    el.scrollBy({
      left: direction === "left" ? -offset : offset,
      behavior: "smooth",
    });
  };

  if ((isLoading && (!categories || categories.length === 0)) || (!categories || categories.length === 0)) {
    return <CategoryTabsSkeleton className={className} />;
  }

  // Smooth fade mask on whichever edge(s) have more items to scroll
  const maskImage =
    canScrollLeft && canScrollRight
      ? "linear-gradient(to right, transparent, black 28px, black calc(100% - 28px), transparent)"
      : canScrollLeft
      ? "linear-gradient(to right, transparent, black 28px, black 100%)"
      : canScrollRight
      ? "linear-gradient(to right, black 0%, black calc(100% - 28px), transparent)"
      : undefined;

  return (
    <nav
      aria-label="Article categories"
      className={cn("w-full flex items-center gap-2 py-2", className)}
    >
      {/* Left Scroll Button (desktop/tablet only — keeps full width on mobile) */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll categories left"
          className="hidden sm:flex shrink-0 h-10 w-10 rounded-full border border-primary/40 hover:border-primary bg-card/50 backdrop-blur-xs text-foreground hover:text-primary hover:bg-primary/10 shadow-xs items-center justify-center transition-all cursor-pointer active:scale-95"
        >
          <RiArrowLeftSLine className="h-5 w-5" />
        </button>
      )}

      {/* Scrollable Pills Container */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        style={
          maskImage
            ? { WebkitMaskImage: maskImage, maskImage }
            : undefined
        }
        className="flex-1 min-w-0 overflow-x-auto no-scrollbar py-1.5"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 flex-nowrap w-max mx-auto px-1">
          {categories.map((category) => {
            const isActive = selectedCategory === category;

            return (
              <motion.button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.12, ease: EASE.outCubic }}
                onClick={() => onSelectCategory(category)}
                className={cn(
                  "shrink-0 min-h-10 px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors duration-150 border select-none cursor-pointer inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  isActive
                    ? "bg-primary border-primary text-black font-semibold shadow-md shadow-primary/25"
                    : "border-primary/40 text-foreground hover:border-primary hover:bg-primary/10 hover:text-primary bg-card/35 backdrop-blur-xs"
                )}
              >
                {category}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Right Scroll Button (desktop/tablet only — keeps full width on mobile) */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label="Scroll categories right"
          className="hidden sm:flex shrink-0 h-10 w-10 rounded-full border border-primary/40 hover:border-primary bg-card/50 backdrop-blur-xs text-foreground hover:text-primary hover:bg-primary/10 shadow-xs items-center justify-center transition-all cursor-pointer active:scale-95"
        >
          <RiArrowRightSLine className="h-5 w-5" />
        </button>
      )}
    </nav>
  );
}

export default CategoryTabs;

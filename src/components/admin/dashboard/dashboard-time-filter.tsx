"use client";

import React, { useState, useRef, useEffect } from "react";
import { DashboardPeriod, DashboardCustomRange } from "@/types";
import { cn } from "@/lib/utils";
import { RiCalendarLine, RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import { motion, AnimatePresence } from "motion/react";
import { dropdownMenuVariants } from "@/lib/motion";

interface DashboardTimeFilterProps {
  value: DashboardPeriod;
  customRange?: DashboardCustomRange;
  onChange: (period: DashboardPeriod, customRange?: DashboardCustomRange) => void;
  disabled?: boolean;
}

const PERIOD_OPTIONS: { value: DashboardPeriod; shortLabel: string; fullLabel: string }[] = [
  { value: "today", shortLabel: "Today", fullLabel: "Today" },
  { value: "7d", shortLabel: "7D", fullLabel: "Last 7 Days" },
  { value: "30d", shortLabel: "30D", fullLabel: "Last 30 Days" },
  { value: "90d", shortLabel: "90D", fullLabel: "Last 90 Days" },
  { value: "12m", shortLabel: "12M", fullLabel: "Last 12 Months" },
  { value: "all", shortLabel: "All", fullLabel: "All Time" },
  { value: "custom", shortLabel: "Custom", fullLabel: "Custom Range" },
];

const toInputDate = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatShortRange = (range?: DashboardCustomRange) => {
  if (!range?.startDate || !range?.endDate) return null;
  const fmt = (raw: string) => {
    const d = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };
  return `${fmt(range.startDate)} – ${fmt(range.endDate)}`;
};

export function DashboardTimeFilter({
  value,
  customRange,
  onChange,
  disabled = false,
}: DashboardTimeFilterProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);

  const [todayStr] = useState(() => toInputDate(new Date()));
  const [defaultStartStr] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return toInputDate(d);
  });

  const [draftStart, setDraftStart] = useState(() => customRange?.startDate || defaultStartStr);
  const [draftEnd, setDraftEnd] = useState(() => customRange?.endDate || todayStr);
  const [rangeError, setRangeError] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  // Close popovers on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen && !customOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setCustomOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setCustomOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen, customOpen]);

  const openCustomPicker = () => {
    setDraftStart(customRange?.startDate || defaultStartStr);
    setDraftEnd(customRange?.endDate || todayStr);
    setRangeError("");
    setDropdownOpen(false);
    setCustomOpen(true);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftStart || !draftEnd) {
      setRangeError("Both start and end dates are required.");
      return;
    }
    if (draftStart > draftEnd) {
      setRangeError("Start date cannot be after end date.");
      return;
    }
    setRangeError("");
    setCustomOpen(false);
    onChange("custom", { startDate: draftStart, endDate: draftEnd });
  };

  const customLabel = formatShortRange(customRange);
  const currentOption =
    PERIOD_OPTIONS.find((o) => o.value === value) || PERIOD_OPTIONS[2];
  const mobileLabel =
    value === "custom" && customLabel ? customLabel : currentOption.fullLabel;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* 1. Mobile & Small Laptop Dropdown View (< xl breakpoint) */}
      <div className="relative xl:hidden">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setCustomOpen(false);
            setDropdownOpen((prev) => !prev);
          }}
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold select-none",
            "bg-card hover:bg-surface border border-border/70 text-foreground",
            "shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          )}
          aria-expanded={dropdownOpen}
          aria-haspopup="listbox"
          aria-label="Filter by time period"
        >
          <RiCalendarLine className="size-3.5 text-muted-foreground shrink-0" />
          <span className="truncate max-w-[135px] sm:max-w-none">{mobileLabel}</span>
          <RiArrowDownSLine
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-200 shrink-0",
              dropdownOpen && "rotate-180"
            )}
          />
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              variants={dropdownMenuVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              role="listbox"
              className={cn(
                "absolute right-0 top-full mt-2 w-52 rounded-xl border border-border/80",
                "bg-card p-1 shadow-xl z-50 overflow-hidden"
              )}
            >
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50">
                Select Time Period
              </div>
              <div className="py-1">
                {PERIOD_OPTIONS.map((opt) => {
                  const isSelected = value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        if (opt.value === "custom") {
                          openCustomPicker();
                          return;
                        }
                        onChange(opt.value);
                        setDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer",
                        isSelected
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-foreground hover:bg-surface"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="truncate">{opt.fullLabel}</span>
                        {opt.value !== "custom" && (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            ({opt.shortLabel})
                          </span>
                        )}
                      </div>
                      {isSelected && <RiCheckLine className="size-3.5 text-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Large Desktop Pill Buttons View (>= xl breakpoint) */}
      <div
        role="tablist"
        aria-label="Dashboard time period filter"
        className={cn(
          "hidden xl:inline-flex items-center gap-1 p-1 rounded-xl",
          "bg-muted/70 dark:bg-muted/40 border border-border/60",
          "shadow-xs transition-colors"
        )}
      >
        {PERIOD_OPTIONS.map((opt) => {
          const isActive = value === opt.value;
          const label =
            opt.value === "custom" && isActive && customLabel
              ? customLabel
              : opt.shortLabel;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={disabled}
              onClick={() => {
                if (opt.value === "custom") {
                  if (customOpen) {
                    setCustomOpen(false);
                  } else {
                    openCustomPicker();
                  }
                  return;
                }
                setCustomOpen(false);
                onChange(opt.value);
              }}
              className={cn(
                "relative inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold tracking-tight transition-all",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                "disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer",
                isActive
                  ? "bg-card text-foreground shadow-xs border border-border/80"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {opt.value === "custom" && (
                <RiCalendarLine className="size-3.5 text-muted-foreground shrink-0" />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Custom Start / End Date Range Popover */}
      <AnimatePresence>
        {customOpen && (
          <motion.form
            onSubmit={handleApplyCustom}
            variants={dropdownMenuVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={cn(
              "absolute right-0 top-full mt-2 w-72 rounded-xl border border-border/80",
              "bg-card p-3.5 shadow-xl z-50 space-y-3"
            )}
          >
            <div className="flex items-center justify-between border-b border-border/50 pb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Custom Date Range
              </span>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={draftStart}
                  max={draftEnd || todayStr}
                  onChange={(e) => {
                    setDraftStart(e.target.value);
                    setRangeError("");
                  }}
                  required
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border/80 bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={draftEnd}
                  min={draftStart || undefined}
                  max={todayStr}
                  onChange={(e) => {
                    setDraftEnd(e.target.value);
                    setRangeError("");
                  }}
                  required
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border/80 bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            {rangeError && (
              <p className="text-[11px] font-medium text-red-500">{rangeError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-border/50">
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border/70 bg-surface text-foreground hover:bg-surface-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={disabled}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover cursor-pointer disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

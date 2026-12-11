"use client";

import React, { useState, useRef, useEffect } from "react";
import { RiArrowDownSLine, RiCheckLine, RiAddLine, RiCloseLine, RiLoader4Line } from "@remixicon/react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface AdminSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (SelectOption | string)[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onCreateOption?: (name: string) => Promise<void>;
  createLabel?: string;
  createPlaceholder?: string;
}

export function AdminSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  disabled = false,
  className,
  onCreateOption,
  createLabel = "Add Category",
  createPlaceholder = "New category name...",
}: AdminSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newOptionName, setNewOptionName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Normalize options to SelectOption objects
  const normalizedOptions: SelectOption[] = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setIsAdding(false);
      setNewOptionName("");
    }
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleCreate = async () => {
    const trimmed = newOptionName.trim();
    if (!trimmed || !onCreateOption || isCreating) return;
    try {
      setIsCreating(true);
      await onCreateOption(trimmed);
      setNewOptionName("");
      setIsAdding(false);
      setIsOpen(false);
    } catch {
      // Caller handles error toast; keep input open so user can edit
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          "w-full px-3.5 py-2.5 text-sm font-medium rounded-xl text-foreground text-left",
          "bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border",
          "flex items-center justify-between gap-2 transition-all cursor-pointer shadow-2xs select-none",
          "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
          isOpen && "ring-2 ring-primary/20 border-primary",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">
          {selectedOption ? (
            <span className="flex items-center gap-2">
              {selectedOption.icon && (
                <selectedOption.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <span>{selectedOption.label}</span>
            </span>
          ) : (
            <span className="text-muted-foreground/50 font-normal">
              {placeholder}
            </span>
          )}
        </span>

        {/* Custom Chevron Arrow */}
        <RiArrowDownSLine
          className={cn(
            "h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200",
            isOpen && "rotate-180 text-foreground"
          )}
        />
      </button>

      {/* Custom Theme-Aware Floating Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-xl bg-card border border-border/80 dark:border-admin-field-border-strong shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100"
        >
          <div className="p-1.5 space-y-0.5 max-h-52 overflow-y-auto">
            {normalizedOptions.length === 0 ? (
              <div className="p-3 text-xs text-muted-foreground text-center">
                No options available
              </div>
            ) : (
              normalizedOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "w-full px-3 py-2 text-xs sm:text-sm font-medium rounded-lg text-left transition-colors cursor-pointer",
                      "flex items-center justify-between gap-2",
                      isSelected
                        ? "bg-primary/15 text-primary font-semibold"
                        : "text-foreground hover:bg-neutral-100 dark:hover:bg-surface-hover"
                    )}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {opt.icon && (
                        <opt.icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isSelected ? "text-primary" : "text-muted-foreground"
                          )}
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>

                    {isSelected && (
                      <RiCheckLine className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {onCreateOption && (
            <div className="border-t border-border/70 dark:border-admin-field-border p-1.5 bg-card">
              {isAdding ? (
                <div className="flex items-center gap-1.5 w-full">
                  <input
                    type="text"
                    value={newOptionName}
                    onChange={(e) => setNewOptionName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCreate();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsAdding(false);
                        setNewOptionName("");
                      }
                    }}
                    placeholder={createPlaceholder}
                    disabled={isCreating}
                    autoFocus
                    className="min-w-0 flex-1 px-2.5 py-1.5 text-xs sm:text-sm rounded-lg bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={handleCreate}
                    disabled={isCreating || !newOptionName.trim()}
                    className="shrink-0 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isCreating ? (
                      <RiLoader4Line className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <span>Add</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setNewOptionName("");
                    }}
                    disabled={isCreating}
                    aria-label="Cancel"
                    className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-neutral-100 dark:hover:bg-surface-hover transition-colors cursor-pointer"
                  >
                    <RiCloseLine className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAdding(true)}
                  className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg text-primary hover:bg-primary/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RiAddLine className="h-4 w-4 shrink-0" />
                  <span>{createLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminSelect;

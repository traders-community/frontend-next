"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import {
  RiImageAddLine,
  RiFilePdfLine,
  RiDeleteBinLine,
  RiCheckLine,
  RiCloseLine,
  RiLoader4Line,
  RiEyeLine,
} from "@remixicon/react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { categoryService } from "@/services/category.service";
import { blogService } from "@/services/blog.service";
import { Blog, Category } from "@/types";
import { QuillEditor } from "@/components/admin/quill-editor";
import { AdminSelect } from "@/components/admin/admin-select";
import {
  CarouselImageManager,
  CarouselImageItem,
} from "@/components/admin/carousel-image-manager";
import { sanitizeHtml } from "@/lib/sanitize-html";

export type AutoSaveStatus = "idle" | "saving" | "saved";

export interface AddBlogFormProps {
  initialData?: Partial<Blog>;
  isEdit?: boolean;
  onSuccess?: (blog?: Blog) => void;
  onCancel?: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
  onAutoSaveStatusChange?: (status: AutoSaveStatus) => void;
}

type SlugStatus = "idle" | "checking" | "available" | "taken" | "error";

export function AddBlogForm({
  initialData,
  isEdit = false,
  onSuccess,
  onCancel,
  onDirtyChange,
  onAutoSaveStatusChange,
}: AddBlogFormProps) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const [slugMessage, setSlugMessage] = useState("");
  const [subTitle, setSubTitle] = useState(initialData?.subTitle || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [isPublished, setIsPublished] = useState(initialData?.isPublished ?? false);
  const [categories, setCategories] = useState<Category[]>([]);

  // Files & Attachments
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(initialData?.image || "");
  const [useCarousel, setUseCarousel] = useState<boolean>(Boolean(initialData?.useCarousel));
  const [carouselItems, setCarouselItems] = useState<CarouselImageItem[]>(() => {
    const urls =
      initialData?.images && initialData.images.length > 0
        ? initialData.images
        : initialData?.image
        ? [initialData.image]
        : [];
    return urls.map((url, idx) => ({
      id: `existing_${idx}_${url.slice(-12)}`,
      previewUrl: url,
      existingUrl: url,
    }));
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string>(
    initialData?.pdf?.name || ""
  );
  const [removePdf, setRemovePdf] = useState(false);

  // Statuses
  const [isSaving, setIsSaving] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [draftBlogId, setDraftBlogId] = useState<string | null>(initialData?._id || null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | number | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const slugDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedBadgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync state if initialData changes
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setSlug(initialData.slug || "");
      setSlugStatus("idle");
      setSlugMessage("");
      setSubTitle(initialData.subTitle || "");
      setCategory(initialData.category || "");
      setDescription(initialData.description || "");
      setIsPublished(initialData.isPublished ?? false);
      setImagePreview(initialData.image || "");
      setUseCarousel(Boolean(initialData.useCarousel));
      const urls =
        initialData.images && initialData.images.length > 0
          ? initialData.images
          : initialData.image
          ? [initialData.image]
          : [];
      setCarouselItems(
        urls.map((url, idx) => ({
          id: `existing_${idx}_${url.slice(-12)}`,
          previewUrl: url,
          existingUrl: url,
        }))
      );
      setPdfFileName(initialData.pdf?.name || "");
      setRemovePdf(false);
      setImageFile(null);
      setPdfFile(null);
      setDraftBlogId(initialData._id || null);
      setLastAutoSavedAt(null);
    }
  }, [initialData]);

  // Debounced slug availability check (edit mode only)
  const checkSlug = useCallback(
    (value: string) => {
      if (!isEdit || !initialData?._id) return;
      if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);

      if (value === (initialData?.slug || "")) {
        setSlugStatus("idle");
        setSlugMessage("");
        return;
      }

      if (!value.trim()) {
        setSlugStatus("error");
        setSlugMessage("Slug cannot be empty");
        return;
      }

      setSlugStatus("checking");
      setSlugMessage("");

      slugDebounceRef.current = setTimeout(async () => {
        try {
          const res = await blogService.checkSlugAvailability(value, initialData._id);
          if (res.data?.success) {
            if (res.data.available) {
              setSlugStatus("available");
              setSlugMessage(res.data.normalized ? `Will be saved as: ${res.data.normalized}` : "Slug is available");
            } else {
              setSlugStatus("taken");
              setSlugMessage("This slug is already used by another post");
            }
          } else {
            setSlugStatus("error");
            setSlugMessage(res.data?.message || "Could not check availability");
          }
        } catch {
          setSlugStatus("error");
          setSlugMessage("Could not check slug availability");
        }
      }, 500);
    },
    [isEdit, initialData?._id, initialData?.slug]
  );

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSlug(val);
    checkSlug(val);
  };

  // Dirty state tracker
  useEffect(() => {
    const initialTitle = initialData?.title || "";
    const initialSlug = initialData?.slug || "";
    const initialSubTitle = initialData?.subTitle || "";
    const initialCategory = initialData?.category || "";
    const initialDesc = initialData?.description || "";
    const initialPublished = initialData?.isPublished ?? false;
    const initialUseCarousel = Boolean(initialData?.useCarousel);
    const initialImages = initialData?.images || [];

    const carouselChanged =
      useCarousel !== initialUseCarousel ||
      (useCarousel &&
        (carouselItems.length !== initialImages.length ||
          carouselItems.some(
            (item, idx) => Boolean(item.file) || item.existingUrl !== initialImages[idx]
          )));

    const hasChanged = initialData
      ? title !== initialTitle ||
        slug !== initialSlug ||
        subTitle !== initialSubTitle ||
        (Boolean(category) && category !== initialCategory) ||
        description !== initialDesc ||
        isPublished !== initialPublished ||
        Boolean(imageFile) ||
        carouselChanged ||
        Boolean(pdfFile) ||
        removePdf
      : Boolean(
          title.trim() ||
            subTitle.trim() ||
            description.trim() ||
            imageFile ||
            carouselItems.length > 0 ||
            useCarousel ||
            pdfFile
        );

    onDirtyChange?.(hasChanged);
  }, [
    title,
    slug,
    subTitle,
    category,
    description,
    isPublished,
    imageFile,
    useCarousel,
    carouselItems,
    pdfFile,
    removePdf,
    initialData,
    onDirtyChange,
  ]);

  // 5-second idle DB auto-save for unpublished drafts
  useEffect(() => {
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    // Never auto-save over published posts or while a manual submit is in progress
    if (isPublished || isSaving) return;

    const initialTitle = initialData?.title || "";
    const initialSubTitle = initialData?.subTitle || "";
    const initialCategory = initialData?.category || "";
    const initialDesc = initialData?.description || "";

    const hasTextChanges = initialData
      ? title !== initialTitle ||
        subTitle !== initialSubTitle ||
        (Boolean(category) && category !== initialCategory) ||
        description !== initialDesc
      : Boolean(title.trim() || subTitle.trim() || description.trim());

    if (!hasTextChanges) return;

    autosaveTimerRef.current = setTimeout(async () => {
      try {
        setIsAutoSaving(true);
        onAutoSaveStatusChange?.("saving");
        if (savedBadgeTimerRef.current) clearTimeout(savedBadgeTimerRef.current);

        const res = await blogService.autosaveDraft({
          id: draftBlogId || undefined,
          title,
          subTitle,
          description,
          category,
        });
        if (res.data?.success && res.data.blogId) {
          setDraftBlogId(res.data.blogId);
          setLastAutoSavedAt(res.data.savedAt || Date.now());
          if (!slug && res.data.slug) setSlug(res.data.slug);
          onAutoSaveStatusChange?.("saved");
          savedBadgeTimerRef.current = setTimeout(() => {
            onAutoSaveStatusChange?.("idle");
          }, 5000);
        } else {
          onAutoSaveStatusChange?.("idle");
        }
      } catch {
        onAutoSaveStatusChange?.("idle");
      } finally {
        setIsAutoSaving(false);
      }
    }, 5000);

    const renderPdfAttachment = () => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
        PDF Attachment (Optional)
      </label>

      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf"
        onChange={handlePdfChange}
        className="hidden"
      />

      {pdfFileName && !removePdf ? (
        <div className="aspect-video w-full rounded-2xl border border-border/80 dark:border-admin-field-border-strong bg-neutral-50 dark:bg-admin-field p-4 flex flex-col items-center justify-center text-center gap-2">
          <RiFilePdfLine className="h-10 w-10 text-red-500" />
          <p className="text-xs font-semibold text-foreground truncate max-w-[200px]">
            {pdfFileName}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => {
                if (pdfFile) {
                  window.open(URL.createObjectURL(pdfFile), "_blank", "noopener,noreferrer");
                } else if (initialData?._id) {
                  const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
                  window.open(`${base}/blog/${initialData._id}/pdf`, "_blank", "noopener,noreferrer");
                }
              }}
              className="text-xs text-primary font-medium hover:underline cursor-pointer"
            >
              Preview
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => pdfInputRef.current?.click()}
              className="text-xs text-foreground font-medium hover:underline cursor-pointer"
            >
              Replace
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setPdfFileName("");
                setRemovePdf(true);
              }}
              className="text-xs text-red-500 font-medium hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="aspect-video w-full rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <RiFilePdfLine className="h-8 w-8 text-red-400" />
          <span className="text-xs font-semibold">Attach PDF Resource</span>
          <span className="text-[11px] text-muted-foreground">Optional cheat sheet / document</span>
        </button>
      )}
    </div>
  );

  return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [
    draftBlogId,
    title,
    subTitle,
    category,
    description,
    isPublished,
    isSaving,
    initialData,
    slug,
    onAutoSaveStatusChange,
  ]);

  useEffect(() => {
    const renderPdfAttachment = () => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
        PDF Attachment (Optional)
      </label>

      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf"
        onChange={handlePdfChange}
        className="hidden"
      />

      {pdfFileName && !removePdf ? (
        <div className="aspect-video w-full rounded-2xl border border-border/80 dark:border-admin-field-border-strong bg-neutral-50 dark:bg-admin-field p-4 flex flex-col items-center justify-center text-center gap-2">
          <RiFilePdfLine className="h-10 w-10 text-red-500" />
          <p className="text-xs font-semibold text-foreground truncate max-w-[200px]">
            {pdfFileName}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => {
                if (pdfFile) {
                  window.open(URL.createObjectURL(pdfFile), "_blank", "noopener,noreferrer");
                } else if (initialData?._id) {
                  const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
                  window.open(`${base}/blog/${initialData._id}/pdf`, "_blank", "noopener,noreferrer");
                }
              }}
              className="text-xs text-primary font-medium hover:underline cursor-pointer"
            >
              Preview
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => pdfInputRef.current?.click()}
              className="text-xs text-foreground font-medium hover:underline cursor-pointer"
            >
              Replace
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setPdfFileName("");
                setRemovePdf(true);
              }}
              className="text-xs text-red-500 font-medium hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="aspect-video w-full rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <RiFilePdfLine className="h-8 w-8 text-red-400" />
          <span className="text-xs font-semibold">Attach PDF Resource</span>
          <span className="text-[11px] text-muted-foreground">Optional cheat sheet / document</span>
        </button>
      )}
    </div>
  );

  return () => {
      if (savedBadgeTimerRef.current) clearTimeout(savedBadgeTimerRef.current);
    };
  }, []);

  // Fetch Public Categories
  useEffect(() => {
    categoryService
      .getPublicCategories()
      .then((res) => {
        if (res.data?.categories && res.data.categories.length > 0) {
          setCategories(res.data.categories);
          if (!category) {
            setCategory(res.data.categories[0].name);
          }
        }
      })
      .catch(() => {
        toast.error("Failed to load categories");
      })
      .finally(() => {
        setLoadingCategories(false);
      });
  }, [category]);

  // Quick-create category inline from the dropdown and place it last in order
  const handleQuickCreateCategory = async (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;

    const existing = categories.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      setCategory(existing.name);
      toast.info(`Selected existing category "${existing.name}"`);
      return;
    }

    const maxOrder = categories.reduce(
      (max, c) => Math.max(max, typeof c.sortOrder === "number" ? c.sortOrder : 0),
      -1
    );

    try {
      const res = await categoryService.createCategory({
        name: trimmed,
        isActive: true,
        sortOrder: maxOrder + 1,
      });

      if (res.data?.success && res.data.category) {
        const created = res.data.category;
        setCategories((prev) => [...prev, created]);
        setCategory(created.name);
        toast.success(`Category "${created.name}" created`);
      } else {
        const msg = res.data?.message || "Failed to create category";
        toast.error(msg);
        throw new Error(msg);
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Failed to create category");
      throw error;
    }
  };

  // Image Selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file (PNG, JPG, WEBP)");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // PDF Selection
  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("Please upload a valid PDF document");
        return;
      }
      setPdfFile(file);
      setPdfFileName(file.name);
      setRemovePdf(false);
    }
  };

  // Slug status icon helper
  const slugStatusIcon = () => {
    if (slugStatus === "checking") return <RiLoader4Line className="h-3.5 w-3.5 animate-spin text-muted-foreground" />;
    if (slugStatus === "available") return <RiCheckLine className="h-3.5 w-3.5 text-emerald-500" />;
    if (slugStatus === "taken" || slugStatus === "error") return <RiCloseLine className="h-3.5 w-3.5 text-red-500" />;
    return null;
  };

  const slugMessageColor =
    slugStatus === "available" ? "text-emerald-500"
    : (slugStatus === "taken" || slugStatus === "error") ? "text-red-500"
    : "text-muted-foreground";

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!category) {
      toast.error("Please select a category");
      return;
    }

    // Slug validation in edit mode
    if (isEdit) {
      if (!slug.trim()) { toast.error("Slug cannot be empty"); return; }
      if (slugStatus === "taken") { toast.error("Please choose a different slug — this one is already in use"); return; }
      if (slugStatus === "checking") { toast.error("Please wait while we verify the slug availability"); return; }
    }

    // Strip empty HTML like <p><br></p>
    const cleanDescription = sanitizeHtml(description);
    const plainText = cleanDescription.replace(/<[^>]*>/g, "").trim();
    const hasMedia = /<img|<iframe/i.test(cleanDescription);

    if (!plainText && !hasMedia) {
      toast.error("Blog description cannot be empty");
      return;
    }

    const targetBlogId = isEdit ? initialData?._id : draftBlogId;

    if (useCarousel) {
      if (carouselItems.length === 0 && (isPublished || !targetBlogId)) {
        toast.error("Please add at least one image to the carousel");
        return;
      }
    } else if (!imageFile && !imagePreview && (isPublished || !targetBlogId)) {
      toast.error("A thumbnail cover image is required");
      return;
    }

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    try {
      setIsSaving(true);
      const blogPayload: Record<string, unknown> = {
        title: title.trim(),
        subTitle: subTitle.trim(),
        description: cleanDescription,
        category,
        isPublished: Boolean(isPublished),
        removePdf,
        useCarousel,
      };

      // Always include slug when editing so the backend preserves/updates it
      if (isEdit) blogPayload.slug = slug.trim();

      const formData = new FormData();
      if (useCarousel) {
        let newFileIndex = 0;
        const carouselOrder = carouselItems.map((item) => {
          if (item.file) {
            const fieldKey = `carousel_${newFileIndex++}`;
            formData.append(fieldKey, item.file);
            return { type: "new", fieldKey };
          }
          return { type: "existing", url: item.existingUrl || item.previewUrl };
        });
        blogPayload.carouselOrder = carouselOrder;
      } else {
        if (imageFile) {
          formData.append("image", imageFile);
        } else if (imagePreview && /^https?:\/\//i.test(imagePreview)) {
          blogPayload.featuredImageUrl = imagePreview;
        }
      }

      formData.append("blog", JSON.stringify(blogPayload));
      if (pdfFile) formData.append("pdf", pdfFile);

      if (targetBlogId) {
        const res = await blogService.updateBlog(targetBlogId, formData);
        if (res.data?.success) {
          toast.success(res.data.message || (isEdit ? "Blog updated successfully" : "Blog saved successfully"));
          onDirtyChange?.(false);
          onSuccess?.(res.data.blog);
        } else {
          toast.error(res.data?.message || "Failed to update blog");
        }
      } else {
        const res = await blogService.addBlog(formData);
        if (res.data?.success) {
          toast.success(res.data.message || "Blog created successfully");
          onDirtyChange?.(false);
          onSuccess?.(res.data.blog);
        } else {
          toast.error(res.data?.message || "Failed to create blog post");
        }
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Failed to save blog post");
    } finally {
      setIsSaving(false);
    }
  };

  const renderPdfAttachment = () => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
        PDF Attachment (Optional)
      </label>

      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf"
        onChange={handlePdfChange}
        className="hidden"
      />

      {pdfFileName && !removePdf ? (
        <div className="aspect-video w-full rounded-2xl border border-border/80 dark:border-admin-field-border-strong bg-neutral-50 dark:bg-admin-field p-4 flex flex-col items-center justify-center text-center gap-2">
          <RiFilePdfLine className="h-10 w-10 text-red-500" />
          <p className="text-xs font-semibold text-foreground truncate max-w-[200px]">
            {pdfFileName}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => {
                if (pdfFile) {
                  window.open(URL.createObjectURL(pdfFile), "_blank", "noopener,noreferrer");
                } else if (initialData?._id) {
                  const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
                  window.open(`${base}/blog/${initialData._id}/pdf`, "_blank", "noopener,noreferrer");
                }
              }}
              className="text-xs text-primary font-medium hover:underline cursor-pointer"
            >
              Preview
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => pdfInputRef.current?.click()}
              className="text-xs text-foreground font-medium hover:underline cursor-pointer"
            >
              Replace
            </button>
            <span className="text-muted-foreground">•</span>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setPdfFileName("");
                setRemovePdf(true);
              }}
              className="text-xs text-red-500 font-medium hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="aspect-video w-full rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <RiFilePdfLine className="h-8 w-8 text-red-400" />
          <span className="text-xs font-semibold">Attach PDF Resource</span>
          <span className="text-[11px] text-muted-foreground">Optional cheat sheet / document</span>
        </button>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Title, Slug & Subtitle */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Master the Key Levels in Modern Market Structure"
            className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl placeholder:text-muted-foreground/40 dark:placeholder:text-muted-foreground/30 text-foreground shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            required
          />
        </div>

        {/* Slug field — always visible in edit mode (WordPress-style) */}
        {isEdit && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              URL Slug
            </label>
            <div className="relative">
              <input
                type="text"
                value={slug}
                onChange={handleSlugChange}
                placeholder="url-friendly-slug"
                spellCheck={false}
                className={`w-full pl-4 pr-9 py-2.5 text-sm font-mono font-medium bg-neutral-50 dark:bg-admin-field border rounded-xl placeholder:text-muted-foreground/40 dark:placeholder:text-muted-foreground/30 text-foreground shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${
                  slugStatus === "taken" || slugStatus === "error"
                    ? "border-red-500/60 focus:border-red-500"
                    : slugStatus === "available"
                    ? "border-emerald-500/60 focus:border-emerald-500"
                    : "border-border/80 dark:border-admin-field-border focus:border-primary"
                }`}
              />
              {slugStatusIcon() && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  {slugStatusIcon()}
                </span>
              )}
            </div>
            <div className={`mt-1 flex items-center justify-between gap-2 text-[11px] ${slugMessageColor}`}>
              <span>
                {slugMessage || (slug === initialData?.slug ? "Current slug — change only if you want to update the URL" : "")}
              </span>
              {slug && (
                <span className="text-muted-foreground shrink-0 truncate max-w-[220px]">
                  /blog/<span className="font-mono text-foreground">{slug}</span>
                </span>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Subtitle
          </label>
          <input
            type="text"
            value={subTitle}
            onChange={(e) => setSubTitle(e.target.value)}
            placeholder="Brief hook or summary for previews and social share cards"
            className="w-full px-4 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl placeholder:text-muted-foreground/40 dark:placeholder:text-muted-foreground/30 text-foreground shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
      </div>

      {/* 2. Category & Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Category <span className="text-red-500">*</span>
          </label>
          <AdminSelect
            value={category}
            onChange={setCategory}
            disabled={loadingCategories}
            placeholder={loadingCategories ? "Loading categories..." : "Select a category"}
            options={categories.map((cat) => ({
              value: cat.name,
              label: cat.name,
            }))}
            onCreateOption={handleQuickCreateCategory}
            createLabel="Add Category"
            createPlaceholder="Category name..."
          />
        </div>

        {/* Publish Status Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Status
          </label>
          <AdminSelect
            value={isPublished ? "published" : "draft"}
            onChange={(val) => setIsPublished(val === "published")}
            options={[
              { value: "draft", label: "Unpublished (Draft)" },
              { value: "published", label: "Published" },
            ]}
          />
        </div>
      </div>

      {/* 3. Cover Image / Carousel & PDF Attachments */}
      <div className="space-y-4">
        {useCarousel ? (
          <>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Carousel Images {!isEdit && <span className="text-red-500">*</span>}
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <span className="text-xs font-medium text-muted-foreground">
                    Use Image Carousel
                  </span>
                  <input
                    type="checkbox"
                    checked={useCarousel}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setUseCarousel(next);
                      if (!next && carouselItems.length > 0) {
                        const first = carouselItems[0];
                        setImagePreview(first.previewUrl);
                        setImageFile(first.file || null);
                      }
                    }}
                    className="sr-only peer"
                  />
                  <div className="relative w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary shadow-2xs" />
                </label>
              </div>

              <CarouselImageManager
                items={carouselItems}
                onChange={setCarouselItems}
                maxImages={10}
              />
            </div>

            <div className="max-w-sm">{renderPdfAttachment()}</div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Cover Image */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Featured Image {!isEdit && <span className="text-red-500">*</span>}
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Use Carousel
                  </span>
                  <input
                    type="checkbox"
                    checked={useCarousel}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setUseCarousel(next);
                      if (next && carouselItems.length === 0 && imagePreview) {
                        setCarouselItems([
                          {
                            id: `seed_${Date.now()}`,
                            previewUrl: imagePreview,
                            ...(imageFile ? { file: imageFile } : { existingUrl: imagePreview }),
                          },
                        ]);
                      }
                    }}
                    className="sr-only peer"
                  />
                  <div className="relative w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary shadow-2xs" />
                </label>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              {imagePreview ? (
                <PhotoProvider speed={() => 300} maskOpacity={0.85}>
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-border/80 dark:border-admin-field-border-strong group bg-neutral-50 dark:bg-admin-field">
                    <PhotoView src={imagePreview}>
                      <img
                        src={imagePreview}
                        alt="Cover Preview"
                        className="h-full w-full object-cover cursor-zoom-in transition-transform duration-200 group-hover:scale-105"
                      />
                    </PhotoView>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none">
                      <PhotoView src={imagePreview}>
                        <button
                          type="button"
                          className="px-3 py-1.5 text-xs font-semibold bg-white text-black rounded-lg shadow cursor-pointer pointer-events-auto flex items-center gap-1 hover:bg-neutral-100 transition-colors"
                          title="Preview in full screen"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </button>
                      </PhotoView>
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="px-3 py-1.5 text-xs font-semibold bg-white text-black rounded-lg shadow cursor-pointer pointer-events-auto hover:bg-neutral-100 transition-colors"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview("");
                        }}
                        className="p-1.5 text-xs font-semibold bg-red-500 text-white rounded-lg shadow cursor-pointer pointer-events-auto hover:bg-red-600 transition-colors"
                        title="Remove image"
                      >
                        <RiDeleteBinLine className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </PhotoProvider>
              ) : (
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="aspect-video w-full rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RiImageAddLine className="h-8 w-8 text-primary" />
                  <span className="text-xs font-semibold">Upload Featured Image</span>
                  <span className="text-[11px] text-muted-foreground">PNG, JPG, WebP</span>
                </button>
              )}
            </div>

            {renderPdfAttachment()}
          </div>
        )}
      </div>

      {/* 4. Rich Article Content with Quill WYSIWYG */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
          Content <span className="text-red-500">*</span>
        </label>
        <QuillEditor
          value={description}
          onChange={setDescription}
          placeholder="Compose your article with full headings, lists, formatting, links, and images..."
        />
      </div>

      {/* 5. Footer Buttons */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border/60">
        <div className="text-[11px] text-muted-foreground">
          {isAutoSaving ? (
            <span className="inline-flex items-center gap-1.5 text-primary font-medium">
              <RiLoader4Line className="h-3.5 w-3.5 animate-spin" />
              Saving draft to database...
            </span>
          ) : isPublished ? (
            <span>Auto-save paused while status is Published</span>
          ) : lastAutoSavedAt ? (
            <span>
              Draft saved to database at{" "}
              {new Date(lastAutoSavedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-border/80 text-foreground hover:bg-surface transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSaving || (isEdit && (slugStatus === "taken" || slugStatus === "error"))}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition-opacity shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isSaving && (
              <div className="h-4 w-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
            )}
            <span>{isEdit ? "Update Post" : isPublished ? "Publish Post" : "Save as Draft"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export default AddBlogForm;

"use client";

import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import {
  RiImageAddLine,
  RiDraggable,
  RiDeleteBinLine,
  RiEyeLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";

export interface CarouselImageItem {
  id: string;
  previewUrl: string;
  file?: File;
  existingUrl?: string;
}

interface CarouselImageManagerProps {
  items: CarouselImageItem[];
  onChange: (items: CarouselImageItem[]) => void;
  maxImages?: number;
}

interface SortableSlideCardProps {
  item: CarouselImageItem;
  index: number;
  onRemove: (id: string) => void;
}

function SortableSlideCard({ item, index, onRemove }: SortableSlideCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative aspect-video w-full rounded-2xl overflow-hidden border border-border/80 dark:border-admin-field-border-strong group bg-neutral-50 dark:bg-admin-field shadow-2xs"
    >
      <PhotoView src={item.previewUrl}>
        <img
          src={item.previewUrl}
          alt={`Carousel slide ${index + 1}`}
          className="h-full w-full object-cover cursor-zoom-in transition-transform duration-200 group-hover:scale-105"
        />
      </PhotoView>

      {/* Top-left Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        type="button"
        title="Drag to reorder"
        aria-label={`Drag slide ${index + 1} to reorder`}
        className="absolute top-2 left-2 z-20 p-1.5 rounded-lg bg-black/70 backdrop-blur-xs text-white hover:bg-black/90 cursor-grab active:cursor-grabbing touch-none select-none shadow-sm transition-colors"
      >
        <RiDraggable className="h-4 w-4" />
      </button>

      {/* Top-right Slide # / Cover SEO Badge */}
      <div className="absolute top-2 right-2 z-20 pointer-events-none">
        {index === 0 ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-primary-foreground shadow-sm">
            #1 Cover / SEO
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-black/70 backdrop-blur-xs text-white shadow-sm">
            #{index + 1}
          </span>
        )}
      </div>

      {/* Hover Action Overlay (matching single featured image controls) */}
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none z-10">
        <PhotoView src={item.previewUrl}>
          <button
            type="button"
            className="px-2.5 py-1.5 text-xs font-semibold bg-white text-black rounded-lg shadow cursor-pointer pointer-events-auto flex items-center gap-1 hover:bg-neutral-100 transition-colors"
            title="Preview in full screen"
          >
            <RiEyeLine className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
        </PhotoView>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="p-1.5 text-xs font-semibold bg-red-500 text-white rounded-lg shadow cursor-pointer pointer-events-auto hover:bg-red-600 transition-colors"
          title="Remove slide"
          aria-label={`Remove slide ${index + 1}`}
        >
          <RiDeleteBinLine className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function CarouselImageManager({
  items,
  onChange,
  maxImages = 10,
}: CarouselImageManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = "";
    if (fileList.length === 0) return;

    const validFiles = fileList.filter((f) => f.type.startsWith("image/"));
    if (validFiles.length !== fileList.length) {
      toast.error("Only image files (PNG, JPG, WebP) are allowed");
    }
    if (validFiles.length === 0) return;

    const remaining = maxImages - items.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${maxImages} carousel images allowed`);
      return;
    }

    const accepted = validFiles.slice(0, remaining);
    if (validFiles.length > remaining) {
      toast.warning(`Only ${remaining} more image(s) added (max ${maxImages})`);
    }

    const newItems: CarouselImageItem[] = accepted.map((file, idx) => ({
      id: `new_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
      previewUrl: URL.createObjectURL(file),
      file,
    }));

    onChange([...items, ...newItems]);
  };

  const handleRemove = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (target?.file && target.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(items.filter((item) => item.id !== id));
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(items, oldIndex, newIndex));
  };

  const activeItem = activeId ? items.find((i) => i.id === activeId) : null;

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      <PhotoProvider speed={() => 300} maskOpacity={0.85}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((item, idx) => (
                <SortableSlideCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onRemove={handleRemove}
                />
              ))}

              {/* Add Images Tile */}
              {items.length < maxImages && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className={cn(
                    "aspect-video w-full rounded-2xl border-2 border-dashed border-border/80 dark:border-admin-field-border-strong hover:border-primary/60 bg-neutral-50 dark:bg-admin-field hover:bg-neutral-100/80 dark:hover:bg-admin-field-hover transition-all flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer p-3",
                    items.length === 0 && "sm:col-span-2 lg:col-span-3"
                  )}
                >
                  <RiImageAddLine className="h-7 w-7 text-primary" />
                  <span className="text-xs font-semibold">
                    {items.length === 0
                      ? "Upload Carousel Images"
                      : `Add More (${items.length}/${maxImages})`}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    PNG, JPG, WebP • Multi-select
                  </span>
                </button>
              )}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeItem ? (
              <div className="aspect-video w-full rounded-2xl overflow-hidden border-2 border-primary shadow-2xl bg-card opacity-95">
                <img
                  src={activeItem.previewUrl}
                  alt="Dragging slide"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </PhotoProvider>

      <p className="text-[11px] text-muted-foreground">
        Drag &amp; drop to reorder slides. Slide #1 is automatically used as the SEO OpenGraph &amp; card cover image.
      </p>
    </div>
  );
}

export default CarouselImageManager;

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  RiAddLine,
  RiDeleteBinLine,
  RiPencilLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import { telegramGroupService } from "@/services/telegram-group.service";
import { TelegramGroup } from "@/types";
import { AdminDataTable, ColumnDef } from "@/components/admin/admin-data-table";
import { TelegramGroupModal } from "@/components/admin/telegram-group-modal";
import { ConfirmationModal } from "@/components/admin/confirmation-modal";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate, formatDateTime, cn } from "@/lib/utils";

export default function AdminTelegramGroupsPage() {
  const [groups, setGroups] = useState<TelegramGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<TelegramGroup | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<TelegramGroup | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const res = await telegramGroupService.getAdminTelegramGroups({
        search: debouncedSearch || undefined,
        status: statusFilter,
      });
      if (res.data?.success) {
        setGroups(res.data.groups || []);
      } else {
        toast.error(res.data?.message || "Failed to load Telegram groups");
      }
    } catch {
      toast.error("Failed to load Telegram groups");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const handleToggleActive = async (group: TelegramGroup, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await telegramGroupService.updateTelegramGroup(group._id, {
        isActive: !group.isActive,
      });
      if (res.data?.success) {
        toast.success(
          `"${group.name}" marked as ${!group.isActive ? "Active" : "Inactive"}`
        );
        fetchGroups();
      } else {
        toast.error(res.data?.message || "Failed to update status");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleQuickVerify = async (group: TelegramGroup) => {
    try {
      setVerifyingId(group._id);
      const res = await telegramGroupService.verifyBotAccess(group.chatId);
      if (res.data?.success) {
        const bot = res.data.bot;
        if (bot?.isAdmin && bot?.canInviteUsers && bot?.canRestrictMembers) {
          toast.success(`${group.name}: ${res.data.message}`);
        } else {
          toast.warning(`${group.name}: ${res.data.message}`);
        }
      } else {
        toast.error(`${group.name}: ${res.data?.message || "Verification failed"}`);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingGroup) return;
    try {
      setIsDeleting(true);
      const res = await telegramGroupService.deleteTelegramGroup(deletingGroup._id);
      if (res.data?.success) {
        toast.success("Telegram group deleted");
        setDeletingGroup(null);
        fetchGroups();
      } else {
        toast.error(res.data?.message || "Failed to delete Telegram group");
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete Telegram group"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<TelegramGroup>[] = [
    {
      key: "name",
      label: "GROUP / CHANNEL",
      render: (item) => (
        <div className="min-w-0">
          <div className="font-semibold text-foreground">{item.name}</div>
          {item.description && (
            <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {item.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "chatId",
      label: "CHAT ID",
      render: (item) => (
        <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-surface border border-border/70 text-foreground whitespace-nowrap">
          {item.chatId}
        </span>
      ),
    },
    {
      key: "productCount",
      label: "LINKED PRODUCTS",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/15 text-primary border border-primary/25 whitespace-nowrap">
          {item.productCount ?? 0} {(item.productCount ?? 0) === 1 ? "Product" : "Products"}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "STATUS",
      align: "center",
      render: (item) => (
        <button
          type="button"
          onClick={(e) => handleToggleActive(item, e)}
          title={`Click to mark ${item.isActive ? "Inactive" : "Active"}`}
          className="group cursor-pointer focus:outline-none"
        >
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all shadow-2xs",
              item.isActive
                ? "bg-black text-white dark:bg-white dark:text-black group-hover:opacity-85"
                : "bg-surface text-muted-foreground group-hover:text-foreground border border-border/80"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                item.isActive ? "bg-emerald-400" : "bg-muted-foreground"
              )}
            />
            <span>{item.isActive ? "Active" : "Inactive"}</span>
          </span>
        </button>
      ),
    },
    {
      key: "createdAt",
      label: "CREATED",
      render: (item) => (
        <span
          className="text-xs text-muted-foreground whitespace-nowrap"
          title={item.createdAt ? formatDateTime(item.createdAt) : undefined}
        >
          {item.createdAt ? formatDate(item.createdAt) : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      render: (item) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => handleQuickVerify(item)}
            disabled={verifyingId === item._id}
            title="Verify bot permissions"
            className="p-2 rounded-xl text-sky-500 hover:bg-sky-500/10 border border-transparent hover:border-sky-500/20 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RiShieldCheckLine className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingGroup(item);
              setIsModalOpen(true);
            }}
            title="Edit group"
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface border border-transparent hover:border-border/60 transition-colors cursor-pointer"
          >
            <RiPencilLine className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setDeletingGroup(item)}
            title="Delete group"
            className="p-2 rounded-xl text-red-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
          >
            <RiDeleteBinLine className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminDataTable<TelegramGroup>
        title="Telegram Groups"
        subtitle="Manage VIP Telegram channels and groups linked to your store products"
        searchPlaceholder="Search by group name or Chat ID..."
        searchValue={search}
        onSearchChange={setSearch}
        filterActive={statusFilter !== "all"}
        filterContent={
          <div className="space-y-3 min-w-[200px]">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Status Filter
              </span>
              {statusFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "All", val: "all" as const },
                { label: "Active", val: "active" as const },
                { label: "Inactive", val: "inactive" as const },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setStatusFilter(opt.val)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer",
                    statusFilter === opt.val
                      ? "bg-black text-white dark:bg-white dark:text-black shadow-xs font-semibold"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        }
        actionButton={{
          label: "Add Group",
          icon: RiAddLine,
          onClick: () => {
            setEditingGroup(null);
            setIsModalOpen(true);
          },
        }}
        columns={columns}
        data={groups}
        keyExtractor={(item) => item._id}
        isLoading={loading}
        emptyMessage="No Telegram groups found. Click '+ Add Group' to connect your first VIP channel or group."
      />

      {/* Create / Edit Modal */}
      <TelegramGroupModal
        isOpen={isModalOpen}
        initialGroup={editingGroup}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGroup(null);
        }}
        onSaved={() => {
          fetchGroups();
        }}
      />

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(deletingGroup)}
        title="Delete Telegram Group?"
        description={`Are you sure you want to delete "${deletingGroup?.name}" (${deletingGroup?.chatId})?`}
        confirmText="Delete Group"
        cancelText="Cancel"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingGroup(null)}
      />
    </div>
  );
}

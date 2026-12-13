"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  RiCheckLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiShieldCheckLine,
} from "@remixicon/react";
import { AdminModal } from "@/components/admin/admin-modal";
import {
  telegramGroupService,
  VerifyTelegramGroupResponse,
} from "@/services/telegram-group.service";
import { TelegramGroup } from "@/types";
import { cn } from "@/lib/utils";

interface TelegramGroupModalProps {
  isOpen: boolean;
  initialGroup?: TelegramGroup | null;
  onClose: () => void;
  onSaved: (group: TelegramGroup) => void;
}

const inputBase =
  "w-full px-3.5 py-2.5 text-sm font-medium bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border rounded-xl text-foreground placeholder:text-muted-foreground/40 dark:placeholder:text-muted-foreground/30 shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all";

export function TelegramGroupModal({
  isOpen,
  initialGroup,
  onClose,
  onSaved,
}: TelegramGroupModalProps) {
  const isEdit = Boolean(initialGroup?._id);

  const [name, setName] = useState("");
  const [chatId, setChatId] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    ok: boolean;
    message: string;
    details?: VerifyTelegramGroupResponse;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialGroup?.name || "");
    setChatId(initialGroup?.chatId || "");
    setDescription(initialGroup?.description || "");
    setIsActive(initialGroup?.isActive ?? true);
    setVerifyResult(null);
  }, [isOpen, initialGroup]);

  const handleVerify = async () => {
    const cleanId = chatId.trim();
    if (!cleanId) {
      toast.error("Enter a Telegram Chat ID or @username first");
      return;
    }

    try {
      setIsVerifying(true);
      setVerifyResult(null);
      const res = await telegramGroupService.verifyBotAccess(cleanId);
      if (res.data?.success) {
        const bot = res.data.bot;
        const fullyReady = Boolean(
          bot?.isAdmin && bot?.canInviteUsers && bot?.canRestrictMembers
        );
        setVerifyResult({
          ok: fullyReady,
          message: res.data.message,
          details: res.data,
        });
        if (!name.trim() && res.data.chat?.title) {
          setName(res.data.chat.title);
        }
      } else {
        setVerifyResult({
          ok: false,
          message: res.data?.message || "Bot cannot access this chat",
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to verify bot access";
      setVerifyResult({ ok: false, message: msg });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Group name is required");
      return;
    }
    if (!chatId.trim()) {
      toast.error("Telegram Chat ID is required");
      return;
    }

    try {
      setIsSaving(true);
      if (isEdit && initialGroup?._id) {
        const res = await telegramGroupService.updateTelegramGroup(initialGroup._id, {
          name: name.trim(),
          chatId: chatId.trim(),
          description: description.trim(),
          isActive,
        });
        if (res.data?.success && res.data.group) {
          toast.success(res.data.message || "Telegram group updated");
          onSaved(res.data.group);
          onClose();
        } else {
          toast.error(res.data?.message || "Failed to update Telegram group");
        }
      } else {
        const res = await telegramGroupService.createTelegramGroup({
          name: name.trim(),
          chatId: chatId.trim(),
          description: description.trim(),
          isActive,
        });
        if (res.data?.success && res.data.group) {
          toast.success(res.data.message || "Telegram group created");
          onSaved(res.data.group);
          onClose();
        } else {
          toast.error(res.data?.message || "Failed to create Telegram group");
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save Telegram group";
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Telegram Group" : "Add Telegram Group"}
      subtitle={
        isEdit
          ? "Updating this group will automatically sync all linked products."
          : "Add a Telegram VIP group or channel so products can link to it."
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Group / Channel Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. T.C fx VIP"
            className={inputBase}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Telegram Chat ID or @username <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={chatId}
              onChange={(e) => {
                setChatId(e.target.value);
                setVerifyResult(null);
              }}
              placeholder="e.g. -1002748136855 or @TCfxmain"
              className={cn(inputBase, "flex-1 font-mono")}
              required
            />
            <button
              type="button"
              onClick={handleVerify}
              disabled={isVerifying || !chatId.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border/80 bg-card hover:bg-surface text-xs font-semibold text-foreground transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isVerifying ? (
                <RiLoader4Line className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <RiShieldCheckLine className="h-4 w-4 text-primary" />
              )}
              <span>Verify Bot</span>
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">
            Ensure your Telegram bot is added as an Administrator with Invite &amp; Ban Users permissions.
          </p>

          {verifyResult && (
            <div
              className={cn(
                "mt-2.5 flex items-start gap-2 rounded-xl border p-2.5 text-xs",
                verifyResult.ok
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
              )}
            >
              {verifyResult.ok ? (
                <RiCheckLine className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <RiErrorWarningLine className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p className="font-semibold">{verifyResult.message}</p>
                {verifyResult.details?.chat?.title && (
                  <p className="text-[11px] opacity-85 mt-0.5">
                    Detected chat: {verifyResult.details.chat.title} ({verifyResult.details.chat.type})
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Notes / Description (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Internal note about this VIP group..."
            className={cn(inputBase, "resize-none")}
          />
        </div>

        <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-admin-field border border-border/80 dark:border-admin-field-border cursor-pointer select-none">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              Active Status
            </span>
            <span className="text-[11px] text-muted-foreground">
              Only active groups appear in the Product creation dropdown.
            </span>
          </div>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="sr-only peer"
          />
          <div className="relative w-10 h-5 bg-muted rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary shrink-0" />
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/60">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-border/80 text-foreground hover:bg-surface transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSaving && <RiLoader4Line className="h-4 w-4 animate-spin" />}
            <span>{isEdit ? "Save Changes" : "Create Group"}</span>
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

export default TelegramGroupModal;

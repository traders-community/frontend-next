import { api } from "@/lib/api/client";
import { TelegramGroup } from "@/types";

export interface VerifyTelegramGroupResponse {
  success: boolean;
  message: string;
  chat?: {
    id: string;
    title: string;
    type: string;
    username: string;
  };
  bot?: {
    status: string;
    isAdmin: boolean;
    canInviteUsers: boolean;
    canRestrictMembers: boolean;
  };
}

export const telegramGroupService = {
  async getAdminTelegramGroups(
    params: { search?: string; status?: "all" | "active" | "inactive" } = {}
  ) {
    return api.get<{
      success: boolean;
      groups: TelegramGroup[];
      message?: string;
    }>("/admin/telegram-groups", { params });
  },

  async createTelegramGroup(data: {
    name: string;
    chatId: string;
    description?: string;
    isActive?: boolean;
  }) {
    return api.post<{
      success: boolean;
      message: string;
      group?: TelegramGroup;
    }>("/admin/telegram-groups", data);
  },

  async updateTelegramGroup(
    id: string,
    data: Partial<Pick<TelegramGroup, "name" | "chatId" | "description" | "isActive">>
  ) {
    return api.put<{
      success: boolean;
      message: string;
      group?: TelegramGroup;
    }>(`/admin/telegram-groups/${id}`, data);
  },

  async deleteTelegramGroup(id: string) {
    return api.delete<{ success: boolean; message: string }>(
      `/admin/telegram-groups/${id}`
    );
  },

  async verifyBotAccess(chatId: string) {
    return api.post<VerifyTelegramGroupResponse>("/admin/telegram-groups/verify", {
      chatId,
    });
  },
};

export default telegramGroupService;

import { api } from "@/lib/api/client";
import {
  Comment,
  CommentStatus,
  SiteSettings,
  AdminProfile,
  DashboardResponse,
  DashboardPeriod,
  DashboardCustomRange,
} from "@/types";

export interface AdminProfileResponse {
  success: boolean;
  profile?: AdminProfile;
  message?: string;
}

export const adminService = {
  /**
   * Fetches summary dashboard metrics, charts, KPIs and recent orders with period filtering.
   */
  async getDashboard(period: DashboardPeriod = "30d", customRange?: DashboardCustomRange) {
    const params: Record<string, string> = { period };
    if (period === "custom" && customRange?.startDate && customRange?.endDate) {
      params.startDate = customRange.startDate;
      params.endDate = customRange.endDate;
    }
    return api.get<DashboardResponse>("/admin/dashboard", { params });
  },

  /**
   * Fetches the current logged in admin user profile.
   */
  async getProfile() {
    return api.get<AdminProfileResponse>("/admin/profile");
  },

  /**
   * Updates admin profile information (supports FormData for avatar image uploads or JSON payload).
   */
  async updateProfile(data: FormData | Partial<AdminProfile>) {
    return api.put<AdminProfileResponse>("/admin/profile", data);
  },

  /**
   * Fetches all site settings for admin.
   */
  async getSettings() {
    return api.get<{ success: boolean; settings?: SiteSettings }>("/admin/settings");
  },

  /**
   * Updates site settings.
   */
  async updateSettings(data: Partial<SiteSettings>) {
    return api.put<{ success: boolean; message?: string; settings?: SiteSettings }>("/admin/settings", data);
  },

  /**
   * Fetches paginated comments for moderation.
   */
  async getAllComments(
    params: {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
      sort?: string;
      order?: "asc" | "desc";
    } = {}
  ) {
    return api.get<{
      success: boolean;
      comments: Comment[];
      page: number;
      totalPages: number;
      total?: number;
      message?: string;
    }>("/admin/comments", { params });
  },

  /**
   * Approves a comment by ID.
   */
  async approveComment(id: string) {
    return api.post<{ success: boolean; message: string }>("/admin/approve-comment", { id });
  },

  /**
   * Marks a comment as unapproved by ID.
   */
  async unapproveComment(id: string) {
    return api.post<{ success: boolean; message: string }>("/admin/unapprove-comment", { id });
  },

  /**
   * Updates comment status (pending, approved, unapproved).
   */
  async updateCommentStatus(id: string, status: CommentStatus) {
    return api.post<{ success: boolean; message: string }>("/admin/update-comment-status", { id, status });
  },

  /**
   * Deletes a comment by ID.
   */
  async deleteComment(id: string) {
    return api.post<{ success: boolean; message: string }>("/admin/delete-comment", { id });
  },

  /**
   * Changes the admin account password.
   */
  async changePassword(data: { currentPassword: string; newPassword: string }) {
    return api.post<{ success: boolean; message: string }>("/admin/change-password", data);
  },
};

export default adminService;

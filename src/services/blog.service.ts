import { api } from "@/lib/api/client";
import { CACHE_TAGS } from "@/lib/api/cache-tags";
import { Blog, BlogListResponse, Comment } from "@/types";

export interface GetBlogsParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  revalidate?: number | false;
  /** Next.js cache tags (server-side only) so the backend can purge via /api/revalidate */
  tags?: string[];
}

export interface SingleBlogResponse {
  success: boolean;
  blog?: Blog;
  isPreview?: boolean;
  message?: string;
}

export interface CommentsResponse {
  success: boolean;
  comments?: Comment[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasMore?: boolean;
  message?: string;
}

/**
 * Dedicated Blog Service managing all blog-related API calls.
 */
export const blogService = {
  /**
   * Fetches paginated blogs with optional category and search filters.
   */
  async getBlogs(params: GetBlogsParams = {}) {
    const { page = 1, limit = 8, category, search, revalidate, tags } = params;

    const queryParams: Record<string, string | number> = {
      page,
      limit,
    };

    if (category && category.trim() && category.trim().toLowerCase() !== "all") {
      queryParams.category = category.trim();
    }

    if (search && search.trim()) {
      queryParams.search = search.trim();
    }

    return api.get<BlogListResponse>("/blog/all", {
      params: queryParams,
      revalidate,
      tags,
    });
  },

  /**
   * Fetches a single blog by its ID/slug.
   * If token is provided, attaches Bearer token to allow previewing unpublished drafts
   * (admin requests are never cached).
   */
  async getBlogById(id: string, revalidate?: number | false, token?: string) {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }
    return api.get<SingleBlogResponse>(`/blog/${encodeURIComponent(id)}`, {
      revalidate,
      tags: token ? undefined : [CACHE_TAGS.blogs],
      headers,
    });
  },

  /**
   * Checks whether a slug is available.
   */
  async checkSlugAvailability(slug: string, excludeId?: string) {
    return api.get<{
      success: boolean;
      available: boolean;
      normalized?: string;
      message?: string;
    }>("/blog/check-slug", {
      params: { slug, excludeId },
    });
  },

  /**
   * Fetches approved comments for a specific blog post with pagination.
   * Optionally forwards admin token when previewing unpublished drafts.
   */
  async getBlogComments(
    blogId: string,
    paramsOrToken?: { page?: number; limit?: number } | string,
    tokenParam?: string
  ) {
    let page = 1;
    let limit = 10;
    let token: string | undefined;

    if (typeof paramsOrToken === "string") {
      token = paramsOrToken;
    } else if (paramsOrToken && typeof paramsOrToken === "object") {
      if (paramsOrToken.page) page = paramsOrToken.page;
      if (paramsOrToken.limit) limit = paramsOrToken.limit;
      token = tokenParam;
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }
    return api.post<CommentsResponse>(
      "/blog/comments",
      { blogId, page, limit },
      { headers }
    );
  },

  /**
   * Submits a new comment for approval on a blog post.
   */
  async addComment(blogId: string, name: string, content: string) {
    return api.post<{ success: boolean; message: string }>("/blog/add-comment", {
      blog: blogId,
      name,
      content,
    });
  },

  /**
   * Fetches paginated blogs for admin management.
   */
  async getAllBlogsAdmin(
    params: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      category?: string;
      sort?: string;
      order?: "asc" | "desc";
    } = {}
  ) {
    return api.get<{
      success: boolean;
      blogs: Blog[];
      page: number;
      totalPages: number;
      total: number;
      message?: string;
    }>("/admin/blogs", { params });
  },

  /**
   * Fetches a single blog for editing by admin.
   */
  async getAdminBlogById(id: string) {
    return api.get<{ success: boolean; blog: Blog; message?: string }>(`/admin/blogs/${id}`);
  },

  /**
   * Creates a new blog post with multipart form data (image, pdf).
   */
  async addBlog(formData: FormData) {
    return api.post<{ success: boolean; message: string; blog?: Blog }>("/blog/add", formData);
  },

  /**
   * Updates an existing blog post by ID with multipart form data.
   */
  async updateBlog(id: string, formData: FormData) {
    return api.put<{ success: boolean; message: string; blog?: Blog }>(`/blog/${id}`, formData);
  },

  /**
   * Deletes a blog post by ID.
   */
  async deleteBlog(id: string) {
    return api.post<{ success: boolean; message: string }>("/blog/delete", { id });
  },

  /**
   * Toggles the published status of a blog.
   */
  async togglePublish(id: string) {
    return api.post<{ success: boolean; message: string; isPublished?: boolean }>(
      "/blog/toggle-publish",
      { id }
    );
  },

  /**
   * Auto-saves a draft blog post to the database (creates or updates an unpublished draft).
   */
  async autosaveDraft(payload: {
    id?: string;
    title?: string;
    subTitle?: string;
    description?: string;
    category?: string;
  }) {
    return api.post<{
      success: boolean;
      blogId?: string;
      slug?: string;
      savedAt?: string;
      skipped?: boolean;
      message?: string;
    }>("/blog/autosave", payload);
  },

  /**
   * Increments the view count for a published blog post.
   */
  async incrementView(blogIdOrSlug: string) {
    return api.post<{ success: boolean; views?: number }>(
      `/blog/${encodeURIComponent(blogIdOrSlug)}/view`
    );
  },
};

export default blogService;

export interface Blog {
  _id: string;
  title: string;
  slug?: string;
  subTitle?: string;
  description: string;
  category: string;
  image: string;
  useCarousel?: boolean;
  images?: string[];
  views?: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  pdf?: {
    name?: string;
    contentType?: string;
  };
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CommentStatus = "pending" | "approved" | "unapproved";

export interface Comment {
  _id: string;
  blog: string | { _id: string; title?: string };
  name: string;
  content: string;
  isApproved: boolean;
  status?: CommentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface SiteSettings {
  _id?: string;
  siteName?: string;
  exploreUrl?: string;
  showExplorePage?: boolean;
  showCoursesCard?: boolean;
  showGraphyCard?: boolean;
  showFnoCard?: boolean;
  showForexCard?: boolean;
  graphyUrl?: string;
  exploreOffTarget?: "courses" | "graphy";
  autoNewsletterOnPublish?: boolean;
  newsletterSenderName?: string;
  newsletterBatchSize?: number;
  newsletterBatchDelayMs?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Subscriber {
  _id: string;
  email: string;
  name?: string;
  isActive: boolean;
  source?: string;
  unsubscribeToken?: string;
  unsubscribedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type CampaignType = "blog_publish" | "custom" | "welcome";
export type CampaignStatus = "draft" | "processing" | "completed" | "failed";

export interface ClickedSubscriberInfo {
  subscriber?: {
    _id: string;
    email: string;
    name?: string;
  };
  targetUrl?: string;
  clickedAt: string;
}

export interface CustomCampaignContent {
  badge?: string;
  heading?: string;
  bodyHtml?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  linkTarget?: "both" | "image" | "button";
}

export interface NewsletterCampaign {
  _id: string;
  title: string;
  subject: string;
  type: CampaignType;
  recipientMode?: "all" | "selected";
  customContent?: CustomCampaignContent;
  blog?: {
    _id: string;
    title: string;
    slug?: string;
    category?: string;
    image?: string;
    createdAt?: string;
  };
  status: CampaignStatus;
  totalSubscribers: number;
  sentCount: number;
  failedCount: number;
  pendingCount: number;
  clicksCount: number;
  uniqueClicksCount: number;
  clickedSubscribers?: ClickedSubscriberInfo[];
  errorMessage?: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterStats {
  totalSubscribers: number;
  activeSubscribers: number;
  unsubscribedCount: number;
  totalCampaigns: number;
  totalEmailsSent: number;
  totalClicks: number;
  totalUniqueClicks: number;
  avgClickRate: number;
}

export interface SubscriberListResponse {
  success: boolean;
  subscribers: Subscriber[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  message?: string;
}

export interface CampaignListResponse {
  success: boolean;
  campaigns: NewsletterCampaign[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  message?: string;
}

export interface AdminProfile {
  _id?: string;
  email?: string;
  name?: string;
  role?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  contactEmail?: string;
  phone?: string;
  website?: string;
  socialLinks?: Array<{ platform: string; url: string }>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface BlogListResponse {
  success: boolean;
  blogs: Blog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  message?: string;
}

export interface PublicDataResponse {
  categories: Category[];
  settings: SiteSettings | null;
  profile: AdminProfile | null;
}

export interface ConstructMetadataParams {
  title?: string;
  description?: string;
  image?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  message?: string;
}

// ==========================================
// Support & Contact Inquiry Types
// ==========================================
export type SupportTicketStatus = "NEW" | "CONTACTED" | "RESOLVED";

export interface SupportTicket {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  status: SupportTicketStatus;
  adminNotes?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketStats {
  total: number;
  newCount: number;
  contactedCount: number;
  resolvedCount: number;
}

export interface CreateSupportTicketInput {
  name: string;
  email: string;
  phone?: string;
  topic?: string;
  message: string;
}

export interface UpdateSupportTicketInput {
  status?: SupportTicketStatus;
  adminNotes?: string;
}

export interface SupportTicketListResponse {
  success: boolean;
  tickets: SupportTicket[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  message?: string;
}

export interface SupportTicketStatsResponse {
  success: boolean;
  stats?: SupportTicketStats;
  message?: string;
}

// ==========================================
// Product & Variation Types (Store)
// ==========================================
export type DurationUnit = "days" | "months" | "years";

export interface ProductVariation {
  _id: string;
  id?: string;
  title: string;
  durationValue: number;
  durationUnit: DurationUnit;
  actualPrice: number;
  sellingPrice: number;
  sku: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TelegramGroup {
  _id: string;
  name: string;
  chatId: string;
  description?: string;
  isActive: boolean;
  productCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  shortDescription?: string;
  longDescription?: string;
  points: string[];
  featuredImage: string;
  telegramGroupId?: string | null;
  telegramChatId?: string;
  telegramChannelName?: string;
  variations: ProductVariation[];
  isActive: boolean;
  startingPrice?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductStats {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  totalVariations: number;
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  message?: string;
}

export interface ProductStatsResponse {
  success: boolean;
  stats?: ProductStats;
  message?: string;
}

// ==========================================
// Product Review Types
// ==========================================
export type ProductReviewStatus = "pending" | "approved" | "unapproved";

export interface ProductReview {
  _id: string;
  id?: string;
  product:
    | string
    | { _id: string; title: string; slug?: string; featuredImage?: string };
  name: string;
  email?: string;
  rating: number;
  title?: string;
  comment: string;
  status: ProductReviewStatus;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewStats {
  averageRating: number;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ProductReviewListResponse {
  success: boolean;
  reviews: ProductReview[];
  stats?: ProductReviewStats;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasMore?: boolean;
  message?: string;
}

export interface CreateProductReviewInput {
  name: string;
  email: string;
  rating: number;
  title?: string;
  comment: string;
}

export interface CreatePublicOrderInput {
  productId: string;
  variationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  telegramUsername?: string;
}

// ==========================================
// Order & Telegram Subscription Types (Store)
// ==========================================
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type SubscriptionStatus =
  | "PENDING_PAYMENT"
  | "ACTIVE"
  | "EXPIRED"
  | "REVOKED"
  | "CANCELLED";

export interface Order {
  _id: string;
  id?: string;
  orderNumber: string;
  productId: string | { _id: string; title: string; slug?: string; featuredImage?: string };
  productTitle: string;
  variationId: string;
  variationTitle: string;
  durationValue: number;
  durationUnit: DurationUnit;
  sku: string;
  amount: number;
  actualPrice?: number;
  currency: string;

  // Customer Information
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  isEmailVerified: boolean;

  // Payment Tracking
  paymentGateway: string;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;

  // Telegram Membership
  telegramChatId?: string;
  telegramId?: string;
  telegramUsername?: string;
  telegramInviteLink?: string;
  telegramInviteLinkExpiry?: string;
  telegramJoinedAt?: string;

  // Subscription Lifecycle
  subscriptionStatus: SubscriptionStatus;
  startDate?: string;
  expiryDate?: string;

  // Receipt PDF
  hasReceiptPdf?: boolean;
  receiptPdfUrl?: string;
  receiptPdfGeneratedAt?: string;

  // Audit & Notes
  adminNotes?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  pendingPayments: number;
}

export interface OrderListResponse {
  success: boolean;
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  message?: string;
}

export interface OrderStatsResponse {
  success: boolean;
  stats?: OrderStats;
  message?: string;
}

// ==========================================
// Checkout, OTP & Razorpay Types
// ==========================================
export interface SendOtpResponse {
  success: boolean;
  message: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  emailVerificationToken?: string;
}

export interface CreateRazorpayOrderInput {
  productId: string;
  variationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  telegramUsername?: string;
  emailVerificationToken: string;
}

export interface CreateRazorpayOrderResponse {
  success: boolean;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number;
  amountInPaise: number;
  currency: string;
  keyId: string;
  productTitle: string;
  variationTitle: string;
  message?: string;
}

export interface VerifyRazorpayPaymentInput {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyRazorpayPaymentResponse {
  success: boolean;
  message: string;
  orderNumber: string;
  receiptToken?: string;
  inviteLink?: string;
  startDate?: string;
  expiryDate?: string;
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface OrderReceipt {
  orderNumber: string;
  productId: string | { _id: string; title: string };
  productTitle: string;
  variationId: string;
  variationTitle: string;
  durationValue: number;
  durationUnit: DurationUnit;
  sku: string;
  amount: number;
  actualPrice?: number;
  currency: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  isEmailVerified: boolean;
  paymentGateway?: string;
  paymentStatus: PaymentStatus;
  subscriptionStatus: SubscriptionStatus;
  paidAt?: string;
  startDate?: string;
  expiryDate?: string;
  telegramChatId?: string;
  telegramInviteLink?: string;
  telegramInviteLinkExpiry?: string;
  telegramJoinedAt?: string;
  telegramUsername?: string;
  hasReceiptPdf?: boolean;
  receiptPdfUrl?: string;
  receiptPdfGeneratedAt?: string;
  createdAt: string;
}

export interface OrderReceiptResponse {
  success: boolean;
  receipt?: OrderReceipt;
  message?: string;
}

export type DashboardPeriod = "today" | "7d" | "30d" | "90d" | "12m" | "all" | "custom";

export interface DashboardCustomRange {
  startDate: string;
  endDate: string;
}

export interface DashboardKpiMetric {
  value: number;
  previous?: number;
  change?: number;
  totalActive?: number;
}

export interface DashboardChartPoint {
  label: string;
  value: number;
}

export interface DashboardMemberGrowthPoint {
  label: string;
  newMembers: number;
  expiredMembers: number;
}

export interface DashboardRecentOrder {
  _id: string;
  orderNumber: string;
  orderId?: string;
  firstName?: string;
  lastName?: string;
  customerName?: string;
  email?: string;
  customerEmail?: string;
  productTitle: string;
  variationTitle?: string;
  planDuration?: string;
  amount: number;
  currency?: string;
  paymentStatus: PaymentStatus | string;
  subscriptionStatus: SubscriptionStatus | string;
  phoneNumber?: string;
  customerPhone?: string;
  isEmailVerified?: boolean;
  telegramUsername?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  startDate?: string;
  expiryDate?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface DashboardProductDistributionPoint {
  label: string;
  count: number;
  revenue?: number;
}

export type DashboardPlanDistributionPoint = DashboardProductDistributionPoint;

export interface DashboardRecentBlog {
  _id: string;
  title: string;
  slug?: string;
  category?: string;
  image?: string;
  isPublished: boolean;
  createdAt: string;
}

export interface DashboardRecentComment {
  _id: string;
  name: string;
  content: string;
  status?: string;
  isApproved: boolean;
  blog?: {
    _id: string;
    title?: string;
    slug?: string;
  } | string | null;
  createdAt: string;
}

export interface DashboardRecentTicket {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  topic?: string;
  message: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
}

export interface DashboardSecondaryStats {
  publishedBlogs: number;
  draftBlogs: number;
  pendingReviews: number;
  pendingComments: number;
  openTickets: number;
}

export interface DashboardKpis {
  totalRevenue: DashboardKpiMetric;
  paidMembers: DashboardKpiMetric;
  newsletterSubscribers: DashboardKpiMetric;
}

export interface DashboardCharts {
  revenueTrend: DashboardChartPoint[];
  memberGrowth: DashboardMemberGrowthPoint[];
  productDistribution?: DashboardProductDistributionPoint[];
  planDistribution?: DashboardProductDistributionPoint[];
}

export interface DashboardResponse {
  success: boolean;
  period: DashboardPeriod;
  dateRange: {
    from: string;
    to: string;
  };
  kpis: DashboardKpis;
  charts: DashboardCharts;
  secondaryStats: DashboardSecondaryStats;
  recentOrders: DashboardRecentOrder[];
  recentBlogs?: DashboardRecentBlog[];
  recentComments?: DashboardRecentComment[];
  recentTickets?: DashboardRecentTicket[];
  dashboardData?: {
    blogs: number;
    comments: number;
    drafts: number;
    recentBlogs: Blog[];
  };
  message?: string;
}



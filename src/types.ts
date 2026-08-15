/**
 * Meta Portfolio & Ads Manager Platform Types
 */

export interface MetaTokenConfig {
  accessToken: string;
  appId?: string;
  appSecret?: string;
  user?: {
    id: string;
    name: string;
    email?: string;
  };
  isValid?: boolean;
  permissions?: string[];
  expiresAt?: string;
  lastError?: string;
}

export interface MetaNotification {
  id: string;
  type: 'CAMPAIGN_STATUS' | 'BUDGET_ALERT' | 'WEEKLY_REPORT' | 'PERFORMANCE_INSIGHT';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
  campaignId?: string;
  accountName?: string;
  actionUrl?: string;
}

export interface MetaPage {
  id: string;
  name: string;
  access_token: string;
  category?: string;
  picture?: {
    data: {
      url: string;
    };
  };
  cover?: {
    source: string;
    id?: string;
  };
  about?: string;
  description?: string;
  bio?: string;
  emails?: string[];
  phone?: string;
  website?: string;
  link?: string;
  whatsapp_number?: string;
  location?: {
    city?: string;
    country?: string;
    street?: string;
    zip?: string;
  };
  single_line_address?: string;
  username?: string;
  verification_status?: string;
  overall_star_rating?: number;
  rating_count?: number;
  instagram_business_account?: {
    id: string;
    username: string;
    profile_picture_url?: string;
  };
  followers_count?: number;
  fan_count?: number;
  unread_message_count?: number;
}

export interface MetaAdAccount {
  id: string;
  account_id: string;
  name: string;
  account_status: number; // 1 = ACTIVE, 2 = DISABLED, etc.
  currency: string;
  spend_cap?: string;
  amount_spent?: string;
  balance?: string;
  min_daily_budget?: number;
  timezone_name?: string;
  funding_source_details?: any;
  business?: {
    id: string;
    name: string;
  };
}

export interface MetaPost {
  id: string;
  message?: string;
  story?: string;
  created_time: string;
  full_picture?: string;
  permalink_url?: string;
  shares?: {
    count: number;
  };
  likes?: {
    summary?: {
      total_count: number;
    };
  };
  comments?: {
    summary?: {
      total_count: number;
    };
  };
  is_published?: boolean;
  scheduled_publish_time?: number;
}

export interface MetaComment {
  id: string;
  message: string;
  created_time: string;
  from: {
    name: string;
    id: string;
  };
  can_comment?: boolean;
  user_likes?: boolean;
}

export interface MetaConversation {
  id: string;
  updated_time: string;
  link?: string;
  unread_count?: number;
  senders?: {
    data: Array<{
      name: string;
      email?: string;
      id: string;
    }>;
  };
  messages?: {
    data: Array<{
      id: string;
      message: string;
      created_time: string;
      from: {
        name: string;
        id: string;
      };
    }>;
  };
}

// Meta Official Campaign Objectives
export type CampaignBuyingType = 'AUCTION';

export type MainObjectiveCategory =
  | 'OUTCOME_AWARENESS'
  | 'OUTCOME_TRAFFIC'
  | 'OUTCOME_ENGAGEMENT'
  | 'OUTCOME_LEADS'
  | 'OUTCOME_APP_PROMOTION'
  | 'OUTCOME_SALES';

export interface ObjectiveDefinition {
  id: MainObjectiveCategory;
  title: string;
  description: string;
  subObjectives: Array<{
    id: string;
    title: string;
    description: string;
  }>;
}

export type SetupMethod = 'SMART_AI' | 'MANUAL';

export type SpecialAdCategory = 'NONE' | 'FINANCIAL' | 'EMPLOYMENT' | 'HOUSING' | 'ISSUES_ELECTIONS_POLITICS';

export type BidStrategy = 'LOWEST_COST_WITHOUT_CAP' | 'COST_CAP' | 'BID_CAP' | 'TARGET_COST';

export type ConversionLocation = 'WEBSITE' | 'MESSENGER' | 'INSTAGRAM' | 'WHATSAPP' | 'APP' | 'CALLS';

export type PerformanceGoal =
  | 'MAXIMIZE_CONVERSATIONS'
  | 'MAXIMIZE_MESSAGES'
  | 'MAXIMIZE_CONVERSIONS'
  | 'MAXIMIZE_CLICKS'
  | 'MAXIMIZE_LANDING_PAGE_VIEWS'
  | 'MAXIMIZE_REACH'
  | 'MAXIMIZE_IMPRESSIONS';

export interface DetailedTargeting {
  countries: string[];
  states: string[];
  cities: string[];
  radiusKm: number;
  ageMin: number;
  ageMax: number;
  gender: 'ALL' | 'MALE' | 'FEMALE';
  languages: string[];
  interests: string[];
  behaviors: string[];
  customAudiences: string[];
  lookalikeAudiences: string[];
}

export interface PlacementSettings {
  isAdvantagePlus: boolean;
  facebookFeed: boolean;
  instagramFeed: boolean;
  stories: boolean;
  reels: boolean;
  messenger: boolean;
  audienceNetwork: boolean;
}

export interface AdCreativeData {
  mediaType: 'SINGLE_IMAGE' | 'VIDEO' | 'CAROUSEL' | 'COLLECTION';
  mediaUrls: string[];
  primaryText: string;
  headline: string;
  description: string;
  callToAction: 'LEARN_MORE' | 'SHOP_NOW' | 'SEND_MESSAGE' | 'APPLY_NOW' | 'CONTACT_US' | 'SIGN_UP' | 'GET_OFFER';
  websiteUrl?: string;
  testVariants: Array<{
    id: string;
    headline: string;
    primaryText: string;
  }>;
  welcomeMessage?: string;
  quickQuestions?: string[];
  pixelId?: string;
  conversionsApiEnabled?: boolean;
  utmParameters?: string;
  googleAnalyticsId?: string;
  gtmId?: string;
  postCreationMode?: 'EXISTING_POST' | 'NEW_POST';
  selectedPostId?: string;
  selectedPostMessage?: string;
  selectedPostImage?: string;
}

export interface CampaignWizardState {
  // Phase 1
  buyingType: CampaignBuyingType;
  objective: MainObjectiveCategory;
  subObjective: string;

  // Phase 2
  setupMethod: SetupMethod;

  // Phase 3 - Step 1: Campaign
  campaignName: string;
  status: 'ACTIVE' | 'PAUSED';
  isAdvantageBudget: boolean;
  budgetType: 'DAILY' | 'LIFETIME';
  budgetAmount: number;
  bidStrategy: BidStrategy;
  abTestEnabled: boolean;
  specialAdCategory: SpecialAdCategory;
  qualityScore?: number;
  aiSuggestions?: string[];

  // Phase 3 - Step 2: Ad Set
  adSetName: string;
  conversionLocation: ConversionLocation;
  selectedPageId: string;
  selectedInstagramId?: string;
  whatsappNumber?: string;
  messagingDestination: 'MESSENGER' | 'INSTAGRAM_DIRECT' | 'WHATSAPP';
  performanceGoal: PerformanceGoal;
  valueRulesEnabled: boolean;
  startDate: string;
  endDate?: string;
  startTime: string;
  endTime?: string;
  daypartingHours?: string[];
  targeting: DetailedTargeting;
  placements: PlacementSettings;

  // Phase 3 - Step 3: Ad
  adName: string;
  creative: AdCreativeData;
}

export interface MetaInsightsReport {
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  roas: number;
  costPerResult: number;
  dateStart: string;
  dateEnd: string;
  topCampaigns: Array<{
    id: string;
    name: string;
    spend: number;
    clicks: number;
    conversions: number;
    roas: number;
  }>;
  topAds: Array<{
    id: string;
    name: string;
    spend: number;
    ctr: number;
    cpc: number;
  }>;
  dailyTrend: Array<{
    date: string;
    spend: number;
    clicks: number;
    impressions: number;
    conversions: number;
  }>;
}

export interface CampaignListItem {
  id: string;
  name: string;
  objective: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  dailyBudget?: number;
  lifetimeBudget?: number;
  createdTime: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  roas: number;
  isRealMeta?: boolean;
  messages?: number;
  costPerMessage?: number;
  whatsappMessages?: number;
  costPerWhatsapp?: number;
  instagramMessages?: number;
  costPerInstagram?: number;
  messengerMessages?: number;
  costPerMessenger?: number;
}

export const DEFAULT_FALLBACK_PAGES: MetaPage[] = [];

export const DEFAULT_FALLBACK_AD_ACCOUNTS: MetaAdAccount[] = [];

export const META_ALL_PERMISSIONS = [
  'user_birthday',
  'user_hometown',
  'user_location',
  'user_likes',
  'user_payment_tokens',
  'user_photos',
  'user_videos',
  'user_friends',
  'user_posts',
  'user_gender',
  'user_link',
  'user_age_range',
  'email',
  'manage_fundraisers',
  'read_insights',
  'publish_video',
  'catalog_management',
  'gaming_user_locale',
  'private_computation_access',
  'marketing_messages_messenger',
  'meta_ai_user_email',
  'ads_agentic',
  'ads_mcp_management',
  'manage_custom_audiences',
  'agentic_checkout_account_linking',
  'pages_manage_cta',
  'pages_manage_instant_articles',
  'pages_show_list',
  'read_page_mailboxes',
  'ads_management',
  'ads_read',
  'business_management',
  'pages_messaging',
  'pages_messaging_phone_number',
  'pages_messaging_subscriptions',
  'instagram_basic',
  'instagram_manage_comments',
  'instagram_manage_insights',
  'instagram_content_publish',
  'leads_retrieval',
  'whatsapp_business_management',
  'instagram_manage_messages',
  'attribution_read',
  'page_events',
  'commerce_account_read_settings',
  'commerce_account_manage_orders',
  'commerce_account_read_orders',
  'commerce_account_read_reports',
  'pages_read_engagement',
  'pages_manage_metadata',
  'pages_read_user_content',
  'pages_manage_ads',
  'pages_manage_posts',
  'pages_manage_engagement',
  'whatsapp_business_messaging',
  'instagram_shopping_tag_products',
  'instagram_branded_content_brand',
  'instagram_branded_content_creator',
  'instagram_branded_content_ads_brand',
  'instagram_manage_events',
  'instagram_manage_upcoming_events',
  'test_expanded_granular',
  'manage_app_solution',
  'pages_utility_messaging',
  'paid_marketing_messages',
  'whatsapp_business_manage_events',
  'page_store_location_read',
  'pages_manage_store_location',
  'instagram_creator_marketplace_discovery',
  'facebook_creator_marketplace_discovery',
  'instagram_manage_contents',
  'facebook_branded_content_ads_brand',
  'instagram_manage_engagement',
  'developer_tools_mcp_app_management',
  'developer_tools_mcp_app_read',
  'public_profile',
];



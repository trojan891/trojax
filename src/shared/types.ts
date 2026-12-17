export type PublishStatus = 'draft' | 'published';
export type ProjectStatus = 'draft' | 'preview' | 'published';
export type AdminRole = 'admin' | 'editor';
export type InquiryStatus = 'new' | 'reviewed' | 'archived';
export type PricingMode = 'dev_only' | 'complete_live';
export type BillingType = 'one_time' | 'monthly' | 'yearly';
export type CalculatorCategory = 'core' | 'addon' | 'recurring';

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  sortOrder: number;
}

export type HomepageSectionId =
  | 'hero'
  | 'marquee'
  | 'services'
  | 'projects'
  | 'pricing'
  | 'calculator'
  | 'process'
  | 'about'
  | 'testimonials'
  | 'faqs'
  | 'contact';

export interface SectionConfigItem {
  id: HomepageSectionId;
  label: string;
  visible: boolean;
  sortOrder: number;
}

export interface ProcessStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface AboutAchievementItem {
  id: string;
  label: string;
  value: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoText: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  deepColor: string;
  lightBgColor: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  navItems: NavItemConfig[];
  quoteButtonText: string;
  quoteButtonHref: string;
  heroHeading: string;
  heroRotatingWords: string[];
  heroSubtitle: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaHref: string;
  heroVisualUrl: string;
  heroShowMouseParallax: boolean;
  sectionsConfig: SectionConfigItem[];
  processHeading: string;
  processSubheading: string;
  processSteps: ProcessStepItem[];
  aboutHeading: string;
  aboutIntro: string;
  aboutMission: string;
  aboutVision: string;
  aboutFounderName: string;
  aboutFounderRole: string;
  aboutFounderBio: string;
  aboutFounderImageUrl: string;
  aboutSkills: string[];
  aboutAchievements: AboutAchievementItem[];
  contactHeading: string;
  contactSubheading: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  instagramUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  youtubeUrl: string;
  footerDescription: string;
  footerCopyright: string;
  footerShowSystemStatus: boolean;
  footerSystemStatusText: string;
  footerShowIstClock: boolean;
  footerShowNewsletter: boolean;
  privacyPolicyMarkdown: string;
  termsMarkdown: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  features: string[];
  technologies: string[];
  deliveryPeriod: string;
  startingPriceLabel: string;
  ctaText: string;
  featured: boolean;
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TechnologyItem {
  id: string;
  name: string;
  category: string;
  iconName: string;
  description: string;
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectFeatureItem {
  id: string;
  title: string;
  description: string;
  implemented: boolean;
  published: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  systemBadge: string;
  shortSummary: string;
  description: string;
  coverImageUrl: string;
  galleryUrls: string[];
  videoUrl: string;
  liveDemoUrl: string;
  technologies: string[];
  features: ProjectFeatureItem[];
  featured: boolean;
  status: ProjectStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectCategoryItem {
  id: string;
  name: string;
  slug: string;
  visible: boolean;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  devOnlyPriceInr: number | null;
  completeLivePriceInr: number | null;
  originalPriceInr: number | null;
  discountLabel: string;
  priceLabel: string;
  description: string;
  pagesLabel: string;
  includedFeatures: string[];
  excludedFeatures: string[];
  deliveryPeriod: string;
  maintenanceInfo: string;
  recommended: boolean;
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CalculatorModuleItem {
  id: string;
  name: string;
  description: string;
  category: CalculatorCategory;
  billingType: BillingType;
  priceInr: number;
  dependsOnId: string;
  availableInDevOnly: boolean;
  availableInCompleteLive: boolean;
  defaultSelected: boolean;
  enabled: boolean;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  skills: string[];
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  company: string;
  quote: string;
  rating: number;
  logoUrl: string;
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: PublishStatus;
  sortOrder: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryItem {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phoneOrWhatsapp: string;
  requiredService: string;
  projectType: string;
  estimatedBudget: string;
  expectedDeliveryDate: string;
  description: string;
  attachmentName: string;
  attachmentUrl: string;
  pricingMode: PricingMode | 'none';
  selectedModuleNames: string[];
  estimatedOneTimeInr: number;
  estimatedRecurringInr: number;
  status: InquiryStatus;
  createdAt?: unknown;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  status: 'active' | 'unsubscribed';
  createdAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: AdminRole;
  twoFactorEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogItem {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export interface MediaAssetItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface AttachedQuoteScope {
  pricingMode: PricingMode;
  selectedModuleIds: string[];
  selectedModuleNames: string[];
  estimatedOneTimeInr: number;
  estimatedRecurringMonthlyInr: number;
  estimatedRecurringYearlyInr: number;
  summaryLabel: string;
}

export interface SecurityPosture {
  firebaseConfigured: boolean;
  totpEncryptionConfigured: boolean;
  rateLimitingActive: boolean;
  cspActive: boolean;
  csrfOriginCheckActive: boolean;
  bootstrapAdminEmail: string;
  seedCounts: {
    projects: number;
    pricingPlans: number;
    calculatorModules: number;
    siteName: string;
  };
}

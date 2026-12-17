import { z } from 'zod';

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function isValidSafeUrl(url: string, allowEmpty = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSafeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return isValidSafeUrl(trimmed, false)
    ? trimmed.startsWith('/')
      ? trimmed
      : new URL(trimmed).toString()
    : '';
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === '' || val.startsWith('/') || /^https?:\/\//i.test(val),
    'URL must be empty, a relative path (/...), or start with http:// or https://',
  );

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a 6-digit hex code like #38BDF8');

export const inquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  companyName: z.string().trim().max(120).optional().default(''),
  email: z.string().trim().email('Please provide a valid email address.').max(180),
  phoneOrWhatsapp: z.string().trim().max(40).optional().default(''),
  requiredService: z.string().trim().min(1, 'Please select a service or solution.').max(100),
  projectType: z.string().trim().max(100).optional().default(''),
  estimatedBudget: z.string().trim().max(80).optional().default(''),
  expectedDeliveryDate: z.string().trim().max(40).optional().default(''),
  description: z.string().trim().min(10, 'Project details must be at least 10 characters.').max(4000),
  attachmentName: z.string().trim().max(160).optional().default(''),
  attachmentUrl: optionalUrlSchema.optional().default(''),
  pricingMode: z.enum(['dev_only', 'complete_live', 'none']).optional().default('none'),
  selectedModuleNames: z.array(z.string().trim().max(100)).max(20).optional().default([]),
  estimatedOneTimeInr: z.number().min(0).max(100000000).optional().default(0),
  estimatedRecurringInr: z.number().min(0).max(100000000).optional().default(0),
  website: z.string().max(120).optional(),
  elapsedMs: z.number().optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  website: z.string().max(120).optional(),
});

export const serviceSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  title: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  category: z.string().trim().min(1).max(80),
  shortDescription: z.string().trim().min(5).max(360),
  fullDescription: z.string().trim().max(4000),
  imageUrl: optionalUrlSchema,
  features: z.array(z.string().trim().min(1).max(160)).max(12),
  technologies: z.array(z.string().trim().min(1).max(40)).max(12),
  deliveryPeriod: z.string().trim().max(60),
  startingPriceLabel: z.string().trim().max(60),
  ctaText: z.string().trim().min(1).max(50),
  featured: z.boolean(),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(10000),
});

export const technologySchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(1).max(60),
  category: z.string().trim().min(1).max(60),
  iconName: z.string().trim().min(1).max(60),
  description: z.string().trim().max(180),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(10000),
});

export const projectFeatureSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(260),
  implemented: z.boolean(),
  published: z.boolean(),
});

export const projectSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  category: z.string().trim().min(1).max(60),
  systemBadge: z.string().trim().max(80),
  shortSummary: z.string().trim().max(320),
  description: z.string().trim().min(10).max(4000),
  coverImageUrl: optionalUrlSchema,
  galleryUrls: z.array(optionalUrlSchema).max(8),
  videoUrl: optionalUrlSchema,
  liveDemoUrl: optionalUrlSchema,
  technologies: z.array(z.string().trim().min(1).max(40)).max(15),
  features: z.array(projectFeatureSchema).max(20),
  featured: z.boolean(),
  status: z.enum(['draft', 'preview', 'published']),
  sortOrder: z.number().min(0).max(10000),
});

export const pricingPlanSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(2).max(100),
  devOnlyPriceInr: z.number().min(0).nullable(),
  completeLivePriceInr: z.number().min(0).nullable(),
  originalPriceInr: z.number().min(0).nullable(),
  discountLabel: z.string().trim().max(40),
  priceLabel: z.string().trim().min(1).max(60),
  description: z.string().trim().min(5).max(400),
  pagesLabel: z.string().trim().max(60),
  includedFeatures: z.array(z.string().trim().min(1).max(160)).max(15),
  excludedFeatures: z.array(z.string().trim().min(1).max(160)).max(10),
  deliveryPeriod: z.string().trim().max(60),
  maintenanceInfo: z.string().trim().max(160),
  recommended: z.boolean(),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(1000),
});

export const calculatorModuleSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(240),
  category: z.enum(['core', 'addon', 'recurring']),
  billingType: z.enum(['one_time', 'monthly', 'yearly']),
  priceInr: z.number().min(0).max(10000000),
  dependsOnId: z.string().trim().max(128),
  availableInDevOnly: z.boolean(),
  availableInCompleteLive: z.boolean(),
  defaultSelected: z.boolean(),
  enabled: z.boolean(),
  sortOrder: z.number().min(0).max(1000),
});

export const teamMemberSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(120),
  bio: z.string().trim().max(600),
  photoUrl: optionalUrlSchema,
  skills: z.array(z.string().trim().min(1).max(40)).max(10),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(1000),
});

export const testimonialSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  clientName: z.string().trim().min(1).max(100),
  clientRole: z.string().trim().max(100),
  company: z.string().trim().max(100),
  quote: z.string().trim().min(5).max(800),
  rating: z.number().min(1).max(5),
  logoUrl: optionalUrlSchema,
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(1000),
});

export const faqSchema = z.object({
  id: z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  question: z.string().trim().min(3).max(240),
  answer: z.string().trim().min(3).max(2000),
  category: z.string().trim().max(60),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().min(0).max(1000),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(200),
  logoText: z.string().trim().min(1).max(40),
  logoUrl: optionalUrlSchema,
  faviconUrl: optionalUrlSchema,
  primaryColor: hexColorSchema,
  secondaryColor: hexColorSchema,
  deepColor: hexColorSchema,
  lightBgColor: hexColorSchema,
  seoTitle: z.string().trim().min(1).max(120),
  seoDescription: z.string().trim().min(1).max(320),
  ogImageUrl: optionalUrlSchema,
  quoteButtonText: z.string().trim().min(1).max(40),
  quoteButtonHref: z.string().trim().min(1).max(200),
  heroHeading: z.string().trim().min(1).max(160),
  heroRotatingWords: z.array(z.string().trim().min(1).max(80)).max(8),
  heroSubtitle: z.string().trim().min(1).max(500),
  heroPrimaryCtaText: z.string().trim().min(1).max(50),
  heroPrimaryCtaHref: z.string().trim().min(1).max(200),
  heroSecondaryCtaText: z.string().trim().min(1).max(50),
  heroSecondaryCtaHref: z.string().trim().min(1).max(200),
  heroVisualUrl: optionalUrlSchema,
  heroShowMouseParallax: z.boolean(),
});

export const backupPayloadSchema = z.object({
  version: z.number().int().min(1).max(10),
  exportedAt: z.string().min(4),
  settings: z.record(z.string(), z.unknown()),
  services: z.array(z.record(z.string(), z.unknown())).max(200),
  technologies: z.array(z.record(z.string(), z.unknown())).max(200),
  projects: z.array(z.record(z.string(), z.unknown())).max(200),
  projectCategories: z.array(z.record(z.string(), z.unknown())).max(100),
  pricingPlans: z.array(z.record(z.string(), z.unknown())).max(100),
  calculatorModules: z.array(z.record(z.string(), z.unknown())).max(200),
  teamMembers: z.array(z.record(z.string(), z.unknown())).max(100),
  testimonials: z.array(z.record(z.string(), z.unknown())).max(200),
  faqs: z.array(z.record(z.string(), z.unknown())).max(200),
});

export const ALLOWED_ADMIN_ROUTES = [
  '/',
  '/about',
  '/privacy-policy',
  '/terms',
] as const;

export function normalizeAdminPath(raw?: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim()
    .replace(/\/+$/, '');
  if (!cleaned || cleaned === '/admin' || cleaned === 'admin') {
    return '/studio-control';
  }
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}


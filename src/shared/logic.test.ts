import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAttachedQuoteScope,
  calculateScopeTotals,
  formatInr,
  getDefaultSelectedModuleIds,
  resolveModuleToggle,
  sanitizeSelectionForMode,
} from './calculator';
import {
  SEED_CALCULATOR_MODULES,
  SEED_FAQS,
  SEED_PRICING_PLANS,
  SEED_PROJECTS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_TEAM_MEMBERS,
  SEED_TECHNOLOGIES,
  SEED_TESTIMONIALS,
} from './seedData';
import {
  inquiryFormSchema,
  isValidSafeUrl,
  newsletterSchema,
  normalizeAdminPath,
  slugify,
} from './validation';

test('slugify and safe URL checks prevent unsafe schemes', () => {
  assert.equal(slugify('THE TroGYM — Gym Management!'), 'the-trogym-gym-management');
  assert.equal(isValidSafeUrl('javascript:alert(1)', false), false);
  assert.equal(isValidSafeUrl('https://trojax.in/projects/the-trogym', false), true);
  assert.equal(isValidSafeUrl('/projects/the-trogym', false), true);
  assert.equal(normalizeAdminPath(undefined), '/studio-control');
  assert.equal(normalizeAdminPath('trojax-vault'), '/trojax-vault');
  assert.equal(normalizeAdminPath('"/trojax-vault/"'), '/trojax-vault');
  assert.equal(normalizeAdminPath('/admin'), '/studio-control');
});

test('default seed data enforces empty-until-published policy and draft pricing plans', () => {
  assert.equal(SEED_SERVICES.length, 0);
  assert.equal(SEED_TECHNOLOGIES.length, 0);
  assert.equal(SEED_TEAM_MEMBERS.length, 0);
  assert.equal(SEED_TESTIMONIALS.length, 0);
  assert.equal(SEED_FAQS.length, 0);
  assert.equal(SEED_SETTINGS.aboutFounderName, '');
  assert.equal(SEED_SETTINGS.aboutAchievements.length, 0);
  assert.equal(SEED_SETTINGS.contactEmail, 'trojax.tech@gmail.com');
  assert.equal(SEED_SETTINGS.contactPhone, '+91 8910459607');
  assert.equal(SEED_SETTINGS.whatsappNumber, '918910459607');
  assert.equal(SEED_SETTINGS.faviconUrl, '/favicon.svg');

  assert.equal(SEED_PROJECTS.length, 1);
  assert.equal(SEED_PROJECTS[0].title, 'THE TroGYM');
  assert.equal(SEED_PROJECTS[0].features.length, 14);
  assert.equal(SEED_PROJECTS[0].liveDemoUrl, '');

  assert.equal(SEED_PRICING_PLANS.length, 8);
  assert.ok(SEED_PRICING_PLANS.every((plan) => plan.status === 'draft'));
  assert.equal(SEED_CALCULATOR_MODULES.length, 16);
});

test('calculator enforces mode filtering, dependency cascades, and real-time totals', () => {
  const devDefaults = getDefaultSelectedModuleIds(SEED_CALCULATOR_MODULES, 'dev_only');
  assert.deepEqual(devDefaults, ['calc_base_web']);

  // Enabling QR attendance automatically enables its parent chain (auth -> database -> base)
  const withQr = resolveModuleToggle(
    SEED_CALCULATOR_MODULES,
    devDefaults,
    'calc_qr_attendance',
    'dev_only',
  );
  assert.ok(withQr.includes('calc_qr_attendance'));
  assert.ok(withQr.includes('calc_auth'));
  assert.ok(withQr.includes('calc_database'));
  assert.ok(withQr.includes('calc_base_web'));

  // Disabling database cascades to remove auth & qr_attendance
  const withoutDb = resolveModuleToggle(SEED_CALCULATOR_MODULES, withQr, 'calc_database', 'dev_only');
  assert.equal(withoutDb.includes('calc_database'), false);
  assert.equal(withoutDb.includes('calc_auth'), false);
  assert.equal(withoutDb.includes('calc_qr_attendance'), false);

  // Switching to complete_live unlocks domain + hosting defaults
  const liveSelected = sanitizeSelectionForMode(
    SEED_CALCULATOR_MODULES,
    devDefaults,
    'complete_live',
  );
  assert.ok(liveSelected.includes('calc_domain'));
  assert.ok(liveSelected.includes('calc_hosting'));

  const totals = calculateScopeTotals(SEED_CALCULATOR_MODULES, liveSelected, 'complete_live');
  assert.equal(totals.oneTimeTotalInr, 11999);
  assert.equal(totals.yearlyTotalInr, 5700);
  assert.equal(totals.monthlyTotalInr, 0);
  assert.match(formatInr(totals.oneTimeTotalInr), /11,999/);

  const attached = buildAttachedQuoteScope(SEED_CALCULATOR_MODULES, liveSelected, 'complete_live');
  assert.equal(attached.pricingMode, 'complete_live');
  assert.equal(attached.estimatedOneTimeInr, 11999);
  assert.ok(attached.selectedModuleNames.includes('Domain registration'));
});

test('inquiryFormSchema & newsletterSchema validate agency fields cleanly', () => {
  const invalidInquiry = inquiryFormSchema.safeParse({
    fullName: 'A',
    email: 'bad-email',
    requiredService: '',
    description: 'short',
  });
  assert.equal(invalidInquiry.success, false);

  const validInquiry = inquiryFormSchema.safeParse({
    fullName: 'Aarav Patel',
    companyName: 'Apex Fitness',
    email: 'aarav@apexfitness.in',
    phoneOrWhatsapp: '+91 9876543210',
    requiredService: 'THE TroGYM Deployment',
    projectType: 'Business Software',
    estimatedBudget: '₹25,000 - ₹50,000',
    expectedDeliveryDate: '2026-06-01',
    description: 'We need multi-branch QR attendance and billing setup for 2 gym locations.',
    pricingMode: 'complete_live',
    selectedModuleNames: ['Base website development', 'QR attendance system'],
    estimatedOneTimeInr: 18999,
    estimatedRecurringInr: 4000,
  });
  assert.equal(validInquiry.success, true);

  assert.equal(newsletterSchema.safeParse({ email: 'team@trojax.in' }).success, true);
  assert.equal(newsletterSchema.safeParse({ email: 'not-valid' }).success, false);
});

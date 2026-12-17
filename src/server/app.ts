import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import QRCode from 'qrcode';
import {
  SEED_CALCULATOR_MODULES,
  SEED_PRICING_PLANS,
  SEED_PROJECTS,
  SEED_SETTINGS,
} from '../shared/seedData.js';
import {
  backupPayloadSchema,
  inquiryFormSchema,
  newsletterSchema,
  sanitizePlainText,
  sanitizeSafeUrl,
} from '../shared/validation.js';
import { SlidingWindowLimiter } from './rateLimiter.js';
import {
  buildOtpAuthUri,
  decryptSecret,
  encryptSecret,
  generateTotpSecret,
  verifyTotpCode,
} from './totp.js';
import { resolveConfinedUploadPath, validateImageUpload } from './uploadSecurity.js';

dotenv.config();

interface AuthenticatedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface StoredTotpRecord {
  uid: string;
  email: string;
  encryptedSecret: string;
  enabled: boolean;
  verifiedAt?: string;
}

function resolveFirebaseProjectId(rootDir: string): string {
  if (process.env.FIREBASE_PROJECT_ID) {
    return process.env.FIREBASE_PROJECT_ID;
  }
  const candidates = [
    path.resolve(rootDir, 'firebase-applet-config.json'),
    path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../firebase-applet-config.json'),
  ];
  for (const configPath of candidates) {
    try {
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
        if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
          return parsed.projectId;
        }
      }
    } catch {
      // Try next candidate
    }
  }
  return '';
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

function verifySameOriginOrAjax(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      const allowedHosts = new Set([host.split(',')[0].trim(), 'localhost:3000', '127.0.0.1:3000']);
      if (!allowedHosts.has(parsedOrigin.host)) {
        res.status(403).json({ error: 'Cross-origin request blocked by CSRF protection.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }
  next();
}

function applySecurityHeaders(isProd: boolean) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    const connectSrc = [
      "'self'",
      'https://*.googleapis.com',
      'https://*.firebaseio.com',
      'https://*.firebaseapp.com',
      'https://identitytoolkit.googleapis.com',
      'https://securetoken.googleapis.com',
      'wss://*.firebaseio.com',
      ...(!isProd ? ['ws://localhost:*'] : []),
    ].join(' ');

    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      `connect-src ${connectSrc}`,
      "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    res.setHeader('Content-Security-Policy', csp);
    next();
  };
}

export function createTrojaxApp(): Express {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const isVercel = Boolean(process.env.VERCEL);
  const rootDir = process.cwd();
  const uploadDir = isVercel ? '/tmp/trojax-uploads' : path.resolve(rootDir, 'uploads');
  const dataDir = isVercel ? '/tmp/trojax-data' : path.resolve(rootDir, '.data');
  const totpStorePath = path.resolve(dataDir, 'totp-vault.json');

  try {
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.mkdirSync(dataDir, { recursive: true });
  } catch {
    // Non-fatal in read-only runtimes
  }

  const firebaseProjectId = resolveFirebaseProjectId(rootDir);
  const adminApp = firebaseProjectId
    ? getApps().length
      ? getApp()
      : initializeApp({ projectId: firebaseProjectId })
    : null;

  const totpKeyMaterial: Buffer = process.env.TOTP_ENCRYPTION_KEY
    ? crypto.createHash('sha256').update(process.env.TOTP_ENCRYPTION_KEY).digest()
    : crypto.randomBytes(32);

  const totpVault = new Map<string, StoredTotpRecord>();

  try {
    if (fs.existsSync(totpStorePath)) {
      const raw = JSON.parse(fs.readFileSync(totpStorePath, 'utf8')) as Record<string, StoredTotpRecord>;
      for (const [uid, rec] of Object.entries(raw)) {
        totpVault.set(uid, rec);
      }
    }
  } catch {
    // Ignore corrupted vault on boot
  }

  const saveTotpVault = () => {
    try {
      const obj = Object.fromEntries(totpVault.entries());
      fs.writeFileSync(totpStorePath, JSON.stringify(obj, null, 2), { mode: 0o600 });
    } catch {
      // Non-fatal in read-only environments
    }
  };

  const inquiryLimiter = new SlidingWindowLimiter({ maxRequests: 6, windowMs: 15 * 60_000 });
  const newsletterLimiter = new SlidingWindowLimiter({ maxRequests: 8, windowMs: 15 * 60_000 });
  const authFailureLimiter = new SlidingWindowLimiter({
    maxRequests: 5,
    windowMs: 15 * 60_000,
    lockoutMs: 15 * 60_000,
  });
  const adminApiLimiter = new SlidingWindowLimiter({ maxRequests: 60, windowMs: 60_000 });

  async function requireFirebaseUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (!adminApp) {
      res.status(503).json({ error: 'Firebase authentication is not configured on the server.' });
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid authorization token.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({ error: 'Empty authorization token.' });
      return;
    }

    try {
      const decoded = await getAuth(adminApp).verifyIdToken(idToken);
      if (!decoded.email || !decoded.email_verified) {
        res.status(403).json({ error: 'A verified email address is required for admin operations.' });
        return;
      }
      (req as Request & { authUser?: AuthenticatedUser }).authUser = {
        uid: decoded.uid,
        email: decoded.email,
        emailVerified: Boolean(decoded.email_verified),
      };
      next();
    } catch {
      res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
    }
  }

  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(applySecurityHeaders(isProd));
  app.use(express.json({ limit: '4mb' }));

  app.get('/uploads/:filename', (req, res) => {
    try {
      const target = resolveConfinedUploadPath(uploadDir, req.params.filename);
      if (!fs.existsSync(target)) {
        res.status(404).json({ error: 'File not found.' });
        return;
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(target);
    } catch {
      res.status(400).json({ error: 'Invalid file request.' });
    }
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const staticRoutes = ['/', '/about', '/privacy-policy', '/terms'];
    const projectRoutes = SEED_PROJECTS.filter((p) => p.status === 'published').map(
      (p) => `/projects/${p.slug}`,
    );
    const urls = [...staticRoutes, ...projectRoutes];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (route) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <changefreq>weekly</changefreq>
  </url>`,
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.get('/api/security/status', (_req, res) => {
    res.json({
      firebaseConfigured: Boolean(firebaseProjectId),
      totpEncryptionConfigured: Boolean(process.env.TOTP_ENCRYPTION_KEY),
      rateLimitingActive: true,
      cspActive: true,
      csrfOriginCheckActive: true,
      bootstrapAdminEmail: process.env.ADMIN_BOOTSTRAP_EMAIL || 'mrvenomn99@gmail.com',
      seedCounts: {
        projects: SEED_PROJECTS.length,
        pricingPlans: SEED_PRICING_PLANS.length,
        calculatorModules: SEED_CALCULATOR_MODULES.length,
        siteName: SEED_SETTINGS.siteName,
      },
    });
  });

  app.post('/api/inquiry', verifySameOriginOrAjax, (req, res) => {
    const ip = getClientIp(req);
    const limit = inquiryLimiter.check(`inquiry:${ip}`);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      res.status(429).json({
        error: `Too many inquiry submissions. Please wait ${limit.retryAfterSeconds} seconds.`,
      });
      return;
    }

    const parsed = inquiryFormSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Please check your inquiry fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(400).json({ error: 'Spam protection triggered.' });
      return;
    }
    if (typeof parsed.data.elapsedMs === 'number' && parsed.data.elapsedMs < 1000) {
      res.status(400).json({ error: 'Please take a moment before submitting your project inquiry.' });
      return;
    }

    res.status(200).json({
      ok: true,
      remainingQuota: limit.remaining,
      sanitized: {
        fullName: sanitizePlainText(parsed.data.fullName),
        companyName: sanitizePlainText(parsed.data.companyName),
        email: sanitizePlainText(parsed.data.email),
        phoneOrWhatsapp: sanitizePlainText(parsed.data.phoneOrWhatsapp),
        requiredService: sanitizePlainText(parsed.data.requiredService),
        projectType: sanitizePlainText(parsed.data.projectType),
        estimatedBudget: sanitizePlainText(parsed.data.estimatedBudget),
        expectedDeliveryDate: sanitizePlainText(parsed.data.expectedDeliveryDate),
        description: sanitizePlainText(parsed.data.description),
        attachmentName: sanitizePlainText(parsed.data.attachmentName),
        attachmentUrl: sanitizeSafeUrl(parsed.data.attachmentUrl),
        pricingMode: parsed.data.pricingMode,
        selectedModuleNames: parsed.data.selectedModuleNames.map(sanitizePlainText),
        estimatedOneTimeInr: Math.max(0, Math.round(parsed.data.estimatedOneTimeInr)),
        estimatedRecurringInr: Math.max(0, Math.round(parsed.data.estimatedRecurringInr)),
      },
    });
  });

  app.post('/api/newsletter', verifySameOriginOrAjax, (req, res) => {
    const ip = getClientIp(req);
    const limit = newsletterLimiter.check(`newsletter:${ip}`);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      res.status(429).json({ error: 'Too many subscription requests. Please wait a moment.' });
      return;
    }

    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid email address.' });
      return;
    }
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(400).json({ error: 'Spam protection triggered.' });
      return;
    }

    res.status(200).json({
      ok: true,
      email: sanitizePlainText(parsed.data.email).toLowerCase(),
    });
  });

  app.post('/api/admin/backup/validate', verifySameOriginOrAjax, requireFirebaseUser, (req, res) => {
    const parsed = backupPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid backup archive structure.',
        details: parsed.error.issues.slice(0, 5),
      });
      return;
    }
    res.json({
      ok: true,
      counts: {
        services: parsed.data.services.length,
        technologies: parsed.data.technologies.length,
        projects: parsed.data.projects.length,
        pricingPlans: parsed.data.pricingPlans.length,
        calculatorModules: parsed.data.calculatorModules.length,
      },
    });
  });

  app.post('/api/auth/login-attempt', verifySameOriginOrAjax, (req, res) => {
    const ip = getClientIp(req);
    const action = req.body?.outcome === 'success' ? 'success' : req.body?.outcome === 'check' ? 'check' : 'failure';
    const key = `auth:${ip}`;

    if (action === 'success') {
      authFailureLimiter.reset(key);
      res.json({ allowed: true, remaining: 5, retryAfterSeconds: 0 });
      return;
    }
    if (action === 'check') {
      const current = authFailureLimiter.status(key);
      if (!current.allowed) {
        res.setHeader('Retry-After', String(current.retryAfterSeconds));
        res.status(429).json(current);
        return;
      }
      res.json(current);
      return;
    }

    const result = authFailureLimiter.check(key);
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      res.status(429).json({
        allowed: false,
        remaining: 0,
        retryAfterSeconds: result.retryAfterSeconds,
        error: `Too many failed sign-in attempts. Locked for ${result.retryAfterSeconds}s.`,
      });
      return;
    }
    res.json(result);
  });

  app.get('/api/2fa/status', requireFirebaseUser, (req, res) => {
    const user = (req as Request & { authUser: AuthenticatedUser }).authUser;
    const rec = totpVault.get(user.uid);
    res.json({
      enabled: Boolean(rec?.enabled),
      verifiedAt: rec?.verifiedAt ?? null,
    });
  });

  app.post('/api/2fa/setup', verifySameOriginOrAjax, requireFirebaseUser, async (req, res) => {
    const ip = getClientIp(req);
    if (!adminApiLimiter.check(`admin:${ip}`).allowed) {
      res.status(429).json({ error: 'Too many requests.' });
      return;
    }
    const user = (req as Request & { authUser: AuthenticatedUser }).authUser;
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri(user.email, 'TROJAX Studio Control', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 220, margin: 1 });

    totpVault.set(user.uid, {
      uid: user.uid,
      email: user.email,
      encryptedSecret: encryptSecret(secret, totpKeyMaterial),
      enabled: false,
    });
    saveTotpVault();

    res.json({
      manualSecret: secret,
      qrDataUrl,
    });
  });

  app.post('/api/2fa/verify', verifySameOriginOrAjax, requireFirebaseUser, (req, res) => {
    const user = (req as Request & { authUser: AuthenticatedUser }).authUser;
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const rec = totpVault.get(user.uid);
    if (!rec) {
      res.status(404).json({ error: 'Two-factor setup has not been initialized yet.' });
      return;
    }

    try {
      const secret = decryptSecret(rec.encryptedSecret, totpKeyMaterial);
      if (!verifyTotpCode(secret, code)) {
        res.status(400).json({ error: 'Invalid 6-digit verification code.' });
        return;
      }
      rec.enabled = true;
      rec.verifiedAt = new Date().toISOString();
      totpVault.set(user.uid, rec);
      saveTotpVault();
      res.json({ ok: true, enabled: true, verifiedAt: rec.verifiedAt });
    } catch {
      res.status(500).json({ error: 'Could not verify 2FA secret.' });
    }
  });

  app.post('/api/2fa/disable', verifySameOriginOrAjax, requireFirebaseUser, (req, res) => {
    const user = (req as Request & { authUser: AuthenticatedUser }).authUser;
    totpVault.delete(user.uid);
    saveTotpVault();
    res.json({ ok: true, enabled: false });
  });

  app.post('/api/media/upload', verifySameOriginOrAjax, requireFirebaseUser, (req, res) => {
    const ip = getClientIp(req);
    if (!adminApiLimiter.check(`upload:${ip}`).allowed) {
      res.status(429).json({ error: 'Upload rate limit exceeded.' });
      return;
    }

    const user = (req as Request & { authUser: AuthenticatedUser }).authUser;
    const dataUrl = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
    const originalName = sanitizePlainText(
      typeof req.body?.originalName === 'string' ? req.body.originalName : 'image',
    ).slice(0, 120);

    if (!dataUrl) {
      res.status(400).json({ error: 'Missing image payload.' });
      return;
    }

    try {
      const base64Body = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      const buffer = Buffer.from(base64Body, 'base64');
      const validated = validateImageUpload(buffer);
      const targetPath = resolveConfinedUploadPath(uploadDir, validated.safeFilename);
      fs.writeFileSync(targetPath, buffer, { mode: 0o644 });

      res.status(201).json({
        id: crypto.randomUUID(),
        filename: validated.safeFilename,
        originalName: originalName || validated.safeFilename,
        mimeType: validated.mimeType,
        sizeBytes: validated.sizeBytes,
        url: `/uploads/${validated.safeFilename}`,
        uploadedBy: user.uid,
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid image upload.',
      });
    }
  });

  return app;
}

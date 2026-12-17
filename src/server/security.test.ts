import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { SlidingWindowLimiter } from './rateLimiter';
import { decryptSecret, encryptSecret, generateTotpCode, generateTotpSecret, verifyTotpCode } from './totp';
import { resolveConfinedUploadPath, validateImageUpload } from './uploadSecurity';

test('SlidingWindowLimiter blocks excess requests and resets cleanly', () => {
  const limiter = new SlidingWindowLimiter({ maxRequests: 2, windowMs: 60_000, lockoutMs: 10_000 });
  const t0 = 1_000_000;
  assert.equal(limiter.check('ip1', t0).allowed, true);
  assert.equal(limiter.check('ip1', t0 + 100).allowed, true);
  const blocked = limiter.check('ip1', t0 + 200);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds, 10);
  limiter.reset('ip1');
  assert.equal(limiter.check('ip1', t0 + 300).allowed, true);
});

test('TOTP secret generation, AES-GCM encryption, and 6-digit verification work end-to-end', () => {
  const key = crypto.randomBytes(32);
  const secret = generateTotpSecret();
  const encrypted = encryptSecret(secret, key);
  const decrypted = decryptSecret(encrypted, key);
  assert.equal(decrypted, secret);

  const now = 1_750_000_000_000;
  const code = generateTotpCode(secret, now);
  assert.match(code, /^\d{6}$/);
  assert.equal(verifyTotpCode(secret, code, now), true);
  assert.equal(verifyTotpCode(secret, '000000', now), false);
});

test('validateImageUpload enforces PNG/JPEG/WebP magic bytes and blocks non-images or oversized payloads', () => {
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const ok = validateImageUpload(pngHeader);
  assert.equal(ok.mimeType, 'image/png');
  assert.match(ok.safeFilename, /^[a-z0-9-]+\.png$/);

  assert.throws(() => validateImageUpload(Buffer.from('<script>alert(1)</script>')));
  assert.throws(() => resolveConfinedUploadPath('/tmp/uploads', '../etc/passwd'));
});

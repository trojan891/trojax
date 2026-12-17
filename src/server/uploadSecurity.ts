import crypto from 'node:crypto';
import path from 'node:path';

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export type AllowedMimeType = 'image/png' | 'image/jpeg' | 'image/webp';

export interface ValidatedImageUpload {
  mimeType: AllowedMimeType;
  extension: 'png' | 'jpg' | 'webp';
  safeFilename: string;
  sizeBytes: number;
}

export function detectImageMimeFromBytes(buffer: Buffer): {
  mimeType: AllowedMimeType;
  extension: 'png' | 'jpg' | 'webp';
} | null {
  if (buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

export function validateImageUpload(buffer: Buffer): ValidatedImageUpload {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Empty upload payload.');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds the 2 MB maximum upload limit.');
  }

  const detected = detectImageMimeFromBytes(buffer);
  if (!detected) {
    throw new Error('Unsupported image format. Only PNG, JPEG, and WebP files are permitted.');
  }

  const safeFilename = `${crypto.randomUUID()}.${detected.extension}`;
  return {
    mimeType: detected.mimeType,
    extension: detected.extension,
    safeFilename,
    sizeBytes: buffer.length,
  };
}

export function resolveConfinedUploadPath(uploadDir: string, filename: string): string {
  const safeBase = path.basename(filename);
  if (!/^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(safeBase)) {
    throw new Error('Invalid image filename.');
  }
  const baseDir = path.resolve(uploadDir);
  const resolved = path.resolve(baseDir, safeBase);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Upload path escaped confined directory.');
  }
  return resolved;
}

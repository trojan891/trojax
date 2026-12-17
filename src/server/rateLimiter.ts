export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface BucketEntry {
  timestamps: number[];
  lockedUntil?: number;
}

export class SlidingWindowLimiter {
  private buckets = new Map<string, BucketEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly lockoutMs: number;

  constructor(options: { maxRequests: number; windowMs: number; lockoutMs?: number }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.lockoutMs = options.lockoutMs ?? 0;
  }

  check(key: string, now = Date.now()): RateLimitResult {
    const entry = this.buckets.get(key) ?? { timestamps: [] };
    if (entry.lockedUntil && entry.lockedUntil > now) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
      };
    }

    const cutoff = now - this.windowMs;
    entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

    if (entry.timestamps.length >= this.maxRequests) {
      if (this.lockoutMs > 0) {
        entry.lockedUntil = now + this.lockoutMs;
        this.buckets.set(key, entry);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(this.lockoutMs / 1000),
        };
      }
      const oldest = entry.timestamps[0] ?? now;
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000)),
      };
    }

    entry.timestamps.push(now);
    this.buckets.set(key, entry);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - entry.timestamps.length),
      retryAfterSeconds: 0,
    };
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }

  status(key: string, now = Date.now()): RateLimitResult {
    const entry = this.buckets.get(key);
    if (!entry) {
      return { allowed: true, remaining: this.maxRequests, retryAfterSeconds: 0 };
    }
    if (entry.lockedUntil && entry.lockedUntil > now) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
      };
    }
    const cutoff = now - this.windowMs;
    const recent = entry.timestamps.filter((ts) => ts > cutoff);
    const remaining = Math.max(0, this.maxRequests - recent.length);
    return {
      allowed: remaining > 0,
      remaining,
      retryAfterSeconds: remaining > 0 ? 0 : Math.ceil(this.windowMs / 1000),
    };
  }
}

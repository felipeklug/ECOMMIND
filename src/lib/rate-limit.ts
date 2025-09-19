/**
 * Rate Limiting - Simple in-memory rate limiting
 */

interface RateLimitOptions {
  key: string;
  limit: number;
  window: number; // in milliseconds
}

interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}

// Simple in-memory store (in production, use Redis)
const store = new Map<string, { count: number; reset: number }>();

export async function rateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const { key, limit, window } = options;
  const now = Date.now();
  
  // Clean up expired entries
  for (const [k, v] of store.entries()) {
    if (v.reset < now) {
      store.delete(k);
    }
  }
  
  const current = store.get(key);
  
  if (!current) {
    // First request
    store.set(key, { count: 1, reset: now + window });
    return {
      success: true,
      remaining: limit - 1,
      reset: now + window,
    };
  }
  
  if (current.reset < now) {
    // Window expired, reset
    store.set(key, { count: 1, reset: now + window });
    return {
      success: true,
      remaining: limit - 1,
      reset: now + window,
    };
  }
  
  if (current.count >= limit) {
    // Rate limit exceeded
    return {
      success: false,
      remaining: 0,
      reset: current.reset,
    };
  }
  
  // Increment count
  current.count++;
  store.set(key, current);

  return {
    success: true,
    remaining: limit - current.count,
    reset: current.reset,
  };
}

/**
 * Simple rate limiter for security operations
 */
export async function rateLimitSecurity(
  identifier: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult & { retryAfter?: number }> {
  const result = await rateLimit({
    key: identifier,
    limit: maxRequests,
    window: windowSeconds * 1000
  });

  if (!result.success) {
    const retryAfter = Math.ceil((result.reset - Date.now()) / 1000);
    return { ...result, retryAfter };
  }

  return result;
}

/**
 * Rate limit for ML operations with security focus
 */
export async function rateLimitMeliOperation(
  companyId: string,
  operation: 'oauth' | 'token' | 'data' | 'sync' | 'export'
): Promise<RateLimitResult & { retryAfter?: number }> {
  const limits = {
    oauth: { max: 10, window: 15 * 60 }, // 10 per 15 minutes
    token: { max: 100, window: 60 * 60 }, // 100 per hour
    data: { max: 1000, window: 60 * 60 }, // 1000 per hour
    sync: { max: 50, window: 60 * 60 }, // 50 per hour
    export: { max: 5, window: 24 * 60 * 60 } // 5 per day
  };

  const limit = limits[operation];
  const key = `meli_${operation}_${companyId}`;

  return rateLimitSecurity(key, limit.max, limit.window);
}

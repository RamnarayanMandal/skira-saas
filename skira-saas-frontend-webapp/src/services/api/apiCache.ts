/**
 * API Cache Management
 * Provides intelligent caching with TTL, invalidation, and storage strategies
 */

import type { CacheEntry, CacheOptions } from './apiTypes';
import { API_CONFIG, CACHE_TTL } from './apiConfig';

class ApiCache {
  private readonly cache = new Map<string, CacheEntry>();
  private readonly maxSize = API_CONFIG.cache.maxSize;

  /**
   * Generate cache key from URL and options
   */
  private generateKey(url: string, options?: RequestInit): string {
    const method = options?.method || 'GET';
    const body = options?.body ? JSON.stringify(options.body) : '';
    const headers = JSON.stringify(options?.headers || {});
    return btoa(`${method}:${url}:${body}:${headers}`).slice(0, 32);
  }

  /**
   * Check if cache entry is valid
   */
  private isValid(entry: CacheEntry): boolean {
    const now = Date.now();
    return now - entry.timestamp < entry.ttl;
  }

  /**
   * Cleanup expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp >= entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Ensure cache doesn't exceed max size
   */
  private enforceSize(): void {
    if (this.cache.size <= this.maxSize) return;

    // Remove oldest entries first
    const entries = Array.from(this.cache.entries()).sort(
      ([, a], [, b]) => a.timestamp - b.timestamp
    );

    const toRemove = entries.slice(0, this.cache.size - this.maxSize);
    for (const [key] of toRemove) {
      this.cache.delete(key);
    }
  }

  /**
   * Get cached data
   */
  get<T>(url: string, options?: RequestInit): T | null {
    if (!API_CONFIG.cache.enabled) return null;

    const key = this.generateKey(url, options);
    const entry = this.cache.get(key);

    if (!entry) return null;

    if (!this.isValid(entry)) {
      this.cache.delete(key);
      return null;
    }

    // Update access time for LRU
    entry.timestamp = Date.now();
    this.cache.set(key, entry);

    return entry.data as T;
  }

  /**
   * Set cached data
   */
  set<T>(url: string, data: T, options?: RequestInit & CacheOptions): void {
    if (!API_CONFIG.cache.enabled) return;

    const key = options?.key || this.generateKey(url, options);
    const ttl = options?.ttl || this.getTtlForUrl(url);

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl,
      key,
    };

    this.cache.set(key, entry);
    this.enforceSize();
  }

  /**
   * Get TTL based on URL pattern
   */
  private getTtlForUrl(url: string): number {
    if (url.includes('/users/me')) return CACHE_TTL.USER_PROFILE;
    if (url.includes('/organizations')) return CACHE_TTL.ORGANIZATIONS;
    if (url.includes('/api-keys')) return CACHE_TTL.API_KEYS;
    if (url.includes('/analytics')) return CACHE_TTL.ANALYTICS;
    if (url.includes('/health') || url.includes('/status')) return CACHE_TTL.STATIC_DATA;

    return CACHE_TTL.DEFAULT;
  }

  /**
   * Invalidate cache by key or pattern
   */
  invalidate(keyOrPattern: string): void {
    if (this.cache.has(keyOrPattern)) {
      this.cache.delete(keyOrPattern);
      return;
    }

    // Pattern matching for bulk invalidation
    const regex = new RegExp(keyOrPattern);
    for (const [key] of this.cache.entries()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Invalidate cache by tags
   */
  invalidateByTags(tags: string[]): void {
    // This would require storing tags with cache entries
    // For now, we'll use URL pattern matching
    for (const tag of tags) {
      this.invalidate(tag);
    }
  }

  /**
   * Invalidate cache by URL pattern
   */
  invalidateByUrl(urlPattern: string): void {
    const regex = new RegExp(urlPattern);
    for (const [key, entry] of this.cache.entries()) {
      // Extract URL from cache key (simplified)
      if (regex.test(entry.key)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const entries = Array.from(this.cache.values());
    const valid = entries.filter(entry => this.isValid(entry));

    return {
      size: this.cache.size,
      validEntries: valid.length,
      invalidEntries: entries.length - valid.length,
      maxSize: this.maxSize,
      utilizationPercent: Math.round((this.cache.size / this.maxSize) * 100),
    };
  }

  /**
   * Periodic cleanup task
   */
  startCleanup(interval: number = 5 * 60 * 1000): () => void {
    const cleanupInterval = setInterval(() => {
      this.cleanup();
    }, interval);

    return () => clearInterval(cleanupInterval);
  }
}

// Cache strategies for different types of data
export class CacheStrategy {
  static readonly CACHE_FIRST = 'cache-first';
  static readonly NETWORK_FIRST = 'network-first';
  static readonly CACHE_ONLY = 'cache-only';
  static readonly NETWORK_ONLY = 'network-only';
  static readonly STALE_WHILE_REVALIDATE = 'stale-while-revalidate';

  /**
   * Determine cache strategy based on request
   */
  static getStrategy(url: string, options?: RequestInit): string {
    const method = options?.method || 'GET';

    // Never cache mutations
    if (method !== 'GET') {
      return this.NETWORK_ONLY;
    }

    // Static data can be cached aggressively
    if (url.includes('/health') || url.includes('/status')) {
      return this.CACHE_FIRST;
    }

    // User data should be fresh but can be cached briefly
    if (url.includes('/users/me')) {
      return this.STALE_WHILE_REVALIDATE;
    }

    // Analytics can be cached longer
    if (url.includes('/analytics')) {
      return this.CACHE_FIRST;
    }

    // Default to network first with cache fallback
    return this.NETWORK_FIRST;
  }
}

// Persistent cache using localStorage/sessionStorage
export class PersistentCache {
  private readonly storage: Storage;
  private readonly prefix = 'api_cache_';

  constructor(storage: Storage = localStorage) {
    this.storage = storage;
  }

  get<T>(key: string): T | null {
    try {
      const item = this.storage.getItem(this.prefix + key);
      if (!item) return null;

      const parsed: CacheEntry<T> = JSON.parse(item);

      if (Date.now() - parsed.timestamp >= parsed.ttl) {
        this.storage.removeItem(this.prefix + key);
        return null;
      }

      return parsed.data;
    } catch {
      return null;
    }
  }

  set<T>(key: string, data: T, ttl: number = CACHE_TTL.DEFAULT): void {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        ttl,
        key,
      };

      this.storage.setItem(this.prefix + key, JSON.stringify(entry));
    } catch (error) {
      // Handle quota exceeded or other storage errors
      console.warn('Failed to store in persistent cache:', error);
    }
  }

  remove(key: string): void {
    this.storage.removeItem(this.prefix + key);
  }

  clear(): void {
    const keys = Object.keys(this.storage);
    for (const key of keys) {
      if (key.startsWith(this.prefix)) {
        this.storage.removeItem(key);
      }
    }
  }

  cleanup(): void {
    const keys = Object.keys(this.storage);
    for (const key of keys) {
      if (key.startsWith(this.prefix)) {
        this.get(key); // This will remove expired entries
      }
    }
  }
}

// Export singleton instances
export const apiCache = new ApiCache();
export const persistentCache = new PersistentCache();

// Auto-start cleanup
apiCache.startCleanup();

// Cleanup on page load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    persistentCache.cleanup();
  });
}

// Cache invalidation helpers
export const cacheInvalidators = {
  /**
   * Invalidate user-related cache
   */
  user() {
    apiCache.invalidateByUrl('/users');
    persistentCache.clear();
  },

  /**
   * Invalidate organization-related cache
   */
  organization(orgId?: string) {
    apiCache.invalidateByUrl('/organizations');
    if (orgId) {
      apiCache.invalidateByUrl(`/organizations/${orgId}`);
    }
  },

  /**
   * Invalidate API key cache
   */
  apiKeys() {
    apiCache.invalidateByUrl('/api-keys');
  },

  /**
   * Invalidate analytics cache
   */
  analytics() {
    apiCache.invalidateByUrl('/analytics');
  },

  /**
   * Invalidate all cache
   */
  all() {
    apiCache.clear();
    persistentCache.clear();
  },
};

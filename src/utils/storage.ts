export interface LocalCacheItem<T = any> {
  /** 缓存数据 */
  value: T
  /** 时间戳 */
  timestamp?: number
  /** 过期时间 */
  expire: number
}

/**
 * 设置缓存
 * @param key
 * @param value
 * @param expireMs 过期时间，默认 -1，-1 表示不过期
 */
export function set<T>(key: string, value: T, expireMs: number = -1): void {
  const cacheKey = key
  const cacheItem: LocalCacheItem<T> = {
    value,
    timestamp: Date.now(),
    expire: expireMs,
  }

  localStorage.setItem(cacheKey, JSON.stringify(cacheItem))
}

/**
 * 获取缓存
 */
export function get<T>(key: string): T | null {
  const cacheKey = key
  const item = localStorage.getItem(cacheKey)

  if (!item) return null

  try {
    const cacheItem: LocalCacheItem<T> = JSON.parse(item)
    if (cacheItem.expire < 0) {
      return cacheItem.value
    }

    // 检查是否过期
    const isExpired = Date.now() > cacheItem.expire
    if (isExpired) {
      localStorage.removeItem(key)
      return null
    }

    return cacheItem.value
  } catch {
    return null
  }
}

/**
 * 清除特定缓存
 */
export function remove(key: string): void {
  localStorage.removeItem(key)
}

/**
 * 检查是否过期
 */
export function isExpired(key: string): boolean {
  const meta = get(key)
  return meta === null
}

/**
 * 清理过期缓存
 */
export function cleanup(): void {
  const keys = Object.keys(localStorage)
  keys.forEach((key) => {
    // 尝试获取会自动清理过期项
    get(key)
  })
}

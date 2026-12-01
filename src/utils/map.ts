/**
 * Map 工具（除 setDefault 外均为纯函数，返回新 Map / 对象）
 */

/** 获取键对应的值，键不存在或值为空时返回默认值 */
export function getOrDefault<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
  const value = map.get(key)
  return value != null ? value : defaultValue
}

/** 获取键对应的值，不存在时先写入默认值再返回（类似 Python dict.setdefault，会修改目标 Map） */
export function setDefault<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
  if (map.has(key)) return map.get(key) as V
  map.set(key, defaultValue)
  return defaultValue
}

/** 合并多个 Map，后面的覆盖前面的同名键，返回新 Map */
export function mergeMaps<K, V>(...maps: Array<Map<K, V>>): Map<K, V> {
  const result = new Map<K, V>()
  maps.forEach((map) => map.forEach((value, key) => result.set(key, value)))
  return result
}

/** 按键值对条件过滤，返回新 Map */
export function filterMap<K, V>(
  map: Map<K, V>,
  predicate: (value: V, key: K) => boolean,
): Map<K, V> {
  const result = new Map<K, V>()
  map.forEach((value, key) => {
    if (predicate(value, key)) result.set(key, value)
  })
  return result
}

/** 按键值对映射转换，返回新 Map */
export function mapMap<K1, V1, K2, V2>(
  map: Map<K1, V1>,
  transform: (value: V1, key: K1) => [K2, V2],
): Map<K2, V2> {
  const result = new Map<K2, V2>()
  map.forEach((value, key) => result.set(...transform(value, key)))
  return result
}

/** 两个 Map 的差集：在 map1 中但不在 map2 中的键值对（取 map1 的值） */
export function mapDifference<K, V>(map1: Map<K, V>, map2: Map<K, V>): Map<K, V> {
  return filterMap(map1, (_, key) => !map2.has(key))
}

/** 两个 Map 的交集：同时存在于两个 Map 中的键值对（取 map1 的值） */
export function mapIntersection<K, V>(map1: Map<K, V>, map2: Map<K, V>): Map<K, V> {
  return filterMap(map1, (_, key) => map2.has(key))
}

/** 按分组函数将值分组，返回 分组键 -> 值数组 的新 Map */
export function groupValuesBy<K, V, G>(
  map: Map<K, V>,
  groupBy: (value: V, key: K) => G,
): Map<G, V[]> {
  const result = new Map<G, V[]>()
  map.forEach((value, key) => {
    const groupKey = groupBy(value, key)
    ;(result.get(groupKey) ?? setDefault(result, groupKey, [])).push(value)
  })
  return result
}

/** Map 转对象（键统一转为字符串） */
export function mapToObject<V>(map: Map<string | number, V>): Record<string, V> {
  const obj: Record<string, V> = {}
  map.forEach((value, key) => {
    obj[String(key)] = value
  })
  return obj
}

/** 对象转 Map */
export function objectToMap<V>(obj: Record<string, V>): Map<string, V> {
  return new Map(Object.entries(obj))
}

/** Map 转数组：可选按 predicate 过滤、selector 转换条目，缺省返回 [key, value] 元组数组 */
export function mapToArray<K, V, R = [K, V]>(
  map: Map<K, V>,
  options?: {
    predicate?: (value: V, key: K) => boolean
    selector?: (value: V, key: K) => R
  },
): R[] {
  const { predicate, selector } = options ?? {}
  const result: R[] = []
  map.forEach((value, key) => {
    if (!predicate || predicate(value, key)) {
      result.push(selector ? selector(value, key) : ([key, value] as unknown as R))
    }
  })
  return result
}

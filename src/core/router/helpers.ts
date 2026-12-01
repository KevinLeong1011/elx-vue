import { reactive, watch } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { getActiveRouter } from './access'

/* ==========================================================================
 * 路由核心 - 参数 / query 辅助
 * ========================================================================== */

/** 读取路由 int 参数，缺省返回 defaultValue */
export function routeParamInt(
  route: RouteLocationNormalizedLoaded,
  key: string,
  defaultValue?: number,
) {
  const value = route.params[key]
  if (!value) return defaultValue
  return Number.parseInt(value.toString())
}

/** 读取路由 float 参数，缺省返回 defaultValue */
export function routeParamFloat(
  route: RouteLocationNormalizedLoaded,
  key: string,
  defaultValue?: number,
) {
  const value = route.params[key]
  if (!value) return defaultValue
  return Number.parseFloat(value.toString())
}

const queryArgValue = (v: string) => {
  if (/^\d+$/.test(v)) {
    return parseInt(v)
  } else if (v == 'null' || v == 'undefined') {
    return 'null'
  } else if (v === 'false') {
    return false
  } else if (v === 'true') {
    return true
  }
  return v
}

/**
 * 转换route.query，处理其中的 null、undefined、false、true以及数值解析
 * @param query
 * @returns
 */
export const routeQuery = (route: any) => {
  const query = route.query || route || {} // 兼容之前的用法：routeQuery(route.query)
  for (const name of Object.keys(query)) {
    const value = query[name]
    if (Array.isArray(value)) {
      query[name] = value.map((v: any) => {
        return queryArgValue(v)
      })
    }

    query[name] = queryArgValue(value)
  }
  return query
}

/** 通过 route.query 创建一个响应式对象，并监听其变化，实现路由参数的响应式更新 */
export const useRouteQuery = <T = any>(
  route: RouteLocationNormalizedLoaded,
  watchFields?: string[],
  extra?: any,
) => {
  const q = reactive({
    ...routeQuery(route),
    ...extra,
  })

  watch(
    () => q,
    () => {
      const query: any = {}
      if (!watchFields) {
        getActiveRouter()?.replace({
          name: route.name,
          query: q,
        })
        return
      }
      for (const key of watchFields) {
        query[key] = q[key]
      }
      getActiveRouter()?.replace({
        name: route.name,
        query,
      })
    },
    { deep: true, immediate: true },
  )

  return q as T
}

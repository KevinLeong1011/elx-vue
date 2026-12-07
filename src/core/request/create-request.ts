import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios'
import type { ApiResult, CreateRequestOptions } from './types'
import { ApiError } from './types'

/**
 * 扩展后的请求实例类型
 * 响应拦截器已将信封解包，因此各方法直接 resolve 业务数据 T
 */
export interface HttpRequest extends AxiosInstance {
  request<T = unknown>(config: AxiosRequestConfig): Promise<T>
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  head<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  options<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
}

/** HTTP 状态码的兜底提示文案 */
const HTTP_MESSAGES: Record<number, string> = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '没有权限执行该操作',
  404: '请求的资源不存在',
  408: '请求超时，请稍后重试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂不可用',
  504: '网关超时',
}

/** 从响应体中按字段映射提取信封，非信封结构返回 null */
function pickResult(
  raw: unknown,
  keys: { code: string; message: string; data: string },
): ApiResult | null {
  if (raw === null || typeof raw !== 'object' || raw instanceof FormData) return null
  const obj = raw as Record<string, unknown>
  if (!(keys.code in obj)) return null
  return {
    code: String(obj[keys.code]),
    message: String(obj[keys.message] ?? ''),
    data: obj[keys.data],
  }
}

/** 多后端实例注册表，key 为 name（默认 'default'） */
const registry = new Map<string, HttpRequest>()

/**
 * 创建带拦截器的 axios 请求实例，并注册到实例表
 *
 * - 请求拦截器：自动注入 token
 * - 响应拦截器：解包 ApiResult 信封，成功时直接返回业务 data；
 *   业务失败抛出 ApiError；网络/HTTP 失败归一化错误信息
 *
 * @param options.name 实例名称，默认 'default'，多后端场景各自命名
 */
export function createRequest(options: CreateRequestOptions = {}): HttpRequest {
  const {
    name = 'default',
    config,
    baseURL,
    timeout,
    successCode = '0',
    resultKeys = {},
    getToken,
    tokenHeader = 'Authorization',
    tokenPrefix = '',
    onUnauthorized,
    injectHeaders,
  } = options

  const keys = { code: 'code', message: 'message', data: 'data', ...resultKeys }

  // config 为基底，显式字段 baseURL/timeout 在提供时覆盖，timeout 未指定时兜底 15000
  const instance = axios.create({
    timeout: 15000,
    ...config,
    ...(baseURL !== undefined ? { baseURL } : {}),
    ...(timeout !== undefined ? { timeout } : {}),
  }) as unknown as HttpRequest

  // 请求拦截器：注入 token 与额外请求头
  instance.interceptors.request.use(async (reqConfig) => {
    if (getToken) {
      const token = await getToken()
      if (token) {
        reqConfig.headers.set(tokenHeader, `${tokenPrefix}${token}`)
      }
    }
    if (injectHeaders) {
      const headers = typeof injectHeaders === 'function' ? await injectHeaders() : injectHeaders
      for (const [key, value] of Object.entries(headers)) {
        reqConfig.headers.set(key, value)
      }
    }
    return reqConfig
  })

  // 响应拦截器：解包信封 + 错误归一化
  instance.interceptors.response.use(
    (response) => {
      const result = pickResult(response.data, keys)
      // 非信封结构（如文件下载 blob）原样透传 response.data
      if (!result) return response.data
      if (result.code === successCode) {
        return result.data
      }
      throw new ApiError(result, response.config)
    },
    (error: AxiosError) => {
      const status = error.response?.status
      if (status === 401) {
        onUnauthorized?.()
      }
      // 优先使用后端信封中的错误信息，其次按状态码兜底
      const envelope = error.response ? pickResult(error.response.data, keys) : null
      if (envelope?.message) {
        error.message = envelope.message
      } else if (status && HTTP_MESSAGES[status]) {
        error.message = HTTP_MESSAGES[status]
      } else if (error.code === 'ECONNABORTED') {
        error.message = '请求超时，请稍后重试'
      } else if (!error.response) {
        error.message = '网络连接失败，请检查网络'
      }
      return Promise.reject(error)
    },
  )

  registry.set(name, instance)

  return instance
}

/**
 * 按名称获取已注册的请求实例
 * @param name 实例名称，默认 'default'
 * @throws 若实例尚未注册则抛出错误
 */
export function useRequest(name = 'default'): HttpRequest {
  const instance = registry.get(name)
  if (!instance) {
    throw new Error(
      `[elx-vue] 请求实例 "${name}" 尚未注册，请先调用 createRequest({ name: "${name}" })`,
    )
  }
  return instance
}

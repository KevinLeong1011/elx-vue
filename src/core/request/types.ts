import type { AxiosRequestConfig } from 'axios'

/**
 * 统一后端响应模型（响应信封）
 * T 为 data 字段的业务数据类型
 */
export interface ApiResult<T = unknown> {
  /** 业务状态码，successCode 之外的值视为失败 */
  code: string
  /** 提示信息 */
  message: string
  /** 业务数据 */
  data: T
  /** 总数 */
  total?: number
  [key: string]: any
}

/**
 * 业务失败时由响应拦截器抛出的错误
 */
export class ApiError extends Error {
  /** 业务状态码 */
  code: string
  /** 原始请求配置 */
  request?: AxiosRequestConfig
  /** 原始响应数据（含信封） */
  response?: ApiResult

  constructor(result: ApiResult, request?: AxiosRequestConfig) {
    super(result.message || `请求失败（code: ${result.code}）`)
    this.name = 'ApiError'
    this.code = result.code
    this.request = request
    this.response = result
  }
}

/** ElxRequest 工厂配置 */
export interface CreateRequestOptions {
  /** 实例名称，用于多后端场景通过 useRequest(name) 获取，默认 'default' */
  name?: string
  /**
   * 透传给 axios.create 的原生配置（默认 headers、withCredentials、responseType 等）
   * 作为基底，与下方显式字段合并；显式字段（baseURL/timeout）在提供时优先级更高
   */
  config?: AxiosRequestConfig
  /** 接口基础地址 */
  baseURL?: string
  /** 请求超时时间（ms），默认 15000 */
  timeout?: number
  /** 视为成功的业务状态码，默认 '0' */
  successCode?: string
  /** 响应信封字段映射，默认 { code: 'code', message: 'message', data: 'data' } */
  resultKeys?: {
    code?: string
    message?: string
    data?: string
  }
  /** 请求拦截器中注入的 token，可返回静态值或异步函数 */
  getToken?: () => string | null | Promise<string | null>
  /** token 注入的 header 名，默认 Authorization */
  tokenHeader?: string
  /** token 的 header 前缀，默认 'Bearer ' */
  tokenPrefix?: string
  /** 401 未授权回调（如跳转登录页） */
  onUnauthorized?: () => void
  /**
   * 每次请求自动注入的额外请求头
   * 支持静态对象或返回对象的（异步）函数，便于动态读取租户 ID、traceId 等
   */
  injectHeaders?:
    | Record<string, string>
    | (() => Record<string, string> | Promise<Record<string, string>>)
}

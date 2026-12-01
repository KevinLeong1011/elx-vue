/** ElxJson v-model 绑定的值：对外输出的是解析后的 JSON 结果 */
export type JsonValue = Record<string, any> | unknown[] | string | number | boolean | null

/** 输入框类型 */
export type JsonInputType = 'textarea' | 'input'

/** textarea 高度自适应配置，透传给 ElInput */
export type JsonAutosize = boolean | { minRows?: number; maxRows?: number }

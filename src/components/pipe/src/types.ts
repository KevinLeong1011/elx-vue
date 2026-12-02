/**
 * 管道转换函数：接收上游值与可选参数，输出下游值
 */
export type PipeTransform<T = any, R = any> = (value: T, ...args: any[]) => R

/**
 * 单个管道：注册名（可带 `:参数` 表达式）或转换函数
 */
export type PipeSpec = string | PipeTransform

/**
 * pipe 属性取值：单个管道、管道链数组，或 `name:arg | name` 形式的表达式
 *
 * @example
 * pipe="uppercase"
 * pipe="truncate:12 | uppercase"
 * :pipe="['pluck:name', 'join:、']"
 * :pipe="(v) => String(v).replace(/\d/g, '*')"
 */
export type PipeInput = PipeSpec | PipeSpec[]

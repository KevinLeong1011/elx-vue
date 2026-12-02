import type { CascaderValue } from 'element-plus'

/** 级联选项值类型，与 EP CascaderNodeValue 保持一致 */
export type CascaderNodeValue = string | number

/** 级联选项，允许携带业务扩展字段 */
export interface CascaderOption {
  /** 选项值（默认字段名，可通过 fieldNames 映射），需在同级内唯一 */
  value?: CascaderNodeValue
  /** 选项文字（默认字段名，可通过 fieldNames 映射），缺省时展示 value */
  label?: string
  /** 子选项数组；为空且非懒加载时视为叶子节点 */
  children?: CascaderOption[]
  /** 是否禁用该选项 */
  disabled?: boolean
  /** 是否为叶子节点，懒加载场景下用于停止展开 */
  leaf?: boolean
  /** 业务自定义扩展字段 */
  [key: string]: unknown
}

/** 字段映射，对齐 ant-design Cascader 的 fieldNames */
export interface CascaderFieldNames {
  /** 值字段名，默认 'value' */
  value?: string
  /** 文字字段名，默认 'label' */
  label?: string
  /** 子级字段名，默认 'children' */
  children?: string
}

/** 搜索过滤函数，返回 true 保留该节点分支；对齐 ant-design 的 filterOption */
export type CascaderFilter = (option: CascaderOption, keyword: string) => boolean

/** 单选选中路径上的选项对象数组；多选为按路径分组的二维数组 */
export type CascaderSelectedOptions = CascaderOption[] | CascaderOption[][]

export type { CascaderValue }

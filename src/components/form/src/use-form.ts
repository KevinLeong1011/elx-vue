import { computed, nextTick, reactive, ref } from 'vue'
import type { FormRules } from 'element-plus'
import { deepClone } from '../../../utils/object'

/** 表单模式：新增 / 编辑 / 复制新增 / 查看 */
export type FormMode = 'create' | 'edit' | 'copy' | 'view'

/** ElxForm 挂载后注入的校验器（内部使用） */
export interface FormValidator {
  validate: () => Promise<any>
  clearValidate: () => void
}

/** form 对象上承载校验器的内部键，由 ElxForm 挂载时写入 */
export const formValidatorKey = Symbol('elx-form-validator')

// ===================== Modal =====================

/** 对话框属性对象，可直接 v-bind 到 ElDialog（modelValue 对应 v-model） */
export interface Modal {
  /** 弹窗显隐（对应 ElDialog 的 modelValue） */
  modelValue: boolean
  /** 弹窗标题 */
  title?: string
  /** 弹窗宽度 */
  width?: number | string
  /** 允许扩展其他 ElDialog props */
  [key: string]: any
}

/** useForm 配置项 */
export interface UseFormOptions<T extends Record<string, any> = Record<string, any>> {
  /** 模型名称，拼入默认标题（如 "新增用户"）；优先级低于 titles 显式覆盖 */
  modelName?: string
  /** 外部传入的 Modal 对象（可跨组件共享）；缺省自动创建 */
  modal?: Modal
  /** 默认表单数据（新增时的初始值），深克隆为 form.data */
  data?: T
  /** 校验规则，承载为 form.rules，ElxForm 自动绑定；模板上显式传 rules 可覆盖 */
  rules?: FormRules
  /** 主键字段名，默认 'id'；复制新增时自动剔除 */
  idKey?: string
  /** 复制新增时额外剔除的字段（如创建时间等审计字段） */
  copyOmitKeys?: string[]
  /** 各模式标题，用于 form.modal.title，默认 新增 / 编辑 / 复制新增 / 查看 */
  titles?: Partial<Record<FormMode, string>>
  /** 详情加载器：编辑 / 复制 / 查看时按主键加载，返回值写入 form.data */
  loader?: (id: any, form: Form<T>) => T | Promise<T>
  /** 新增预操作：form.create(patch) 时调用，可异步拉取默认数据等 */
  create?: (patch?: Partial<T>, form?: Form<T>) => void | Promise<void>
  /** 编辑预操作：form.edit(row) 时调用，可异步加载关联数据等 */
  edit?: (row: Partial<T>, form: Form<T>) => void | Promise<void>
  /** 保存器：根据 form.mode 判断走新增或更新逻辑 */
  submit?: (data: T, form: Form<T>) => Promise<any>
  /** 删除器：remove(row) 时以行数据调用 */
  remover?: (data: T, form: Form<T>) => any
  /** 保存 / 删除成功后触发（自动关闭前），常用于提示与刷新列表 */
  onSuccess?: (result: any, form: Form<T>) => void
  /** 失败时触发；未配置时错误继续抛出 */
  onError?: (error: unknown, form: Form<T>) => void
  /** 保存成功后是否自动关闭（modal.modelValue = false），默认 true */
  closeOnSuccess?: boolean
}

/** 响应式表单对象，可直接传递给 ElxForm 的 form 属性 */
export interface Form<T extends Record<string, any> = Record<string, any>> {
  /** 对话框属性对象（modelValue / title / width 等），可直接 v-bind 到 ElDialog */
  modal: Modal
  /** 当前模式，可写 */
  mode: FormMode
  /** 表单数据，可直接绑定各字段 */
  data: T
  /** 相对打开时快照的变更字段（仅包含值不同的键），无变更时为空对象 */
  readonly changes: Partial<T>
  /** 校验规则，可写（整体替换或增删字段规则） */
  rules: FormRules
  /** loader 是否加载中 */
  readonly loading: boolean
  /** saver 是否提交中 */
  readonly submitting: boolean
  /** remover 是否删除中 */
  readonly removing: boolean
  /** 是否新增语义（create / copy） */
  readonly isCreate: boolean
  /** 是否编辑 */
  readonly isEdit: boolean
  /** 是否查看（ElxForm 自动禁用） */
  readonly isView: boolean
  /** 打开新增：执行 create 预操作，恢复默认数据并合并 patch */
  create: (patch?: Partial<T>) => Promise<void>
  /** 打开编辑：执行 edit 预操作，写入行数据，配置 loader 时按主键加载详情 */
  edit: (row: Partial<T>) => Promise<void>
  /** 打开复制新增：同编辑加载，但剔除主键与 copyOmitKeys 字段 */
  copy: (row: Partial<T>) => Promise<void>
  /** 打开查看：同编辑加载，表单只读 */
  view: (row: Partial<T>) => Promise<void>
  /** 校验并调用 submit 保存器，opts.close 可覆盖全局 closeOnSuccess */
  submit: (opts?: { close?: boolean }) => Promise<void>
  /** 调用 remover 删除，缺省删除 form.data，成功后触发 onSuccess */
  remove: (row?: T) => Promise<void>
  /** 校验表单（由 ElxForm 注入实现，未挂载时恒通过） */
  validate: () => Promise<boolean>
  /** 恢复打开时的数据快照并清除校验 */
  reset: () => void
  /** 关闭弹窗（modal.modelValue = false） */
  close: () => void
}

const defaultTitles: Record<FormMode, string> = {
  create: '新增',
  edit: '编辑',
  copy: '复制新增',
  view: '查看',
}

/**
 * 创建响应式 CRUD 表单对象，把 modal / mode / data / loading 等
 * 传统分散状态与新增、编辑、复制新增、查看、提交、删除动作收拢为单一对象
 *
 * @example
 * const form = useForm({
 *   modelName: '用户',
 *   data: { name: '', department: '' },
 *   create: async (form) => { form.data.dept = await api.getDefaultDept() },
 *   edit: async (row, form) => { await api.loadRelations(row.id) },
 *   submit: (data, form) => form.isCreate ? api.create(data) : api.update(data),
 *   onSuccess: () => { ElMessage.success('保存成功'); pager.load() },
 * })
 * form.create()      // 新增 → modal.title = '新增用户'
 * form.edit(row)     // 编辑 → modal.title = '编辑用户'
 * form.copy(row)     // 复制新增（剔除主键）
 * // 模板中：<ElDialog v-bind="form.modal">
 * //         <ElxForm :form="form">…字段…</ElxForm>
 * //       </ElDialog>
 */
export function useForm<T extends Record<string, any> = Record<string, any>>(
  options: UseFormOptions<T> = {},
): Form<T> {
  const idKey = options.idKey ?? 'id'
  // 默认数据快照，create 时恢复
  const defaults = deepClone(options.data ?? ({} as T))
  const data = reactive(deepClone(defaults)) as T
  // 校验规则由 form 承载，可运行时增删（如按模式切换必填）
  const rules = ref<FormRules>(options.rules ?? {})
  // 打开时的数据快照，reset 时恢复
  let snapshot = deepClone(defaults)

  // Modal：外部传入则共享，否则创建默认
  const modal: Modal = options.modal || reactive({ modelValue: false, title: '', width: 500 })
  // 保证 ElDialog 关闭按钮 / 遮罩层点击等内部关闭能同步回 modal
  if (!modal['onUpdate:modelValue']) {
    modal['onUpdate:modelValue'] = (val: boolean) => {
      modal.modelValue = val
    }
  }

  const mode = ref<FormMode>('create')
  const loading = ref(false)
  const submitting = ref(false)
  const removing = ref(false)
  // 打开令牌：连续打开不同记录时丢弃过期的 loader 结果
  let openToken = 0
  // 上一次自动生成的标题，用来区分页面手动设置的标题
  let autoTitle = ''

  /** 计算当前 data 相对 snapshot 的变更字段 */
  const changes = computed<Partial<T>>(() => {
    const diff: Record<string, any> = {}
    for (const key of Object.keys(data)) {
      const newVal = (data as any)[key]
      const oldVal = (snapshot as any)[key]
      if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
        diff[key] = newVal === undefined ? null : newVal
      }
    }
    // 检测新增字段（data 中有但 snapshot 中没有的键）
    for (const key of Object.keys(snapshot)) {
      if (!(key in data) && (snapshot as any)[key] !== undefined) {
        diff[key] = null
      }
    }
    return diff as Partial<T>
  })

  /** 按模式与 modelName 组合标题，仅覆盖自动设置的值（不覆盖页面手动设置的） */
  function setModalTitle(m: FormMode) {
    const override = options.titles?.[m]
    const base = override ?? `${defaultTitles[m]}${options.modelName || ''}`
    if (!modal.title || modal.title === autoTitle) {
      modal.title = base
      autoTitle = base
    }
  }

  /** 整体替换表单数据（先清理多余键，再深克隆写入） */
  function writeData(source: Record<string, any>) {
    for (const key of Object.keys(data)) {
      if (!(key in source)) delete data[key]
    }
    Object.assign(data, deepClone(source))
  }

  function getValidator(): FormValidator | null {
    return (form as any)[formValidatorKey] ?? null
  }

  function clearValidate() {
    getValidator()?.clearValidate()
  }

  /** 校验表单，未挂载 ElxForm 时恒通过 */
  async function validate(): Promise<boolean> {
    const validator = getValidator()
    if (!validator) return true
    try {
      await validator.validate()
      return true
    } catch {
      return false
    }
  }

  /** 打开新增：执行 create 预操作，恢复默认数据并合并 patch */
  async function create(patch?: Partial<T>): Promise<void> {
    openToken++
    loading.value = false
    mode.value = 'create'
    writeData(defaults)
    if (patch) Object.assign(data, deepClone(patch))
    if (options.create) await options.create(patch, form)
    snapshot = deepClone(data)
    setModalTitle('create')
    modal.modelValue = true
    void nextTick(clearValidate)
  }

  /** 打开编辑 / 复制 / 查看：写入行数据，配置 loader 时按主键加载详情 */
  async function open(nextMode: FormMode, row: Partial<T>): Promise<void> {
    const token = ++openToken
    mode.value = nextMode
    writeData(row)
    setModalTitle(nextMode)
    modal.modelValue = true
    void nextTick(clearValidate)

    const id = row[idKey]
    if (options.loader && id != null) {
      loading.value = true
      try {
        const result = await options.loader(id, form)
        if (token !== openToken) return
        writeData(result)
      } catch (error) {
        if (token !== openToken) return
        if (options.onError) options.onError(error, form)
        else throw error
      } finally {
        if (token === openToken) loading.value = false
      }
    }

    // 复制新增：剔除主键与配置的审计字段，保存时走新增接口
    if (nextMode === 'copy') {
      for (const key of [idKey, ...(options.copyOmitKeys ?? [])]) {
        delete data[key]
      }
    }
    snapshot = deepClone(data)
  }

  const edit = async (row: Partial<T>): Promise<void> => {
    if (options.edit) await options.edit(row, form)
    return open('edit', row)
  }
  const copy = (row: Partial<T>) => open('copy', row)
  const view = (row: Partial<T>) => open('view', row)

  /** 校验并调用 submit 保存器 */
  async function submit(opts?: { close?: boolean }): Promise<void> {
    if (submitting.value || mode.value === 'view') return
    if (!(await validate())) return
    submitting.value = true
    try {
      const result = options.submit ? await options.submit(data, form) : undefined
      options.onSuccess?.(result, form)
      const shouldClose = opts?.close ?? (options.closeOnSuccess !== false)
      if (shouldClose) close()
    } catch (error) {
      if (options.onError) options.onError(error, form)
      else throw error
    } finally {
      submitting.value = false
    }
  }

  /** 调用 remover 删除，缺省删除 form.data */
  async function remove(row?: T): Promise<void> {
    if (removing.value || !options.remover) return
    removing.value = true
    try {
      const result = await options.remover(row ?? data, form)
      options.onSuccess?.(result, form)
    } catch (error) {
      if (options.onError) options.onError(error, form)
      else throw error
    } finally {
      removing.value = false
    }
  }

  /** 恢复打开时的数据快照并清除校验 */
  function reset(): void {
    writeData(snapshot)
    void nextTick(clearValidate)
  }

  /** 关闭弹窗 */
  function close(): void {
    modal.modelValue = false
  }

  // reactive 会将 data 推断为 UnwrapRef<T>，与回调签名 Form<T> 不兼容；
  // 运行时即同一对象，此处断言为 Form<T> 供内部回调传参
  const form = reactive({
    modal,
    mode,
    data,
    changes,
    rules,
    loading: computed(() => loading.value),
    submitting: computed(() => submitting.value),
    removing: computed(() => removing.value),
    isCreate: computed(() => mode.value === 'create' || mode.value === 'copy'),
    isEdit: computed(() => mode.value === 'edit'),
    isView: computed(() => mode.value === 'view'),
    create,
    edit,
    copy,
    view,
    submit,
    remove,
    validate,
    reset,
    close,
    [formValidatorKey]: null as FormValidator | null,
  }) as unknown as Form<T>

  return form
}

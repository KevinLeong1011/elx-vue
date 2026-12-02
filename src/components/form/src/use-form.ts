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

/** useForm 配置项 */
export interface UseFormOptions<T extends Record<string, any> = Record<string, any>> {
  /** 默认表单数据（新增时的初始值），深克隆为 form.data */
  data?: T
  /** 校验规则，承载为 form.rules，ElxForm 自动绑定；模板上显式传 rules 可覆盖 */
  rules?: FormRules
  /** 主键字段名，默认 'id'；复制新增时自动剔除 */
  idKey?: string
  /** 复制新增时额外剔除的字段（如创建时间等审计字段） */
  copyOmitKeys?: string[]
  /** 各模式标题，用于 form.title，默认 新增 / 编辑 / 复制新增 / 查看 */
  titles?: Partial<Record<FormMode, string>>
  /** 详情加载器：编辑 / 复制 / 查看时按主键加载，返回值写入 form.data */
  loader?: (id: any, form: Form<T>) => T | Promise<T>
  /** 保存器：mode 为 create / copy 时走新增接口，edit 时走更新接口 */
  saver?: (data: T, mode: FormMode, form: Form<T>) => any
  /** 删除器：remove(row) 时以行数据调用 */
  remover?: (data: T, form: Form<T>) => any
  /** 保存 / 删除成功后触发（自动关闭前），常用于提示与刷新列表 */
  onSuccess?: (result: any, form: Form<T>) => void
  /** 失败时触发；未配置时错误继续抛出 */
  onError?: (error: unknown, form: Form<T>) => void
  /** 保存成功后是否自动关闭（form.visible = false），默认 true */
  closeOnSuccess?: boolean
}

/** 响应式表单对象，可直接传递给 ElxForm 的 form 属性 */
export interface Form<T extends Record<string, any> = Record<string, any>> {
  /** 显隐状态，配合 ElDialog 的 v-model 使用 */
  visible: boolean
  /** 当前模式，可写 */
  mode: FormMode
  /** 按模式与 titles 配置推导的标题 */
  readonly title: string
  /** 表单数据，可直接绑定各字段 */
  data: T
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
  /** 打开新增：恢复默认数据并合并 patch */
  create: (patch?: Partial<T>) => void
  /** 打开编辑：写入行数据，配置 loader 时按主键加载详情 */
  edit: (row: Partial<T>) => Promise<void>
  /** 打开复制新增：同编辑加载，但剔除主键与 copyOmitKeys 字段 */
  copy: (row: Partial<T>) => Promise<void>
  /** 打开查看：同编辑加载，表单只读 */
  view: (row: Partial<T>) => Promise<void>
  /** 校验并调用 saver 提交，成功后触发 onSuccess 并按配置关闭 */
  submit: () => Promise<void>
  /** 调用 remover 删除，缺省删除 form.data，成功后触发 onSuccess */
  remove: (row?: T) => Promise<void>
  /** 校验表单（由 ElxForm 注入实现，未挂载时恒通过） */
  validate: () => Promise<boolean>
  /** 恢复打开时的数据快照并清除校验 */
  reset: () => void
  /** 关闭（form.visible = false） */
  close: () => void
}

const defaultTitles: Record<FormMode, string> = {
  create: '新增',
  edit: '编辑',
  copy: '复制新增',
  view: '查看',
}

/**
 * 创建响应式 CRUD 表单对象，把 visible / mode / data / loading 等
 * 传统分散状态与新增、编辑、复制新增、查看、提交、删除动作收拢为单一对象
 *
 * @example
 * const form = useForm({
 *   data: { name: '', department: '' },
 *   saver: (data, mode) => mode === 'edit' ? api.update(data) : api.create(data),
 *   onSuccess: () => { ElMessage.success('保存成功'); pager.load() },
 * })
 * form.create()      // 新增
 * form.edit(row)     // 编辑
 * form.copy(row)     // 复制新增（剔除主键）
 * // 模板中：<ElDialog v-model="form.visible" :title="form.title">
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

  const mode = ref<FormMode>('create')
  const visible = ref(false)
  const loading = ref(false)
  const submitting = ref(false)
  const removing = ref(false)
  // 打开令牌：连续打开不同记录时丢弃过期的 loader 结果
  let openToken = 0

  const title = computed(() => options.titles?.[mode.value] ?? defaultTitles[mode.value])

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

  /** 打开新增：恢复默认数据并合并 patch */
  function create(patch?: Partial<T>): void {
    openToken++
    loading.value = false
    mode.value = 'create'
    writeData(defaults)
    if (patch) Object.assign(data, deepClone(patch))
    snapshot = deepClone(data)
    visible.value = true
    void nextTick(clearValidate)
  }

  /** 打开编辑 / 复制 / 查看：写入行数据，配置 loader 时按主键加载详情 */
  async function open(nextMode: FormMode, row: Partial<T>): Promise<void> {
    const token = ++openToken
    mode.value = nextMode
    writeData(row)
    visible.value = true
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

  const edit = (row: Partial<T>) => open('edit', row)
  const copy = (row: Partial<T>) => open('copy', row)
  const view = (row: Partial<T>) => open('view', row)

  /** 校验并调用 saver 提交 */
  async function submit(): Promise<void> {
    if (submitting.value || mode.value === 'view') return
    if (!(await validate())) return
    submitting.value = true
    try {
      const result = options.saver ? await options.saver(data, mode.value, form) : undefined
      options.onSuccess?.(result, form)
      if (options.closeOnSuccess !== false) close()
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

  /** 关闭 */
  function close(): void {
    visible.value = false
  }

  // reactive 会将 data 推断为 UnwrapRef<T>，与回调签名 Form<T> 不兼容；
  // 运行时即同一对象，此处断言为 Form<T> 供内部回调传参
  const form = reactive({
    visible,
    mode,
    title,
    data,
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

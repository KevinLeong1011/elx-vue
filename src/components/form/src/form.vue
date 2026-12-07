<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElButton, ElForm } from 'element-plus'
import { ElxGrid } from '../../grid'
import { formValidatorKey, useForm } from './use-form'
import type { Form, FormMode } from './use-form'

defineOptions({
  name: 'ElxForm',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** useForm 返回的响应式表单对象；缺省时作为普通表单容器（无 CRUD 动作）使用 */
    form?: Form
    /** 是否禁用（查看模式下自动禁用） */
    disabled?: boolean
    /** 是否显示底部操作区；未显式传入时，有 form 则显示、纯表单容器则隐藏 */
    showFooter?: boolean
    /** 提交按钮文字 */
    submitText?: string
    /** 取消按钮文字 */
    cancelText?: string
    /** 启用网格布局时的列数（数字或 grid-template-columns 轨道写法），未传则保持原生块级堆叠 */
    cols?: number | string
    /** 网格列间距，数字按 px 处理；行间距固定为 0 */
    gap?: number | string
    /** ≥768px 时覆盖 cols */
    sm?: number | string
    /** ≥992px 时覆盖 cols */
    md?: number | string
    /** ≥1200px 时覆盖 cols */
    lg?: number | string
  }>(),
  {
    disabled: false,
    submitText: '保存',
    cancelText: '取消',
    gap: 16,
  },
)

// form 可选：未传入时创建内部兜底对象，让组件退化为普通表单容器
const fallbackForm = useForm()
const resolvedForm = computed(() => props.form ?? fallbackForm)
// showFooter 未显式传入时：有 form 才渲染默认 CRUD 操作区，纯表单容器不显示无用按钮
const showFooterVisible = computed(() => props.showFooter ?? !!props.form)

defineSlots<{
  /** 表单字段区，完全由业务自定义 */
  default?(props: { data: Record<string, any>; mode: FormMode }): any
  /** 底部操作区，缺省渲染 取消 / 保存（查看模式为 关闭） */
  footer?(props: { form: Form }): any
}>()

const formRef = ref<InstanceType<typeof ElForm>>()

// 行间距固定 0，只保留列间距；单值与数字均归一为 “0 <col>” 交给 ElxGrid 行内 gap 直接使用
const gridGap = computed(() => {
  const g = props.gap
  if (g == null) return '0 16px'
  if (typeof g === 'number') return `0 ${g}px`
  // 已是 “行 列” 两段写法时原样透传，方便有例外需求时手动控制
  return g.trim().split(/\s+/).length >= 2 ? g : `0 ${g}`
})

// 校验能力注入 form 对象，form.submit() / form.validate() 依赖于此
onMounted(() => {
  ;(resolvedForm.value as any)[formValidatorKey] = {
    validate: () => formRef.value!.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  }
})

onBeforeUnmount(() => {
  ;(resolvedForm.value as any)[formValidatorKey] = null
})

defineExpose({
  /** 内部 ElForm 实例，可调用 resetFields 等原生方法 */
  formRef,
})
</script>

<template>
  <div class="elx-form" :class="{ 'is-view': resolvedForm.mode === 'view' }">
    <ElForm
      ref="formRef"
      :rules="resolvedForm.rules"
      v-bind="{ labelWidth: 'auto', ...$attrs }"
      :model="resolvedForm.data"
      :disabled="disabled || resolvedForm.mode === 'view'"
    >
      <!-- 启用网格布局时用 ElxGrid 包裹默认插槽，字段项通过 ElxFormItem 声明 colSpan -->
      <ElxGrid
        v-if="cols != null"
        class="elx-form__grid"
        :cols="cols"
        :gap="gridGap"
        :sm="sm"
        :md="md"
        :lg="lg"
      >
        <slot :data="resolvedForm.data" :mode="resolvedForm.mode" />
      </ElxGrid>
      <slot v-else :data="resolvedForm.data" :mode="resolvedForm.mode" />
    </ElForm>
    <div v-if="showFooterVisible" class="elx-form__footer">
      <slot name="footer" :form="resolvedForm">
        <template v-if="resolvedForm.mode !== 'view'">
          <ElButton :disabled="resolvedForm.submitting" @click="resolvedForm.close()">
            {{ cancelText }}
          </ElButton>
          <ElButton
            type="primary"
            :loading="resolvedForm.submitting"
            @click="resolvedForm.submit()"
          >
            {{ submitText }}
          </ElButton>
        </template>
        <ElButton v-else @click="resolvedForm.close()">关闭</ElButton>
      </slot>
    </div>
  </div>
</template>

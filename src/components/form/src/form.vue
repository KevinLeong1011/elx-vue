<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ElButton, ElForm } from 'element-plus'
import { formValidatorKey } from './use-form'
import type { Form, FormMode } from './use-form'

defineOptions({
  name: 'ElxForm',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** useForm 返回的响应式表单对象 */
    form: Form
    /** 是否禁用（查看模式下自动禁用） */
    disabled?: boolean
    /** 是否显示底部操作区 */
    showFooter?: boolean
    /** 提交按钮文字 */
    submitText?: string
    /** 取消按钮文字 */
    cancelText?: string
  }>(),
  {
    disabled: false,
    showFooter: true,
    submitText: '保存',
    cancelText: '取消',
  }
)

defineSlots<{
  /** 表单字段区，完全由业务自定义 */
  default?(props: { data: Record<string, any>; mode: FormMode }): any
  /** 底部操作区，缺省渲染 取消 / 保存（查看模式为 关闭） */
  footer?(props: { form: Form }): any
}>()

const formRef = ref<InstanceType<typeof ElForm>>()

// 校验能力注入 form 对象，form.submit() / form.validate() 依赖于此
onMounted(() => {
  ;(props.form as any)[formValidatorKey] = {
    validate: () => formRef.value!.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  }
})

onBeforeUnmount(() => {
  ;(props.form as any)[formValidatorKey] = null
})

defineExpose({
  /** 内部 ElForm 实例，可调用 resetFields 等原生方法 */
  formRef,
})
</script>

<template>
  <div class="elx-form" :class="{ 'is-view': form.mode === 'view' }">
    <ElForm
      ref="formRef"
      :rules="form.rules"
      v-bind="$attrs"
      :model="form.data"
      :disabled="disabled || form.mode === 'view'"
    >
      <slot :data="form.data" :mode="form.mode" />
    </ElForm>
    <div v-if="showFooter" class="elx-form__footer">
      <slot name="footer" :form="form">
        <template v-if="form.mode !== 'view'">
          <ElButton :disabled="form.submitting" @click="form.close()">
            {{ cancelText }}
          </ElButton>
          <ElButton type="primary" :loading="form.submitting" @click="form.submit()">
            {{ submitText }}
          </ElButton>
        </template>
        <ElButton v-else @click="form.close()">关闭</ElButton>
      </slot>
    </div>
  </div>
</template>
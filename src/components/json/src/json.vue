<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElAlert, ElButton, ElInput } from 'element-plus'
import type { JsonAutosize, JsonInputType, JsonValue } from './types'

defineOptions({
  name: 'ElxJson',
})

const props = withDefaults(
  defineProps<{
    /** 绑定的值 —— 对外输出的是解析后的 JSON 结果 */
    modelValue?: JsonValue
    /** 输入框类型 */
    type?: JsonInputType
    /** textarea 高度自适应，透传给 ElInput */
    autosize?: JsonAutosize
    /** 占位文字 */
    placeholder?: string
    /** 是否禁用 */
    disabled?: boolean
    /** 是否只读 */
    readonly?: boolean
    /** 是否显示清空按钮，透传给 ElInput */
    clearable?: boolean
    /** textarea 显示行数 */
    rows?: number
    /** 是否显示格式化按钮 */
    showFormatButton?: boolean
    /** 格式化缩进空格数 */
    indent?: number
    /** 是否在失焦时自动验证并更新 modelValue */
    validateOnBlur?: boolean
    /** 是否实时验证（输入时只显示错误，不更新 modelValue） */
    liveValidate?: boolean
  }>(),
  {
    modelValue: null,
    type: 'textarea',
    autosize: true,
    placeholder: '请输入JSON字符串',
    disabled: false,
    readonly: false,
    clearable: true,
    rows: 4,
    showFormatButton: true,
    indent: 2,
    validateOnBlur: true,
    liveValidate: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: JsonValue): void
  (e: 'change', value: JsonValue): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
  (e: 'format', value: JsonValue): void
  (e: 'error', message: string): void
  (e: 'valid', valid: boolean): void
}>()

/** 内部输入值 —— 用户实际输入的内容 */
const inputValue = ref<string>('')
/** 错误信息 */
const errorMessage = ref<string>('')

/** 将外部值转换为字符串显示 */
const stringifyValue = (val: unknown): string => {
  if (val === null || val === undefined) {
    return ''
  }
  if (typeof val === 'string') {
    return val
  }
  try {
    return JSON.stringify(val, null, props.indent)
  } catch {
    return String(val)
  }
}

// 监听外部值变化
watch(
  () => props.modelValue,
  (newVal) => {
    // 只有当外部值变化且与当前输入值不同时才更新
    const newStr = stringifyValue(newVal)
    if (newStr !== inputValue.value) {
      inputValue.value = newStr
      errorMessage.value = ''
    }
  },
  { immediate: true },
)

/** 验证 JSON */
const validateJson = (str: string): { valid: boolean; parsed?: JsonValue; error?: string } => {
  if (!str.trim()) {
    return { valid: true, parsed: null }
  }
  try {
    const parsed = JSON.parse(str)
    return { valid: true, parsed }
  } catch (e) {
    return { valid: false, error: (e as Error).message }
  }
}

/** 处理输入 —— 只更新内部值，不触发外部更新 */
const handleInput = (value: string) => {
  inputValue.value = value

  if (props.liveValidate) {
    // 实时验证模式：只显示错误，不更新 modelValue
    const result = validateJson(value)
    errorMessage.value = !result.valid && value.trim() ? result.error || 'JSON格式错误' : ''
    emit('valid', result.valid)
  } else {
    // 非实时验证模式：清除错误，等待失焦验证
    errorMessage.value = ''
  }
}

/** 验证并更新外部值 */
const validateAndUpdate = () => {
  const result = validateJson(inputValue.value)

  if (result.valid) {
    // JSON 有效，更新外部值
    errorMessage.value = ''
    emit('update:modelValue', result.parsed ?? null)
    emit('change', result.parsed ?? null)
    emit('valid', true)
  } else {
    // JSON 无效
    if (inputValue.value.trim()) {
      errorMessage.value = result.error || 'JSON格式错误'
    } else {
      // 空值
      errorMessage.value = ''
      emit('update:modelValue', null)
      emit('change', null)
    }
    emit('valid', false)
    emit('error', result.error || 'JSON格式错误')
  }
}

/** 处理失焦 */
const handleBlur = (event: FocusEvent) => {
  if (props.validateOnBlur) {
    validateAndUpdate()
  }
  emit('blur', event)
}

/** 处理聚焦 */
const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

/** 处理清空 */
const handleClear = () => {
  inputValue.value = ''
  errorMessage.value = ''
  emit('update:modelValue', null)
  emit('change', null)
  emit('valid', true)
}

/** 格式化 JSON */
const formatJson = () => {
  if (!inputValue.value.trim()) {
    return
  }
  const result = validateJson(inputValue.value)
  if (!result.valid) {
    errorMessage.value = `格式化失败：${result.error}`
    emit('error', result.error || 'JSON格式错误')
    emit('valid', false)
    return
  }
  const parsed = result.parsed as JsonValue
  inputValue.value = JSON.stringify(parsed, null, props.indent)
  errorMessage.value = ''

  // 格式化后自动更新外部值
  emit('update:modelValue', parsed)
  emit('change', parsed)
  emit('format', parsed)
  emit('valid', true)
}

defineExpose({
  /** 获取当前输入字符串 */
  getRawValue: () => inputValue.value,

  /** 获取解析后的值（尝试解析当前输入，失败返回 null） */
  getParsedValue: () => validateJson(inputValue.value).parsed ?? null,

  /** 手动提交当前输入（验证并回写 modelValue） */
  submit: () => validateAndUpdate(),

  /** 重置为绑定值 */
  reset: () => {
    inputValue.value = stringifyValue(props.modelValue)
    errorMessage.value = ''
  },

  /** 格式化 */
  format: formatJson,

  /** 清空 */
  clear: handleClear,

  /** 当前输入是否为有效 JSON（空内容视为有效） */
  isValid: () => validateJson(inputValue.value).valid,
})
</script>

<template>
  <div class="elx-json">
    <el-input
      v-model="inputValue"
      :type="type"
      :autosize="autosize"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :clearable="clearable"
      :rows="rows"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
      @clear="handleClear"
    />

    <div v-if="showFormatButton && !disabled && !readonly" class="elx-json__toolbar">
      <el-button size="small" text bg @click="formatJson">格式化</el-button>
    </div>

    <div v-if="errorMessage" class="elx-json__error">
      <el-alert type="error" :closable="false" show-icon>
        {{ errorMessage }}
      </el-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElOption, ElSelect } from 'element-plus'
import type { FlagEnumOption } from './types'

defineOptions({
  name: 'ElxFlagEnumSelect',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 位运算合并后的枚举值 */
    modelValue?: number
    /** 按顺序给出文字标签，值自动取 2 的幂（1, 2, 4, 8...）；传了 options 时忽略 */
    labels?: string[]
    /** 直接给出选项（值来自数据字典的 2 的幂），传了就忽略 labels */
    options?: FlagEnumOption[]
    /** 是否额外提供值为 0 的选项，占用 labels 的首项 */
    includeZero?: boolean
  }>(),
  {
    modelValue: undefined,
    labels: undefined,
    options: undefined,
    includeZero: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

const resolvedOptions = computed<FlagEnumOption[]>(() => {
  if (props.options) return props.options
  const labels = props.labels ?? []
  const list: FlagEnumOption[] = []
  if (props.includeZero) {
    list.push({ label: labels[0], value: 0 })
    labels.slice(1).forEach((label, i) => {
      list.push({ label, value: 2 ** i })
    })
  } else {
    labels.forEach((label, i) => {
      list.push({ label, value: 2 ** i })
    })
  }
  return list
})

const selectValue = computed({
  get() {
    if (!props.modelValue) return undefined
    return resolvedOptions.value
      .filter((o) => o.value === 0 || (props.modelValue! & o.value) === o.value)
      .map((o) => o.value)
  },
  set(values: number[]) {
    const value = (values ?? []).reduce((acc, v) => acc | v, 0)
    emit('update:modelValue', value)
    emit('change', value)
  },
})
</script>

<template>
  <el-select class="elx-flag-enum-select" v-bind="$attrs" v-model="selectValue" multiple>
    <el-option
      v-for="opt of resolvedOptions"
      :key="opt.value"
      :label="opt.label"
      :value="opt.value"
      :disabled="opt.disabled"
    />
  </el-select>
</template>

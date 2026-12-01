import { computedAsync } from '@vueuse/core'
import { computed, reactive, ref, watch, type ComputedRef, type Ref } from 'vue'

/** 创建空计算属性的内部函数 */
export function intialComputed<T = any>(initialValue?: T): ComputedRef<T> {
  const internalRef: Ref<T> = ref(initialValue as T) as Ref<T>

  return computed({
    get: () => internalRef.value,
    set: (val: T) => {
      internalRef.value = val
    },
  }) as ComputedRef<T>
}

export const computedAsyncWithState = <T = any>(
  evaluationCallback: () => Promise<T>,
  options: {
    initialValue?: T
    lazy: boolean
    shallow: boolean
  } = { lazy: false, shallow: false },
) => {
  const loading = ref(false)
  const refreshTrigger = ref(0)
  const data = computedAsync(
    async () => {
      const _ = refreshTrigger.value
      return await evaluationCallback()
    },
    options.initialValue,
    {
      evaluating: loading,
      lazy: options.lazy,
      shallow: options.shallow,
    },
  )

  const refresh = () => {
    refreshTrigger.value++
  }

  return reactive({
    get value() {
      return data.value
    },
    loading,
    refresh,
  })
}

export function watchedRef<T = any>(
  options: {
    value?: T
    watchDeep?: boolean
    onInitial?: (value: T) => void
    onChanged?: (args: { oldValue: T; newValue: T }) => void
  } = { value: undefined },
) {
  const rawRef = ref(options.value)
  options.onInitial?.(rawRef.value)

  const refObj = computed({
    get() {
      return rawRef.value
    },
    set(value: T) {
      rawRef.value = value
    },
  })

  watch(
    () => rawRef.value,
    (newValue, oldValue) => {
      options.onChanged?.({ oldValue, newValue })
    },
    { deep: options.watchDeep !== false },
  )

  return refObj
}

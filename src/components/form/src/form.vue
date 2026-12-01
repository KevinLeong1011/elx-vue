<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { ElButton, ElForm } from "element-plus";
import { ElxGrid } from "../../grid";
import { formValidatorKey } from "./use-form";
import type { Form, FormMode } from "./use-form";

defineOptions({
  name: "ElxForm",
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    /** useForm 返回的响应式表单对象 */
    form: Form;
    /** 是否禁用（查看模式下自动禁用） */
    disabled?: boolean;
    /** 是否显示底部操作区 */
    showFooter?: boolean;
    /** 提交按钮文字 */
    submitText?: string;
    /** 取消按钮文字 */
    cancelText?: string;
    /** 启用网格布局时的列数（数字或 grid-template-columns 轨道写法），未传则保持原生块级堆叠 */
    cols?: number | string;
    /** 网格列间距，数字按 px 处理；行间距固定为 0 */
    gap?: number | string;
    /** ≥768px 时覆盖 cols */
    sm?: number | string;
    /** ≥992px 时覆盖 cols */
    md?: number | string;
    /** ≥1200px 时覆盖 cols */
    lg?: number | string;
  }>(),
  {
    disabled: false,
    showFooter: true,
    submitText: "保存",
    cancelText: "取消",
    gap: 16,
  },
);

defineSlots<{
  /** 表单字段区，完全由业务自定义 */
  default?(props: { data: Record<string, any>; mode: FormMode }): any;
  /** 底部操作区，缺省渲染 取消 / 保存（查看模式为 关闭） */
  footer?(props: { form: Form }): any;
}>();

const formRef = ref<InstanceType<typeof ElForm>>();

// 行间距固定 0，只保留列间距；单值与数字均归一为 “0 <col>” 交给 ElxGrid 行内 gap 直接使用
const gridGap = computed(() => {
  const g = props.gap;
  if (g == null) return "0 16px";
  if (typeof g === "number") return `0 ${g}px`;
  // 已是 “行 列” 两段写法时原样透传，方便有例外需求时手动控制
  return g.trim().split(/\s+/).length >= 2 ? g : `0 ${g}`;
});

// 校验能力注入 form 对象，form.submit() / form.validate() 依赖于此
onMounted(() => {
  (props.form as any)[formValidatorKey] = {
    validate: () => formRef.value!.validate(),
    clearValidate: () => formRef.value?.clearValidate(),
  };
});

onBeforeUnmount(() => {
  (props.form as any)[formValidatorKey] = null;
});

defineExpose({
  /** 内部 ElForm 实例，可调用 resetFields 等原生方法 */
  formRef,
});
</script>

<template>
  <div class="elx-form" :class="{ 'is-view': form.mode === 'view' }">
    <ElForm
      ref="formRef"
      :rules="form.rules"
      v-bind="{ labelWidth: 'auto', ...$attrs }"
      :model="form.data"
      :disabled="disabled || form.mode === 'view'"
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
        <slot :data="form.data" :mode="form.mode" />
      </ElxGrid>
      <slot v-else :data="form.data" :mode="form.mode" />
    </ElForm>
    <div v-if="showFooter" class="elx-form__footer">
      <slot name="footer" :form="form">
        <template v-if="form.mode !== 'view'">
          <ElButton :disabled="form.submitting" @click="form.close()">
            {{ cancelText }}
          </ElButton>
          <ElButton
            type="primary"
            :loading="form.submitting"
            @click="form.submit()"
          >
            {{ submitText }}
          </ElButton>
        </template>
        <ElButton v-else @click="form.close()">关闭</ElButton>
      </slot>
    </div>
  </div>
</template>

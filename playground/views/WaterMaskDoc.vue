<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { WaterMaskVariant } from 'elx-vue'

const variant = ref<WaterMaskVariant>('flow')
const active = ref(true)
const animated = ref(true)
const block = ref(false)
const opacity = ref(1)
const blur = ref(8)
const duration = ref(6)
const scale = ref(14)

const basicCode = `<template>
  <ElxWaterMask variant="flow" :blur="8" :duration="6">
    <article class="poster">容器内容，蒙层只铺满这个盒子</article>
  </ElxWaterMask>
</template>`

const switchCode = `<template>
  <el-radio-group v-model="variant">
    <el-radio-button value="frost">磨砂</el-radio-button>
    <el-radio-button value="flow">流动</el-radio-button>
    <el-radio-button value="ripple">液态</el-radio-button>
  </el-radio-group>

  <ElxWaterMask :variant="variant" v-model:opacity="opacity" :blur="blur">
    <article class="poster">切换不同 variant 观察差异</article>
  </ElxWaterMask>
</template>`

const blockCode = `<template>
  <!-- block 为 true 时蒙层拦截点击，常用于「加载中锁定」 -->
  <ElxWaterMask variant="frost" block>
    <div class="form">被锁定的表单区域，点击无效</div>
  </ElxWaterMask>
</template>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '参数', width: '150px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '210px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const attrRows = [
  {
    name: 'variant',
    desc: "蒙层效果：'frost' 磨砂玻璃，'flow' 光影流动，'ripple' 液态扭曲",
    type: "'frost' | 'flow' | 'ripple'",
    default: "'frost'",
  },
  { name: 'active', desc: '是否显示蒙层，false 时淡出隐藏', type: 'boolean', default: 'true' },
  { name: 'opacity', desc: '蒙层整体强度（不透明度 0~1）', type: 'number', default: '1' },
  { name: 'blur', desc: 'backdrop 模糊半径（px），三种效果通用', type: 'number', default: '8' },
  {
    name: 'duration',
    desc: '动画循环时长（秒），仅 animated 为 true 生效',
    type: 'number',
    default: '6',
  },
  { name: 'scale', desc: '液态扭曲湍流强度，仅 ripple 生效', type: 'number', default: '14' },
  { name: 'animated', desc: '是否运行动画，关闭后为静态蒙层', type: 'boolean', default: 'true' },
  {
    name: 'block',
    desc: '为 true 时蒙层拦截指针事件，内容不可交互',
    type: 'boolean',
    default: 'false',
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '150px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'default', desc: '被蒙层覆盖的容器内容' }]
</script>

<template>
  <div>
    <h1>WaterMask 水感蒙层</h1>
    <p class="docs-lead">
      只作用于自身容器（非全屏）的蒙层组件，提供磨砂玻璃、光影流动、液态扭曲三种「水感」效果， 通过
      <code>variant</code> 切换，强度、模糊、动画时长均可调，样式全部基于 Element Plus
      主题变量，自动跟随明暗主题。
    </p>

    <h2>交互调试台</h2>
    <DemoBlock
      title="交互调试台"
      description="切换 variant 与各项参数，实时观察蒙层差异。容器背后放了渐变与文字，便于看清模糊与流动。"
      :code="switchCode"
    >
      <div class="ctrl">
        <el-radio-group v-model="variant" size="small">
          <el-radio-button value="frost">磨砂 frost</el-radio-button>
          <el-radio-button value="flow">流动 flow</el-radio-button>
          <el-radio-button value="ripple">液态 ripple</el-radio-button>
        </el-radio-group>
      </div>
      <div class="ctrl">
        <span class="ctrl-label">opacity</span>
        <el-slider v-model="opacity" :min="0" :max="1" :step="0.05" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">blur</span>
        <el-slider v-model="blur" :min="0" :max="24" :step="1" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">duration</span>
        <el-slider v-model="duration" :min="2" :max="16" :step="1" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">scale</span>
        <el-slider v-model="scale" :min="4" :max="24" :step="1" :disabled="variant !== 'ripple'" />
      </div>
      <div class="ctrl">
        <el-switch v-model="active" inline-prompt active-text="显" inactive-text="隐" />
        <el-switch v-model="animated" inline-prompt active-text="动" inactive-text="静" />
        <el-switch v-model="block" inline-prompt active-text="锁" inactive-text="通" />
      </div>

      <ElxWaterMask
        :variant="variant"
        :active="active"
        :animated="animated"
        :block="block"
        :opacity="opacity"
        :blur="blur"
        :duration="duration"
        :scale="scale"
      >
        <div class="poster">
          <h3>ElxWaterMask</h3>
          <p>容器级水感蒙层 · 仅覆盖本盒子</p>
          <div class="poster-grid">
            <span v-for="n in 12" :key="n" class="poster-cell">{{ n }}</span>
          </div>
        </div>
      </ElxWaterMask>
    </DemoBlock>

    <h2>固定效果示例</h2>
    <DemoBlock
      title="三种效果并排"
      description="frost 磨砂、flow 流动、ripple 液态并排对比，便于挑选合适的 variant。"
      :code="basicCode"
    >
      <div class="row3">
        <div v-for="v in ['frost', 'flow', 'ripple'] as WaterMaskVariant[]" :key="v">
          <p class="row3-title">{{ v }}</p>
          <ElxWaterMask :variant="v" :blur="9" :duration="6">
            <div class="poster poster--mini">
              <div class="poster-grid">
                <span v-for="n in 6" :key="n" class="poster-cell">{{ n }}</span>
              </div>
            </div>
          </ElxWaterMask>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="锁定态（block）"
      description="block 为 true 时蒙层拦截指针事件，常用于加载/禁用遮罩，光标显示 not-allowed。"
      :code="blockCode"
    >
      <ElxWaterMask variant="frost" :blur="6" block>
        <div class="poster poster--mini">
          <p class="locked-tip">此区域已被锁定，点击无效</p>
        </div>
      </ElxWaterMask>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped>
.ctrl {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}

.ctrl-label {
  width: 64px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.ctrl .el-slider {
  flex: 1;
  max-width: 320px;
}

.poster {
  padding: 20px;
  color: var(--el-color-white, #fff);
  background: linear-gradient(135deg, var(--el-color-primary), var(--el-color-primary-dark-2));
}

.poster--mini {
  min-height: 150px;
}

.poster h3 {
  margin: 0 0 4px;
  font-size: 18px;
}

.poster p {
  margin: 0 0 14px;
  font-size: 13px;
  opacity: 0.9;
}

.poster-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.poster--mini .poster-grid {
  grid-template-columns: repeat(3, 1fr);
}

.poster-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  font-size: 14px;
  background: color-mix(in srgb, var(--el-color-white, #fff) 22%, transparent);
  border-radius: var(--el-border-radius-base);
}

.locked-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  margin: 0;
  font-size: 14px;
}

.row3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.row3-title {
  margin: 0 0 6px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 768px) {
  .row3 {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const offset = ref(36)
const spread = ref(30)
const amplitude = ref(1.5)
const duration = ref(3)
const animated = ref(true)
const pinColor = ref('')

const basicCode = `<template>
  <ElxHanging :offset="36" :amplitude="1.5">
    <div class="note">便签内容，图钉与两条吊绳挂在盒子上方</div>
  </ElxHanging>
</template>`

const tuneCode = `<template>
  <ElxHanging
    :offset="offset"
    :spread="spread"
    :amplitude="amplitude"
    :duration="duration"
    :animated="animated"
    :pin-color="pinColor"
  >
    <el-card>参数实时可调</el-card>
  </ElxHanging>
</template>`

const multiCode = `<template>
  <div class="board">
    <ElxHanging v-for="note in notes" :key="note.text" :pin-color="note.color" :amplitude="2">
      <div class="note">{{ note.text }}</div>
    </ElxHanging>
  </div>
</template>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '参数', width: '150px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '140px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const attrRows = [
  {
    name: 'offset',
    desc: '图钉针尖到容器上边框的垂直距离（px），即吊绳长度',
    type: 'number',
    default: '36',
  },
  {
    name: 'spread',
    desc: '挂点相对中线（50%）的横向偏移（%，两条绳分别挂在 50%±spread 处）',
    type: 'number',
    default: '30',
  },
  { name: 'amplitude', desc: '钟摆摆动幅度（度）', type: 'number', default: '1.5' },
  {
    name: 'duration',
    desc: '摆动动画循环时长（秒），仅 animated 为 true 生效',
    type: 'number',
    default: '3',
  },
  {
    name: 'animated',
    desc: '是否运行摆动动画，关闭后为静态悬挂',
    type: 'boolean',
    default: 'true',
  },
  { name: 'pinColor', desc: '图钉颜色，缺省跟随 EP 主题 danger 色', type: 'string', default: "''" },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '150px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'default', desc: '被悬挂的容器内容' }]

const notes = [
  { text: '今日截止', color: '', tip: 'danger（默认）' },
  { text: '待评审', color: '#409eff', tip: 'primary' },
  { text: '已归档', color: '#909399', tip: 'info' },
]
</script>

<template>
  <div>
    <h1>Hanging 悬挂效果</h1>
    <p class="docs-lead">
      模仿图钉悬挂容器的特殊效果组件：一枚图钉钉在顶部，两条吊绳从针尖分别连到容器上边框的左右挂点，
      容器以针尖为支点做轻微钟摆摆动。吊绳长度、挂点间距、摆动幅度/时长、图钉颜色均可调， 样式基于
      Element Plus 主题变量，自动跟随明暗主题。
    </p>

    <h2>交互调试台</h2>
    <DemoBlock
      title="交互调试台"
      description="调整绳长、挂点、摆幅与图钉颜色，实时观察悬挂姿态。关闭动画开关可切换为静态悬挂。"
      :code="tuneCode"
    >
      <div class="ctrl">
        <span class="ctrl-label">offset</span>
        <el-slider v-model="offset" :min="16" :max="90" :step="1" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">spread</span>
        <el-slider v-model="spread" :min="6" :max="46" :step="1" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">amplitude</span>
        <el-slider v-model="amplitude" :min="0" :max="6" :step="0.5" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">duration</span>
        <el-slider v-model="duration" :min="1" :max="8" :step="0.5" :disabled="!animated" />
      </div>
      <div class="ctrl">
        <span class="ctrl-label">pinColor</span>
        <el-color-picker
          v-model="pinColor"
          size="small"
          :predefine="['#f56c6c', '#409eff', '#67c23a', '#e6a23c', '#909399']"
        />
        <el-switch v-model="animated" inline-prompt active-text="动" inactive-text="静" />
      </div>

      <div class="stage">
        <ElxHanging
          :offset="offset"
          :spread="spread"
          :amplitude="amplitude"
          :duration="duration"
          :animated="animated"
          :pin-color="pinColor"
          class="stage-item"
        >
          <div class="note">
            <h3>ElxHanging</h3>
            <p>图钉 + 双绳悬挂容器<br />摆动以针尖为支点</p>
          </div>
        </ElxHanging>
      </div>
    </DemoBlock>

    <h2>固定效果示例</h2>
    <DemoBlock
      title="留言板：多枚不同颜色的图钉"
      description="pinColor 传空串时跟随主题 danger 色，也可指定任意颜色；多个 ElxHanging 并排即成软木板留言板。"
      :code="multiCode"
    >
      <div class="board">
        <ElxHanging
          v-for="note in notes"
          :key="note.text"
          :pin-color="note.color"
          :amplitude="2"
          :offset="30"
        >
          <div class="note note--mini">
            <p>{{ note.text }}</p>
            <small>{{ note.tip }}</small>
          </div>
        </ElxHanging>
      </div>
    </DemoBlock>

    <DemoBlock
      title="搭配 ElCard 静态悬挂"
      description="animated 关闭后为静态悬挂，适合作为页面里的小公告牌。"
      :code="basicCode"
    >
      <div class="stage">
        <ElxHanging :animated="false" :offset="44" class="stage-item">
          <el-card style="width: 320px">
            <template #header>公告</template>
            <p style="margin: 0; font-size: 13px; color: var(--el-text-color-secondary)">
              本周五 18:00 例行维护，请提前保存工作内容。
            </p>
          </el-card>
        </ElxHanging>
      </div>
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
  width: 72px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.ctrl .el-slider {
  flex: 1;
  max-width: 320px;
}

.stage {
  display: flex;
  justify-content: center;
  padding: 12px 0 24px;
}

.stage-item {
  width: min(320px, 100%);
}

.note {
  padding: 18px 20px;
  background: var(--el-color-warning-light-9);
  border: 1px solid var(--el-color-warning-light-5);
  border-radius: var(--el-border-radius-small);
  box-shadow: var(--el-box-shadow-light);
}

.note h3 {
  margin: 0 0 6px;
  font-size: 16px;
  color: var(--el-color-warning-dark-2);
}

.note p {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--el-text-color-primary);
}

.note--mini {
  width: 150px;
  padding: 14px 16px;
}

.note--mini p {
  margin: 0 0 4px;
  font-weight: 600;
}

.note--mini small {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.board {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
  padding-bottom: 12px;
}
</style>

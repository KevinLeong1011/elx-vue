import { describe, expect, it } from 'vitest'
import { computed, ref, toValue } from 'vue'
import { defaultConfig, mergeConfig, resolveProps } from '../../src/config'
import type { ConfigNamespaces, PartialGlobalConfig } from '../../src/config'

const tableKeys = [
  'toolbar',
  'searchable',
  'columnConfig',
  'remote',
  'uploadable',
  'templateUrl',
  'exportable',
  'exportFileName',
  'paginationProps',
] as const

/** 接入全局配置前 ElxTable 的内置默认值，必须逐项一致，否则即为回归 */
const originalDefaults = {
  toolbar: undefined,
  searchable: false,
  columnConfig: false,
  remote: false,
  uploadable: false,
  templateUrl: undefined,
  exportable: false,
  exportFileName: 'export',
  paginationProps: undefined,
}

describe('defaultConfig 内置默认值', () => {
  it('与 ElxTable 原先写在 withDefaults 里的默认值一致', () => {
    expect(defaultConfig.table).toEqual(originalDefaults)
  })
})

describe('mergeConfig', () => {
  it('无配置时返回内置默认值', () => {
    expect(mergeConfig()).toEqual(defaultConfig)
    expect(mergeConfig(undefined)).toEqual(defaultConfig)
  })

  it('命名空间内逐键覆盖，未提供的键保持默认', () => {
    const config = mergeConfig({ table: { exportFileName: 'report' } })
    expect(config.table.exportFileName).toBe('report')
    expect(config.table.searchable).toBe(false)
  })

  it('显式 undefined 的键不会抹掉上层配置', () => {
    const config = mergeConfig(
      { table: { exportFileName: 'report' } },
      { table: { exportFileName: undefined } },
    )
    expect(config.table.exportFileName).toBe('report')
  })

  it('null / 空对象参数原样返回基底', () => {
    expect(mergeConfig({}, null as unknown as PartialGlobalConfig)).toEqual(defaultConfig)
  })

  it('多来源按顺序叠加，后者胜出', () => {
    const config = mergeConfig({ table: { remote: true } }, { table: { remote: false } })
    expect(config.table.remote).toBe(false)
  })

  it('合并结果不影响内置默认值', () => {
    const config = mergeConfig({ table: { exportFileName: 'report' } })
    config.table.searchable = true
    expect(defaultConfig.table.exportFileName).toBe('export')
    expect(defaultConfig.table.searchable).toBe(false)
    expect(mergeConfig().table.searchable).toBe(false)
  })

  it('未知命名空间原样透传（后续新增组件无需改动合并逻辑）', () => {
    const config = mergeConfig({
      wizard: { step: 2 },
    } as unknown as PartialGlobalConfig) as ConfigNamespaces & { wizard: { step: number } }
    expect(config.wizard.step).toBe(2)
    expect(config.table.exportFileName).toBe('export')
  })
})

describe('resolveProps', () => {
  it('显式 prop 胜出，包括显式传入的 false', () => {
    const config = mergeConfig({ table: { columnConfig: true, exportable: 'backend' } })
    const resolved = resolveProps(
      'table',
      { columnConfig: false, exportable: false },
      config,
      tableKeys,
    )
    expect(resolved.columnConfig).toBe(false)
    expect(resolved.exportable).toBe(false)
  })

  it('未传的 prop 取全局配置', () => {
    const config = mergeConfig({ table: { columnConfig: true, exportFileName: 'report' } })
    const resolved = resolveProps('table', {}, config, tableKeys)
    expect(resolved.columnConfig).toBe(true)
    expect(resolved.exportFileName).toBe('report')
  })

  it('无全局配置时取内置默认值', () => {
    const resolved = resolveProps('table', {}, mergeConfig(), tableKeys)
    expect(resolved).toEqual(originalDefaults)
  })

  it('空字符串等假值同样算显式传值', () => {
    const config = mergeConfig({ table: { exportFileName: 'report' } })
    const resolved = resolveProps('table', { exportFileName: '' }, config, tableKeys)
    expect(resolved.exportFileName).toBe('')
  })

  it('searchable 传数组时原样保留', () => {
    const resolved = resolveProps('table', { searchable: ['name'] }, mergeConfig(), tableKeys)
    expect(resolved.searchable).toEqual(['name'])
  })

  it('不在 keys 列表中的 prop 不参与解析', () => {
    const config = mergeConfig({ table: { remote: true } })
    const resolved = resolveProps('table', { remote: undefined }, config, ['searchable'])
    expect('remote' in resolved).toBe(false)
  })

  it('toolbar 无内置默认值，未配置时保持 undefined 以沿用自动推导', () => {
    const resolved = resolveProps('table', {}, mergeConfig(), tableKeys)
    expect(resolved.toolbar).toBeUndefined()
  })

  it('toolbar 可被全局配置强制打开或关闭', () => {
    expect(
      resolveProps('table', {}, mergeConfig({ table: { toolbar: true } }), tableKeys).toolbar,
    ).toBe(true)
    const off = resolveProps('table', {}, mergeConfig({ table: { toolbar: false } }), tableKeys)
    expect(off.toolbar).toBe(false)
  })

  it('响应式配置在 computed 中按最新值解析', () => {
    const source = ref<PartialGlobalConfig>({ table: { exportFileName: 'a' } })
    const props = ref({ exportFileName: undefined as string | undefined })
    const resolved = computed(() =>
      resolveProps('table', props.value, mergeConfig(toValue(source)), ['exportFileName']),
    )
    expect(resolved.value.exportFileName).toBe('a')

    source.value = { table: { exportFileName: 'b' } }
    expect(resolved.value.exportFileName).toBe('b')

    props.value = { exportFileName: 'own' }
    expect(resolved.value.exportFileName).toBe('own')
  })
})

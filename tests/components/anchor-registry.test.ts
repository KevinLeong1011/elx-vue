import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import {
  createAnchorRegistry,
  getAnchorRegistry,
  removeAnchorRegistry,
} from '../../src/components/anchor/src/registry'
import { ANCHOR_ATTR } from '../../src/components/anchor/src/types'
import type { AnchorRegistry } from '../../src/components/anchor/src/types'

/** 最小元素桩：registry 只依赖 attributes 与 rect/isConnected */
function createFakeEl(usable = true): HTMLElement {
  const attrs = new Map<string, string>()
  return {
    isConnected: true,
    setAttribute: (name: string, value: string) => void attrs.set(name, value),
    getAttribute: (name: string) => attrs.get(name) ?? null,
    removeAttribute: (name: string) => void attrs.delete(name),
    getBoundingClientRect: () => ({
      width: usable ? 100 : 0,
      height: usable ? 50 : 0,
    }),
  } as unknown as HTMLElement
}

describe('anchor registry', () => {
  let registry: AnchorRegistry

  beforeEach(() => {
    registry = createAnchorRegistry('test')
  })

  afterEach(() => {
    removeAnchorRegistry('test')
  })

  it('lists targets sorted by order then registration sequence', () => {
    registry.add({ key: 'b', el: createFakeEl() })
    registry.add({ key: 'a', el: createFakeEl(), order: 1 })
    registry.add({ key: 'c', el: createFakeEl(), order: -1 })
    expect(registry.list().map((t) => t.key)).toEqual(['c', 'b', 'a'])
  })

  it('marks the element with the anchor attribute', () => {
    const el = createFakeEl()
    registry.add({ key: 'intro', el })
    expect(el.getAttribute(ANCHOR_ATTR)).toBe('intro')
    registry.remove(el)
    expect(el.getAttribute(ANCHOR_ATTR)).toBeNull()
  })

  it('updates in place when the same element re-registers the same key', () => {
    const el = createFakeEl()
    registry.add({ key: 'x', el, order: 1 })
    registry.add({ key: 'x', el, order: 1, meta: { title: 'X' } })
    expect(registry.list()).toHaveLength(1)
    expect(registry.getAnchor('x')?.meta).toEqual({ title: 'X' })
  })

  it('moves an element to a new key when re-registered with a different one', () => {
    const el = createFakeEl()
    registry.add({ key: 'old', el })
    registry.add({ key: 'new', el })
    expect(registry.getAnchor('old')).toBeUndefined()
    expect(registry.getAnchor('new')).toBeDefined()
  })

  it('bumps the revision on mutations', () => {
    const before = registry.revision.value
    const el = createFakeEl()
    registry.add({ key: 'a', el })
    expect(registry.revision.value).toBeGreaterThan(before)
    registry.remove(el)
    expect(registry.list()).toHaveLength(0)
  })

  it('resolves the first usable element for a key', () => {
    const hidden = createFakeEl(false)
    const visible = createFakeEl()
    registry.add({ key: 'dup', el: hidden, order: 0 })
    registry.add({ key: 'dup', el: visible, order: 1 })
    expect(registry.getEl('dup')).toBe(visible)
  })

  it('returns null for unregistered or hidden-only keys', () => {
    expect(registry.getEl('missing')).toBeNull()
    registry.add({ key: 'hidden', el: createFakeEl(false) })
    expect(registry.getEl('hidden')).toBeNull()
  })

  it('isolates namespaces', () => {
    const other = getAnchorRegistry('other-ns')
    other.add({ key: 'only-in-other', el: createFakeEl() })
    expect(registry.getAnchor('only-in-other')).toBeUndefined()
    removeAnchorRegistry('other-ns')
  })
})

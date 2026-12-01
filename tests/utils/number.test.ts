import { describe, expect, it } from 'vitest'
import { round } from '../../src/utils/number'

describe('round', () => {
  it('常规小数位四舍五入', () => {
    expect(round(1.4, 1)).toBe(1.4)
    expect(round(1.234, 2)).toBe(1.23)
    expect(round(1.235, 2)).toBe(1.24)
    expect(round(2.5)).toBe(3)
  })

  it('修正二进制浮点误差（朴素乘除写法会得到 1 / 2.67）', () => {
    // Math.round(1.005 * 100) / 100 => 1
    expect(round(1.005, 2)).toBe(1.01)
    // Math.round(2.675 * 100) / 100 => 2.67
    expect(round(2.675, 2)).toBe(2.68)
  })

  it('负数半值与正数对称（远离零方向进位）', () => {
    expect(round(-1.005, 2)).toBe(-1.01)
    expect(round(-0.5)).toBe(-1)
    expect(round(-2.5)).toBe(-3)
    expect(round(-1.234, 2)).toBe(-1.23)
  })

  it('处理科学计数法字面量输入（拆分指数叠加位移）', () => {
    // String(1.23456789e-7) === '1.23456789e-7'，朴素拼接会得到 '1.23456789e-7e9' 导致 NaN
    expect(round(1.23456789e-7, 9)).toBe(1.23e-7)
    expect(round(1e-7, 9)).toBe(1e-7)
    expect(round(1.5e21, 2)).toBe(1.5e21)
    expect(round(1.2345e-7, 9)).toBe(1.23e-7)
  })

  it('负数位向整数位进位', () => {
    expect(round(1234.5678, -2)).toBe(1200)
    expect(round(1250, -2)).toBe(1300)
  })

  it('非有限值原样透传', () => {
    expect(Number.isNaN(round(NaN, 2))).toBe(true)
    expect(round(Infinity, 2)).toBe(Infinity)
    expect(round(-Infinity, 2)).toBe(-Infinity)
  })

  it('边界值与零位不变', () => {
    expect(round(0, 2)).toBe(0)
    expect(round(1)).toBe(1)
    expect(round(-0.4, 0)).toBe(0)
  })
})

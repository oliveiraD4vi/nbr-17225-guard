import { afterEach, describe, expect, it } from 'vitest'
import {
  getColorOverBackground,
  getContrastRatio,
  getEffectiveBackgroundColor,
  parseCssColor,
  rgbToHex,
} from '@/utils/color-contrast'

function render(html: string): HTMLElement {
  document.body.innerHTML = html
  const target = document.body.querySelector<HTMLElement>('[data-target]')
  if (!target) throw new Error('The markup has no element marked with data-target.')
  return target
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('getContrastRatio', () => {
  // Reference values from the WCAG contrast formula.
  it.each([
    ['#000000', '#ffffff', 21],
    ['#ffffff', '#ffffff', 1],
    ['#767676', '#ffffff', 4.54],
    ['#949494', '#ffffff', 3.03],
    ['#595959', '#ffffff', 7],
    ['#0000ff', '#ffffff', 8.59],
  ])('%s on %s is %s:1', (foreground, background, expected) => {
    expect(getContrastRatio(foreground, background)).toBeCloseTo(expected, 2)
  })

  it('does not depend on which color is the text', () => {
    expect(getContrastRatio('#ffffff', '#767676')).toBe(getContrastRatio('#767676', '#ffffff'))
  })
})

describe('rgbToHex', () => {
  it.each([
    ['rgb(0, 0, 0)', '#000000'],
    ['rgb(255, 255, 255)', '#ffffff'],
    ['rgb(118, 118, 118)', '#767676'],
    ['rgba(10, 20, 30, 0.5)', '#0a141e'],
    ['oklch(0 0 0)', '#000000'],
    ['oklch(1 0 0)', '#ffffff'],
    ['color(srgb 1 0 0)', '#ff0000'],
    ['lab(0 0 0)', '#000000'],
  ])('%s → %s', (color, expected) => {
    expect(rgbToHex(color)).toBe(expected)
  })
})

describe('getEffectiveBackgroundColor', () => {
  it.each([
    [
      'the element own background',
      '<p data-target style="background: rgb(0, 0, 128)">X</p>',
      'rgb(0, 0, 128)',
    ],
    [
      'the closest ancestor with a background',
      '<div style="background: rgb(20, 40, 60)"><div><p data-target>X</p></div></div>',
      'rgb(20, 40, 60)',
    ],
    ['white when nothing paints a background', '<p data-target>X</p>', 'rgb(255, 255, 255)'],
    [
      'a translucent background over white',
      '<p data-target style="background: rgba(0, 0, 0, 0.5)">X</p>',
      'rgb(128, 128, 128)',
    ],
    [
      'a translucent background over the ancestor color',
      '<div style="background: rgb(0, 0, 0)"><p data-target style="background: rgba(255, 255, 255, 0.5)">X</p></div>',
      'rgb(128, 128, 128)',
    ],
    [
      'two translucent layers over an opaque ancestor',
      '<div style="background: rgb(0, 0, 255)"><div style="background: rgba(255, 0, 0, 0.5)"><p data-target style="background: rgba(0, 255, 0, 0.5)">X</p></div></div>',
      'rgb(64, 128, 64)',
    ],
    [
      'a background color written in oklch()',
      '<div style="background: oklch(0 0 0)"><p data-target>X</p></div>',
      'rgb(0, 0, 0)',
    ],
    [
      'a translucent oklch() background over the ancestor color',
      '<div style="background: rgb(0, 0, 0)"><p data-target style="background: oklch(1 0 0 / 0.5)">X</p></div>',
      'rgb(128, 128, 128)',
    ],
  ])('%s', (_, html, expected) => {
    expect(getEffectiveBackgroundColor(render(html))).toBe(expected)
  })
})

describe('parseCssColor', () => {
  it.each([
    ['rgb(10, 20, 30)', { red: 10, green: 20, blue: 30, alpha: 1 }],
    ['rgba(10, 20, 30, 0.25)', { red: 10, green: 20, blue: 30, alpha: 0.25 }],
    ['rgb(10 20 30 / 0.25)', { red: 10, green: 20, blue: 30, alpha: 0.25 }],
    ['oklch(0 0 0)', { red: 0, green: 0, blue: 0, alpha: 1 }],
    ['transparent', { red: 0, green: 0, blue: 0, alpha: 0 }],
  ])('%s', (value, expected) => {
    expect(parseCssColor(value)).toEqual(expected)
  })

  it.each(['none', 'url(#gradient)', ''])('%s is not a color', (value) => {
    expect(parseCssColor(value)).toBeNull()
  })
})

describe('getColorOverBackground', () => {
  it.each([
    ['an opaque color stays as it is', 'rgb(10, 20, 30)', 'rgb(255, 255, 255)', 'rgb(10, 20, 30)'],
    ['30 % black over white', 'rgba(0, 0, 0, 0.3)', 'rgb(255, 255, 255)', 'rgb(179, 179, 179)'],
    ['half white over black', 'rgba(255, 255, 255, 0.5)', 'rgb(0, 0, 0)', 'rgb(128, 128, 128)'],
    [
      'an oklch() color with alpha',
      'oklch(0 0 0 / 0.3)',
      'rgb(255, 255, 255)',
      'rgb(179, 179, 179)',
    ],
  ])('%s', (_, color, background, expected) => {
    expect(getColorOverBackground(color, background)).toBe(expected)
  })
})

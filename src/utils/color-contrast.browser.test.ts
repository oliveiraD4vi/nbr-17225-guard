import { afterEach, describe, expect, it } from 'vitest'
import { getContrastRatio, getEffectiveBackgroundColor, rgbToHex } from '@/utils/color-contrast'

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
  ])('%s', (_, html, expected) => {
    expect(getEffectiveBackgroundColor(render(html))).toBe(expected)
  })
})

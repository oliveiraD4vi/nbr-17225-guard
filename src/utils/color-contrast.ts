interface RgbaColor {
  red: number
  green: number
  blue: number
  alpha: number
}

const white: RgbaColor = { red: 255, green: 255, blue: 255, alpha: 1 }
const transparent: RgbaColor = { red: 0, green: 0, blue: 0, alpha: 0 }

/**
 * Calcula a razão de contraste WCAG entre duas cores
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const getLuminance = (hex: string) => {
    const rgb = parseInt(hex.slice(1), 16)
    const r = (rgb >> 16) & 255
    const g = (rgb >> 8) & 255
    const b = rgb & 255

    const [rs, gs, bs] = [r, g, b].map((x) => {
      x = x / 255
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
    })

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
  }

  const l1 = getLuminance(hex1)
  const l2 = getLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)

  return (lighter + 0.05) / (darker + 0.05)
}

let colorCanvasContext: CanvasRenderingContext2D | null = null
const parsedColors = new Map<string, RgbaColor | null>()

/**
 * Converts a color to sRGB by painting it. Chrome keeps oklch(), lab() and color() as written in
 * computed styles, and painting is the one conversion the browser does for every syntax. A pixel
 * holds alpha in steps of 1/255, so an alpha written as `/ <alpha>` is read from the value and the
 * color is painted opaque.
 */
function parseColorThroughCanvas(value: string): RgbaColor | null {
  colorCanvasContext ??= document
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true })
  const context = colorCanvasContext
  if (!context) return null

  const alphaPattern = /\s*\/\s*([\d.]+)(%)?\s*\)$/
  const alphaMatch = value.trim().match(alphaPattern)
  const opaqueValue = alphaMatch ? value.trim().replace(alphaPattern, ')') : value

  // An invalid value leaves fillStyle unchanged, so try it after two different known colors.
  context.fillStyle = '#000000'
  context.fillStyle = opaqueValue
  const afterBlack = context.fillStyle
  context.fillStyle = '#ffffff'
  context.fillStyle = opaqueValue
  if (context.fillStyle !== afterBlack) return null

  context.clearRect(0, 0, 1, 1)
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue, pixelAlpha] = context.getImageData(0, 0, 1, 1).data
  const alpha = alphaMatch ? Number(alphaMatch[1]) / (alphaMatch[2] ? 100 : 1) : pixelAlpha / 255
  return { red, green, blue, alpha }
}

/**
 * Reads a CSS color in any syntax as sRGB. `rgb()` and `rgba()`, which is how Chrome serializes
 * most computed colors, are read exactly; anything that is not a color returns null.
 */
export function parseCssColor(value: string): RgbaColor | null {
  const normalized = value.trim().toLowerCase()
  if (!normalized || normalized === 'none') return null
  if (normalized === 'transparent') return transparent

  const rgbMatch = normalized.match(
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%)?)?\s*\)$/,
  )
  if (rgbMatch) {
    const alpha = rgbMatch[4] === undefined ? 1 : Number(rgbMatch[4]) / (rgbMatch[5] ? 100 : 1)
    return {
      red: Number(rgbMatch[1]),
      green: Number(rgbMatch[2]),
      blue: Number(rgbMatch[3]),
      alpha,
    }
  }

  if (!parsedColors.has(normalized)) parsedColors.set(normalized, parseColorThroughCanvas(value))
  return parsedColors.get(normalized) ?? null
}

/** Paints `top` over `bottom` (source-over) without rounding, so layers can be stacked. */
function compositeOver(top: RgbaColor, bottom: RgbaColor): RgbaColor {
  const alpha = top.alpha + bottom.alpha * (1 - top.alpha)
  if (alpha === 0) return transparent

  const channel = (topValue: number, bottomValue: number) =>
    (topValue * top.alpha + bottomValue * bottom.alpha * (1 - top.alpha)) / alpha

  return {
    red: channel(top.red, bottom.red),
    green: channel(top.green, bottom.green),
    blue: channel(top.blue, bottom.blue),
    alpha,
  }
}

function formatRgb(color: RgbaColor): string {
  return `rgb(${Math.round(color.red)}, ${Math.round(color.green)}, ${Math.round(color.blue)})`
}

/**
 * Obtém a cor de fundo efetiva de um elemento: as camadas de fundo do elemento e dos ancestrais,
 * da mais próxima para a mais distante, sobre o branco da tela.
 */
export function getEffectiveBackgroundColor(element: HTMLElement): string {
  let layers = transparent

  for (let current: HTMLElement | null = element; current; current = current.parentElement) {
    const background = parseCssColor(window.getComputedStyle(current).backgroundColor)
    if (background && background.alpha > 0) layers = compositeOver(layers, background)
    if (layers.alpha >= 1) break
  }

  return formatRgb(compositeOver(layers, white))
}

/**
 * The element whose background shows under an outline. The outline is drawn outside the border
 * box, over the parent, unless a negative offset at least as large as its width pulls it inside.
 */
export function getOutlineBackdropElement(element: HTMLElement): HTMLElement {
  const style = window.getComputedStyle(element)
  const drawnInside = parseFloat(style.outlineOffset) <= -parseFloat(style.outlineWidth)
  return drawnInside ? element : (element.parentElement ?? element)
}

/**
 * The color a person sees when a translucent text, border, paint or outline color is painted on
 * `background`.
 */
export function getColorOverBackground(color: string, background: string): string {
  const foreground = parseCssColor(color) ?? transparent
  const backdrop = compositeOver(parseCssColor(background) ?? white, white)
  return formatRgb(compositeOver(foreground, backdrop))
}

/**
 * Converte RGB para HEX
 */
export function rgbToHex(rgb: string): string {
  const color = parseCssColor(rgb)
  if (!color) return '#ffffff'

  return (
    '#' +
    [color.red, color.green, color.blue]
      .map((value) => Math.round(value).toString(16).padStart(2, '0'))
      .join('')
  )
}

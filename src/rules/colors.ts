/**
 * Regras da Seção 5.11 - Uso de cores e contraste
 * ABNT NBR 17225:2025
 */

import { t } from '@/i18n'
import type { Rule, Violation } from '@/types'
import {
  getColorOverBackground,
  getContrastRatio,
  getEffectiveBackgroundColor,
  parseCssColor,
  rgbToHex,
} from '@/utils/color-contrast'
import { createViolation } from '@/utils/violation-factory'
import { isElementPerceptiblyVisible, isElementVisible } from '@/utils/visibility'

function isTransparentColor(value: string): boolean {
  return (parseCssColor(value)?.alpha ?? 0) === 0
}

interface BorderSideContrast {
  borderHex: string
  insideHex: string
  ratio: number
}

/**
 * Measures one side of a component's border against the colors next to it. The background color
 * follows the clip of the last background layer: `border-box` paints it under the border,
 * `padding-box` up to the border, and `content-box` up to the border only where that side has no
 * padding. Elsewhere the surrounding page shows through.
 */
function measureBorderSide(
  styles: CSSStyleDeclaration,
  side: 'top' | 'right' | 'bottom' | 'left',
  componentBackground: string,
  surroundingColor: string,
): BorderSideContrast | null {
  const width = parseFloat(styles.getPropertyValue(`border-${side}-width`))
  const color = styles.getPropertyValue(`border-${side}-color`)
  if (width <= 0 || isTransparentColor(color)) return null

  // Chromium computes one clip value per background layer, so the last value is the last layer's.
  const backgroundClip = styles.backgroundClip.split(',').at(-1)?.trim()
  const padding = parseFloat(styles.getPropertyValue(`padding-${side}`))
  const backgroundUnderBorder = backgroundClip === 'border-box'
  const backgroundReachesBorder =
    backgroundUnderBorder ||
    backgroundClip === 'padding-box' ||
    (backgroundClip === 'content-box' && padding === 0)

  const borderHex = rgbToHex(
    getColorOverBackground(color, backgroundUnderBorder ? componentBackground : surroundingColor),
  )
  const insideHex = rgbToHex(backgroundReachesBorder ? componentBackground : surroundingColor)
  const ratio = Math.max(
    getContrastRatio(borderHex, insideHex),
    getContrastRatio(borderHex, rgbToHex(surroundingColor)),
  )
  return { borderHex, insideHex, ratio }
}

// Large text is 18pt, or 14pt when bold. Computed font sizes are in CSS pixels (1pt = 4/3px).
function isLargeText(styles: CSSStyleDeclaration): boolean {
  const fontSize = Number.parseFloat(styles.fontSize)
  const isBold = Number.parseInt(styles.fontWeight, 10) >= 700
  return fontSize >= 24 || (isBold && fontSize >= 18.66)
}

export const textContrastRule: Rule = {
  id: 'text-contrast',
  nbrReference: '5.11.3',
  name: t('rules.colors.textContrast.name'),
  description: t('rules.colors.textContrast.description'),
  severity: 'error',
  wcagLevel: 'AA',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []
    const seenParents = new Set<HTMLElement>()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null)

    let node
    while ((node = walker.nextNode())) {
      const textNode = node as Text
      const text = textNode.textContent?.trim()
      if (!text) continue

      const parent = textNode.parentElement
      if (!parent || !isElementPerceptiblyVisible(parent) || seenParents.has(parent)) continue
      seenParents.add(parent)

      const bgColor = getEffectiveBackgroundColor(parent)
      const textHex = rgbToHex(
        getColorOverBackground(window.getComputedStyle(parent).color, bgColor),
      )
      const bgHex = rgbToHex(bgColor)
      const ratio = getContrastRatio(textHex, bgHex)
      const minRatio = isLargeText(window.getComputedStyle(parent)) ? 3 : 4.5

      if (ratio < minRatio) {
        violations.push(
          createViolation(textContrastRule, {
            element: parent,
            description: t('rules.colors.textContrast.detail', {
              ratio: ratio.toFixed(2),
              minRatio,
            }),
            message: t('rules.colors.textContrast.message', { ratio: ratio.toFixed(2), minRatio }),
            suggestion: t('rules.colors.textContrast.suggestion'),
            remediationAdvice: t('rules.colors.textContrast.remediation', {
              ratio: ratio.toFixed(2),
              minRatio,
            }),
            contrastDetails: {
              context: 'text',
              foregroundHex: textHex,
              backgroundHex: bgHex,
              measuredRatio: ratio,
              minimumRatio: minRatio,
              foregroundLabel: t('contrast.foreground.text'),
              backgroundLabel: t('contrast.background.surface'),
            },
            customIdPrefix: 'contrast',
          }),
        )
      }
    }

    return violations
  },
}

export const componentContrastRule: Rule = {
  id: 'component-contrast',
  nbrReference: '5.11.4',
  name: t('rules.colors.componentContrast.name'),
  description: t('rules.colors.componentContrast.description'),
  severity: 'error',
  wcagLevel: 'AA',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []
    const components = document.querySelectorAll('button, input, select, textarea, [role="button"]')

    components.forEach((component) => {
      if (!isElementVisible(component as HTMLElement)) return

      const el = component as HTMLElement
      const styles = window.getComputedStyle(el)
      if (isTransparentColor(styles.backgroundColor)) return

      const surroundingColor = getEffectiveBackgroundColor((el.parentElement as HTMLElement) || el)
      const bgColor = getEffectiveBackgroundColor(el)
      // Each side has its own width and color; the side with the lowest contrast is reported.
      const measuredSides = (['top', 'right', 'bottom', 'left'] as const)
        .map((side) => measureBorderSide(styles, side, bgColor, surroundingColor))
        .filter((side) => side !== null)
      if (measuredSides.length === 0) return

      const weakestSide = measuredSides.reduce((weakest, side) =>
        side.ratio < weakest.ratio ? side : weakest,
      )
      const { borderHex, insideHex: bgHex, ratio } = weakestSide
      const surroundingHex = rgbToHex(surroundingColor)

      if (ratio < 3) {
        violations.push(
          createViolation(componentContrastRule, {
            element: el,
            description: t('rules.colors.componentContrast.detail', { ratio: ratio.toFixed(2) }),
            message: t('rules.colors.componentContrast.message', {
              tagName: el.tagName,
              ratio: ratio.toFixed(2),
            }),
            suggestion: t('rules.colors.componentContrast.suggestion'),
            remediationAdvice: t('rules.colors.componentContrast.remediation', {
              ratio: ratio.toFixed(2),
            }),
            contrastDetails: {
              context: 'component',
              foregroundHex: borderHex,
              backgroundHex: bgHex,
              comparisonHex: surroundingHex,
              comparisonLabel: t('contrast.background.adjacent'),
              measuredRatio: ratio,
              minimumRatio: 3,
              foregroundLabel: t('contrast.foreground.border'),
              backgroundLabel: t('contrast.background.component'),
            },
            customIdPrefix: 'component-contrast',
          }),
        )
      }
    })

    return violations
  },
}

export const enhancedTextContrastRule: Rule = {
  id: 'enhanced-text-contrast',
  nbrReference: '5.11.2',
  name: t('rules.colors.enhancedTextContrast.name'),
  description: t('rules.colors.enhancedTextContrast.description'),
  severity: 'warning',
  wcagLevel: 'AAA',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []
    const seenParents = new Set<HTMLElement>()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null)

    let node
    while ((node = walker.nextNode())) {
      const textNode = node as Text
      const text = textNode.textContent?.trim()
      if (!text || text.length < 3) continue

      const parent = textNode.parentElement
      if (!parent || !isElementPerceptiblyVisible(parent) || seenParents.has(parent)) continue
      seenParents.add(parent)

      const styles = window.getComputedStyle(parent)
      const bgColor = getEffectiveBackgroundColor(parent)
      const textHex = rgbToHex(getColorOverBackground(styles.color, bgColor))
      const bgHex = rgbToHex(bgColor)
      const ratio = getContrastRatio(textHex, bgHex)
      const largeText = isLargeText(styles)
      const minimumRatio = largeText ? 3 : 4.5
      const enhancedRatio = largeText ? 4.5 : 7

      if (ratio >= minimumRatio && ratio < enhancedRatio) {
        violations.push(
          createViolation(enhancedTextContrastRule, {
            element: parent,
            description: t('rules.colors.enhancedTextContrast.detail', {
              ratio: ratio.toFixed(2),
              minRatio: enhancedRatio,
            }),
            message: t('rules.colors.enhancedTextContrast.message', {
              ratio: ratio.toFixed(2),
              minRatio: enhancedRatio,
            }),
            suggestion: t('rules.colors.enhancedTextContrast.suggestion'),
            remediationAdvice: t('rules.colors.enhancedTextContrast.remediation', {
              ratio: ratio.toFixed(2),
              minRatio: enhancedRatio,
            }),
            contrastDetails: {
              context: 'text',
              foregroundHex: textHex,
              backgroundHex: bgHex,
              measuredRatio: ratio,
              minimumRatio: enhancedRatio,
              foregroundLabel: t('contrast.foreground.text'),
              backgroundLabel: t('contrast.background.surface'),
            },
            customIdPrefix: 'enhanced-contrast',
          }),
        )
      }
    }

    return violations
  },
}

export const colorRules: Rule[] = [
  enhancedTextContrastRule,
  textContrastRule,
  componentContrastRule,
]

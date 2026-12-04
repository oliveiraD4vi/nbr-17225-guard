import type { Rule } from '@/types'
import { type RuleScenario } from '../../tests/rules/audit-markup'
import { componentContrastRule, enhancedTextContrastRule, textContrastRule } from './colors'

// Contrast against white: #000000 21:1, #595959 7:1, #767676 4.54:1, #949494 3.03:1, #aaaaaa 2.32:1.
const onWhite = (style: string, text = 'Horário de atendimento') =>
  `<div style="background: #ffffff"><p style="${style}">${text}</p></div>`

export const scenarios: Array<[Rule, RuleScenario[]]> = [
  [
    textContrastRule,
    [
      {
        name: 'black body text',
        html: onWhite('color: #000000; font-size: 16px'),
        expected: 'pass',
      },
      {
        name: 'light grey body text',
        html: onWhite('color: #aaaaaa; font-size: 16px'),
        expected: 'finding',
      },
      {
        name: '24px text at 3:1',
        html: onWhite('color: #949494; font-size: 24px'),
        expected: 'pass',
      },
      {
        name: '19px bold text at 3:1',
        html: onWhite('color: #949494; font-size: 19px; font-weight: 700'),
        expected: 'pass',
      },
      {
        // 18px is 13.5pt: bold text is large only from 14pt (18.66px).
        name: '18px bold text at 3:1',
        html: onWhite('color: #949494; font-size: 18px; font-weight: 700'),
        expected: 'finding',
      },
      {
        // 20px is 15pt: not large text, so it still needs 4.5:1.
        name: '20px regular text at 3:1',
        html: onWhite('color: #949494; font-size: 20px'),
        expected: 'finding',
      },
      {
        name: 'black text written in oklch()',
        html: onWhite('color: oklch(0 0 0); font-size: 16px'),
        expected: 'pass',
      },
      {
        name: 'white text on a dark oklch() background',
        html: '<div style="background: oklch(0.2 0 0)"><p style="color: #ffffff; font-size: 16px">Horário de atendimento</p></div>',
        expected: 'pass',
      },
      {
        name: 'white text on a translucent layer over black',
        html: '<div style="background: #000000"><p style="background: rgba(255, 255, 255, 0.1); color: #ffffff; font-size: 16px">Horário de atendimento</p></div>',
        expected: 'pass',
      },
      {
        // 30 % black over white is #b3b3b3, about 2.1:1.
        name: 'translucent black text on white',
        html: onWhite('color: rgba(0, 0, 0, 0.3); font-size: 16px'),
        expected: 'finding',
      },
    ],
  ],
  [
    enhancedTextContrastRule,
    [
      {
        name: 'body text at 7:1',
        html: onWhite('color: #595959; font-size: 16px'),
        expected: 'pass',
      },
      {
        name: 'body text at 4.54:1',
        html: onWhite('color: #767676; font-size: 16px'),
        expected: 'finding',
      },
      {
        name: '20px regular text at 4.54:1',
        html: onWhite('color: #767676; font-size: 20px'),
        expected: 'finding',
      },
      {
        // 54 % black over white is #757575, about 4.6:1: enough for 5.11.3, not for 7:1.
        name: 'translucent black text at 4.54:1',
        html: onWhite('color: rgba(0, 0, 0, 0.54); font-size: 16px'),
        expected: 'finding',
      },
    ],
  ],
  [
    componentContrastRule,
    [
      {
        name: 'button with a dark border',
        html: '<div style="background: #ffffff"><button style="border: 1px solid #767676; background: #ffffff">Enviar</button></div>',
        expected: 'pass',
      },
      {
        name: 'borderless button',
        html: '<div style="background: #ffffff"><button style="border: 0; background: #ffffff">Enviar</button></div>',
        expected: 'pass',
      },
      {
        name: 'input with a faint border',
        html: '<div style="background: #ffffff"><input aria-label="Nome" style="border: 1px solid #dddddd; background: #ffffff"></div>',
        expected: 'finding',
      },
      {
        name: 'button with a black border written in oklch()',
        html: '<div style="background: #ffffff"><button style="border: 1px solid oklch(0 0 0); background: #ffffff">Enviar</button></div>',
        expected: 'pass',
      },
      {
        name: 'input with a faint translucent border',
        html: '<div style="background: #ffffff"><input aria-label="Nome" style="border: 1px solid rgba(0, 0, 0, 0.1); background: #ffffff"></div>',
        expected: 'finding',
      },
      {
        // With padding-box, the grey page shows under the border: about #7a7a7a, 4.3:1 with the field.
        name: 'translucent border over the page, outside a padding-box background',
        html: '<div style="background: #888888"><input aria-label="Nome" style="border: 1px solid rgba(0, 0, 0, 0.1); background: #ffffff; background-clip: padding-box"></div>',
        expected: 'pass',
      },
      {
        // One background layer: the second clip value is discarded, so padding-box applies.
        name: 'translucent border with more clip values than background layers',
        html: '<div style="background: #888888"><input aria-label="Nome" style="border: 1px solid rgba(0, 0, 0, 0.1); background: #ffffff; background-clip: padding-box, border-box"></div>',
        expected: 'pass',
      },
      {
        // With content-box, the grey page also shows in the padding, inside the border.
        name: 'translucent border between grey padding and the grey page',
        html: '<div style="background: #888888"><input aria-label="Nome" style="border: 1px solid rgba(0, 0, 0, 0.1); padding: 4px; background: #ffffff; background-clip: content-box"></div>',
        expected: 'finding',
      },
      {
        name: 'dark border with a different color on each side',
        html: '<div style="background: #ffffff"><input aria-label="Nome" style="border: 1px solid; border-color: #767676 #595959; background: #ffffff"></div>',
        expected: 'pass',
      },
      {
        name: 'faint border with a different color on each side',
        html: '<div style="background: #ffffff"><input aria-label="Nome" style="border: 1px solid; border-color: #dddddd #eeeeee; background: #ffffff"></div>',
        expected: 'finding',
      },
      {
        name: 'dark border with a faint bottom side',
        html: '<div style="background: #ffffff"><input aria-label="Nome" style="border: 1px solid #767676; border-bottom-color: #dddddd; background: #ffffff"></div>',
        expected: 'finding',
      },
    ],
  ],
]

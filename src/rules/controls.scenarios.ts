import type { Rule } from '@/types'
import { type RuleScenario } from '../../tests/rules/audit-markup'
import { buttonSemanticRule, enhancedTargetSizeRule, targetSizeRule } from './controls'

const button = (size: number, label = 'Salvar') =>
  `<button aria-label="${label}" style="width: ${size}px; height: ${size}px; padding: 0; margin: 0"></button>`

export const scenarios: Array<[Rule, RuleScenario[]]> = [
  [
    buttonSemanticRule,
    [
      { name: 'native button', html: '<button>Salvar</button>', expected: 'pass' },
      {
        name: 'div with the button role',
        html: '<div role="button" tabindex="0">Salvar</div>',
        expected: 'pass',
      },
      {
        name: 'div styled as a button',
        html: '<div class="btn btn-primary">Salvar</div>',
        expected: 'review',
      },
      {
        name: 'span with its own pointer cursor',
        html: '<span style="cursor: pointer">Fechar</span>',
        expected: 'review',
      },
      {
        name: 'text inside a link inherits the pointer cursor',
        html: '<a href="/inicio"><span>Início</span></a>',
        expected: 'pass',
      },
      {
        name: 'wrapper around native buttons',
        html: '<div class="btn-group" style="cursor: pointer"><button>Anterior</button><button>Próximo</button></div>',
        expected: 'pass',
      },
      {
        // Elements with inline handlers or tabindex are reported by 5.13.12.
        name: 'styled div with a click handler',
        html: '<div class="btn" onclick="void 0">Salvar</div>',
        expected: 'pass',
      },
    ],
  ],
  [
    targetSizeRule,
    [
      { name: '24px button', html: button(24), expected: 'pass' },
      {
        name: 'small button with room around it',
        html: `<div style="padding: 24px">${button(16)}</div>`,
        expected: 'pass',
      },
      {
        name: 'link inside a sentence',
        html: '<p>Leia a <a href="/politica">política</a> antes de continuar.</p>',
        expected: 'pass',
      },
      {
        name: 'two small buttons touching',
        html: `<div style="display: flex">${button(16, 'Anterior')}${button(16, 'Próximo')}</div>`,
        expected: 'finding',
      },
    ],
  ],
  [
    enhancedTargetSizeRule,
    [
      { name: '44px button', html: button(44), expected: 'pass' },
      {
        name: 'lone 30px button',
        html: `<div style="padding: 44px">${button(30)}</div>`,
        expected: 'finding',
      },
      {
        name: 'two 30px buttons side by side',
        html: `<div style="display: flex">${button(30, 'Anterior')}${button(30, 'Próximo')}</div>`,
        expected: 'finding',
      },
    ],
  ],
]

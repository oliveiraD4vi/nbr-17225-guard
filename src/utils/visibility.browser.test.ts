import { afterEach, describe, expect, it } from 'vitest'
import {
  getFocusableElements,
  getVisibleText,
  isElementFullyInViewport,
  isElementPartiallyInViewport,
  isElementPerceptiblyVisible,
  isElementVisible,
} from '@/utils/visibility'

const srOnly =
  'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap'

function render(html: string): HTMLElement {
  document.body.innerHTML = html
  const target = document.body.querySelector<HTMLElement>('[data-target]')
  if (!target) throw new Error('The markup has no element marked with data-target.')
  return target
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isElementVisible', () => {
  it.each([
    ['plain text', '<p data-target>Texto</p>', true],
    ['the hidden attribute', '<p data-target hidden>Texto</p>', false],
    ['a hidden ancestor', '<div hidden><p data-target>Texto</p></div>', false],
    ['aria-hidden on an ancestor', '<div aria-hidden="true"><p data-target>Texto</p></div>', false],
    ['display: none', '<p data-target style="display: none">Texto</p>', false],
    ['visibility: hidden', '<p data-target style="visibility: hidden">Texto</p>', false],
    ['opacity: 0 on an ancestor', '<div style="opacity: 0"><p data-target>Texto</p></div>', false],
    ['opacity just above zero', '<p data-target style="opacity: 0.02">Texto</p>', true],
    ['no size', '<div data-target style="width: 0; height: 0; overflow: hidden">X</div>', false],
    ['screen-reader-only text', `<span data-target style="${srOnly}">Texto</span>`, true],
    ['a highlight added by the extension', '<div data-target id="nbr-highlight-1">X</div>', false],
  ])('%s → %s', (_, html, expected) => {
    expect(isElementVisible(render(html))).toBe(expected)
  })
})

describe('isElementPerceptiblyVisible', () => {
  it.each([
    ['plain text', '<p data-target>Texto</p>', true],
    ['clipped to one pixel', `<span data-target style="${srOnly}">Texto</span>`, false],
    [
      'inside a clipped container',
      `<div style="${srOnly}"><span data-target>Texto</span></div>`,
      false,
    ],
    ['a sr-only class', '<span data-target class="sr-only">Texto</span>', false],
    [
      'a visually-hidden class on an ancestor',
      '<div class="visually-hidden"><span data-target>Texto</span></div>',
      false,
    ],
    [
      'a class that only contains the word',
      '<span data-target class="not-sr-onlyish">Texto</span>',
      true,
    ],
    ['an invisible element', '<p data-target style="display: none">Texto</p>', false],
  ])('%s → %s', (_, html, expected) => {
    expect(isElementPerceptiblyVisible(render(html))).toBe(expected)
  })
})

describe('getVisibleText', () => {
  it.each([
    [
      'joins the text of visible descendants',
      '<p data-target>Olá, <strong>mundo</strong></p>',
      'Olá, mundo',
    ],
    [
      'leaves out aria-hidden content',
      '<p data-target>Total <span aria-hidden="true">★</span>5</p>',
      'Total 5',
    ],
    [
      'leaves out hidden content',
      '<p data-target>Visível<span hidden> escondido</span></p>',
      'Visível',
    ],
    [
      'leaves out screen-reader-only text',
      `<p data-target>Ler<span style="${srOnly}"> mais sobre preços</span></p>`,
      'Ler',
    ],
    [
      'leaves out scripts and styles',
      '<div data-target>Texto<script>var x = 1</script><style>p{}</style></div>',
      'Texto',
    ],
    [
      'is empty for an invisible element',
      '<p data-target style="visibility: hidden">Texto</p>',
      '',
    ],
  ])('%s', (_, html, expected) => {
    expect(getVisibleText(render(html))).toBe(expected)
  })
})

describe('getFocusableElements', () => {
  it('returns visible elements in the Tab sequence, in document order', () => {
    document.body.innerHTML = `
      <a href="#a" id="link">Link</a>
      <a id="anchor-without-href">Âncora</a>
      <button id="button">Botão</button>
      <button id="hidden-button" hidden>Oculto</button>
      <input type="hidden" id="hidden-input">
      <input id="input">
      <div tabindex="-1" id="programmatic">Só por script</div>
      <div tabindex="0" id="custom">Personalizado</div>
      <div role="button" id="role-button">Papel</div>
    `
    expect(getFocusableElements().map((element) => element.id)).toEqual([
      'link',
      'button',
      'input',
      'custom',
      'role-button',
    ])
  })

  it('searches only inside the given root', () => {
    document.body.innerHTML =
      '<button id="outside">Fora</button><nav><a href="#" id="inside">Dentro</a></nav>'
    const navigation = document.querySelector('nav') as HTMLElement
    expect(getFocusableElements(navigation).map((element) => element.id)).toEqual(['inside'])
  })
})

describe('viewport position', () => {
  it('tells an element fully inside the viewport from one partly outside', () => {
    document.body.innerHTML = `
      <div id="inside" style="position: fixed; top: 10px; left: 10px; width: 50px; height: 20px"></div>
      <div id="across" style="position: fixed; top: 10px; left: -25px; width: 50px; height: 20px"></div>
      <div id="outside" style="position: fixed; top: -100px; left: 10px; width: 50px; height: 20px"></div>
    `
    const element = (id: string) => document.getElementById(id) as HTMLElement

    expect(isElementFullyInViewport(element('inside'))).toBe(true)
    expect(isElementFullyInViewport(element('across'))).toBe(false)
    expect(isElementPartiallyInViewport(element('across'))).toBe(true)
    expect(isElementPartiallyInViewport(element('outside'))).toBe(false)
  })
})

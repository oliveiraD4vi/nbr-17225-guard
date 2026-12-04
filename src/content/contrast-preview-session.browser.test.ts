import { afterEach, describe, expect, it } from 'vitest'
import { clearContrastPreviews, syncContrastPreviews } from './contrast-preview-session'

afterEach(() => {
  clearContrastPreviews()
  document.body.innerHTML = ''
})

function render(html: string) {
  document.body.innerHTML = html
  return {
    page: document.getElementById('pagina') as HTMLElement,
    button: document.getElementById('alvo') as HTMLElement,
  }
}

function previewFocus() {
  return syncContrastPreviews([
    {
      id: 'focus-1',
      selector: '#alvo',
      context: 'focus',
      foregroundHex: '#0b57d0',
      backgroundHex: '#fafafa',
    },
  ])
}

describe('focus outline preview', () => {
  it('paints the chosen background on the parent, where an outside outline is drawn', () => {
    const { page, button } = render(
      '<div id="pagina" style="background: #ffffff"><button id="alvo" style="background: #000000; outline: 2px solid #000000; outline-offset: 2px">Salvar</button></div>',
    )

    expect(previewFocus()).toEqual({ applied: 1, missing: 0, unsupported: 0 })
    expect(button.style.outlineColor).toBe('rgb(11, 87, 208)')
    expect(page.style.backgroundColor).toBe('rgb(250, 250, 250)')
    expect(button.style.backgroundColor).toBe('rgb(0, 0, 0)')
  })

  it('paints the chosen background on the element when the outline is drawn inside it', () => {
    const { page, button } = render(
      '<div id="pagina" style="background: #ffffff"><button id="alvo" style="background: #000000; outline: 2px solid #ffffff; outline-offset: -4px">Salvar</button></div>',
    )

    previewFocus()
    expect(button.style.backgroundColor).toBe('rgb(250, 250, 250)')
    expect(page.style.backgroundColor).toBe('rgb(255, 255, 255)')
  })

  it('restores the parent background and the outline color when the preview is cleared', () => {
    const { page, button } = render(
      '<div id="pagina" style="background: #ffffff"><button id="alvo" style="outline: 2px solid #000000">Salvar</button></div>',
    )

    previewFocus()
    clearContrastPreviews()
    expect(page.style.backgroundColor).toBe('rgb(255, 255, 255)')
    expect(button.style.outlineColor).toBe('rgb(0, 0, 0)')
  })

  it('restores the element background when an inside outline preview is cleared', () => {
    const { page, button } = render(
      '<div id="pagina" style="background: #ffffff"><button id="alvo" style="background: #000000; outline: 2px solid #ffffff; outline-offset: -4px">Salvar</button></div>',
    )

    previewFocus()
    clearContrastPreviews()
    expect(button.style.backgroundColor).toBe('rgb(0, 0, 0)')
    expect(button.style.outlineColor).toBe('rgb(255, 255, 255)')
    expect(page.style.backgroundColor).toBe('rgb(255, 255, 255)')
  })
})

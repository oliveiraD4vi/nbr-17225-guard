import { afterEach, describe, expect, it } from 'vitest'
import {
  getAccessibleName,
  getAssociatedDescriptionText,
  getAssociatedLabelText,
  getElementLanguage,
  getLabelledByText,
} from '@/utils/accessible-name'

const srOnly =
  'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap'

/** Renders the markup as the page body and returns the element marked with data-target. */
function render(html: string): HTMLElement {
  document.body.innerHTML = html
  const target = document.body.querySelector<HTMLElement>('[data-target]')
  if (!target) throw new Error('The markup has no element marked with data-target.')
  return target
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('getAccessibleName', () => {
  it.each([
    {
      name: 'aria-label wins over content',
      html: '<button data-target aria-label="Fechar">X</button>',
      expected: 'Fechar',
    },
    {
      name: 'a blank aria-label is skipped',
      html: '<button data-target aria-label="  ">Salvar</button>',
      expected: 'Salvar',
    },
    {
      name: 'aria-labelledby joins every referenced element',
      html: '<span id="a">Excluir</span><span id="b">arquivo</span><button data-target aria-labelledby="a missing b">X</button>',
      expected: 'Excluir arquivo',
    },
    {
      name: 'an input takes the text of its label',
      html: '<label for="email">E-mail</label><input data-target id="email">',
      expected: 'E-mail',
    },
    {
      name: 'a wrapping label names the input',
      html: '<label>Nome <input data-target></label>',
      expected: 'Nome',
    },
    {
      name: 'a submit input is named by its value',
      html: '<input data-target type="submit" value="Enviar">',
      expected: 'Enviar',
    },
    {
      name: 'a placeholder is the last resort for an input',
      html: '<input data-target placeholder="Buscar">',
      expected: 'Buscar',
    },
    {
      name: 'a select takes the text of its label',
      html: '<label for="uf">Estado</label><select data-target id="uf"><option>SP</option></select>',
      expected: 'Estado',
    },
    {
      name: 'a textarea takes the text of its label',
      html: '<label for="msg">Mensagem</label><textarea data-target id="msg"></textarea>',
      expected: 'Mensagem',
    },
    {
      name: 'an image is named by its alt text',
      html: '<img data-target alt="Logotipo" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">',
      expected: 'Logotipo',
    },
    {
      name: 'title names an element with no other name',
      html: '<button data-target title="Ajuda"></button>',
      expected: 'Ajuda',
    },
    {
      name: 'a button is named by its visible text',
      html: '<button data-target>  Continuar  </button>',
      expected: 'Continuar',
    },
    {
      name: 'content hidden with aria-hidden is left out of the name',
      html: '<button data-target><span aria-hidden="true">★</span>Favoritar</button>',
      expected: 'Favoritar',
    },
    {
      name: 'a control is named by text only screen readers get',
      html: `<a data-target href="#"><svg aria-hidden="true" width="16" height="16"></svg><span style="${srOnly}">Próxima página</span></a>`,
      expected: 'Próxima página',
    },
    {
      name: 'screen-reader-only text skips aria-hidden and display:none parts',
      html: `<button data-target><span style="${srOnly}">Abrir <span aria-hidden="true">ícone</span><span style="display: none">oculto</span>menu</span></button>`,
      expected: 'Abrir menu',
    },
    {
      name: 'a heading is named by its content',
      html: '<h2 data-target>Serviços</h2>',
      expected: 'Serviços',
    },
  ])('$name', ({ html, expected }) => {
    expect(getAccessibleName(render(html))).toBe(expected)
  })

  describe('elements named only by their author', () => {
    it.each([
      ['nav', '<nav data-target><a href="#">Início</a></nav>'],
      ['main', '<main data-target><p>Conteúdo</p></main>'],
      ['section', '<section data-target><p>Conteúdo</p></section>'],
      ['list', '<ul data-target><li>Item</li></ul>'],
      ['role="region"', '<div data-target role="region"><p>Conteúdo</p></div>'],
      ['role="dialog"', '<div data-target role="dialog"><p>Confirmar?</p></div>'],
      ['table without caption', '<table data-target><tr><td>Dado</td></tr></table>'],
    ])('a %s gets no name from its content', (_, html) => {
      expect(getAccessibleName(render(html))).toBe('')
    })

    it.each([
      [
        'table',
        '<table data-target><caption>Horários</caption><tr><td>8h</td></tr></table>',
        'Horários',
      ],
      ['fieldset', '<fieldset data-target><legend>Endereço</legend><input></fieldset>', 'Endereço'],
      ['figure', '<figure data-target><img alt=""><figcaption>Mapa</figcaption></figure>', 'Mapa'],
    ])('a %s is named by its native caption', (_, html, expected) => {
      expect(getAccessibleName(render(html))).toBe(expected)
    })

    it('a caption nested deeper than a direct child does not name the element', () => {
      const html =
        '<section data-target><div><figure><figcaption>Mapa</figcaption></figure></div></section>'
      expect(getAccessibleName(render(html))).toBe('')
    })

    it('aria-label still names a landmark', () => {
      expect(getAccessibleName(render('<nav data-target aria-label="Principal"></nav>'))).toBe(
        'Principal',
      )
    })
  })
})

describe('getLabelledByText', () => {
  it('returns an empty name when there is no aria-labelledby', () => {
    expect(getLabelledByText(render('<div data-target></div>'))).toBe('')
  })

  it('ignores ids that do not exist', () => {
    expect(getLabelledByText(render('<div data-target aria-labelledby="none"></div>'))).toBe('')
  })
})

describe('getAssociatedLabelText', () => {
  it('prefers the label element over aria-label', () => {
    const input = render(
      '<label for="cpf">CPF</label><input data-target id="cpf" aria-label="Documento">',
    ) as HTMLInputElement
    expect(getAssociatedLabelText(input)).toBe('CPF')
  })

  it('falls back to aria-label, then to aria-labelledby', () => {
    const withAriaLabel = render('<input data-target aria-label="Documento">') as HTMLInputElement
    expect(getAssociatedLabelText(withAriaLabel)).toBe('Documento')

    const withLabelledBy = render(
      '<span id="l">Telefone</span><input data-target aria-labelledby="l">',
    ) as HTMLInputElement
    expect(getAssociatedLabelText(withLabelledBy)).toBe('Telefone')
  })

  it('does not count a placeholder as a label', () => {
    const input = render('<input data-target placeholder="Buscar">') as HTMLInputElement
    expect(getAssociatedLabelText(input)).toBe('')
  })
})

describe('getAssociatedDescriptionText', () => {
  it('joins the text of every element referenced by aria-describedby', () => {
    const html =
      '<p id="d1">Mínimo de 8 caracteres.</p><p id="d2">Use letras e números.</p><input data-target aria-describedby="d1 d2">'
    expect(getAssociatedDescriptionText(render(html))).toBe(
      'Mínimo de 8 caracteres. Use letras e números.',
    )
  })
})

describe('getElementLanguage', () => {
  it('reads the closest lang attribute', () => {
    const html = '<div lang="en"><p><span data-target>Sign in</span></p></div>'
    expect(getElementLanguage(render(html))).toBe('en')
  })

  it('prefers the element own lang', () => {
    expect(
      getElementLanguage(render('<div lang="en"><p data-target lang="es">Hola</p></div>')),
    ).toBe('es')
  })
})

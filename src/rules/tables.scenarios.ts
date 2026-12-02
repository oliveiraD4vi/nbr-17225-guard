import type { Rule } from '@/types'
import { type RuleScenario } from '../../tests/rules/audit-markup'
import { tableCaptionRule, tableHeadersRule, tableSemanticRule } from './tables'

const dataTable = (headerAttributes: string, caption = '<caption>Horários</caption>') => `
  <table>
    ${caption}
    <tr><th ${headerAttributes}>Dia</th><th ${headerAttributes}>Abertura</th></tr>
    <tr><td>Segunda</td><td>8h</td></tr>
  </table>`

export const scenarios: Array<[Rule, RuleScenario[]]> = [
  [
    tableSemanticRule,
    [
      { name: 'cells inside a table', html: dataTable('scope="col"'), expected: 'pass' },
      {
        name: 'table markup outside a table',
        html: '<div><template id="x"></template></div><div role="row"></div>',
        setup: (document) => {
          // The HTML parser drops stray <td>, so the orphan cell is created through the DOM.
          document.body.append(document.createElement('td'))
          return () => undefined
        },
        expected: 'finding',
      },
    ],
  ],
  [
    tableHeadersRule,
    [
      { name: 'headers with scope', html: dataTable('scope="col"'), expected: 'pass' },
      {
        name: 'layout table without data cells',
        html: '<table><tr><th>Menu</th></tr></table>',
        expected: 'pass',
      },
      {
        name: 'data table without header cells',
        html: '<table><caption>Horários</caption><tr><td>Segunda</td><td>8h</td></tr></table>',
        expected: 'finding',
      },
      {
        // The HTML table algorithm associates a single header row with its columns.
        name: 'simple table with a header row and no scope',
        html: dataTable(''),
        expected: 'pass',
      },
      {
        name: 'simple table with a header column and no scope',
        html: `<table><caption>Horários</caption>
          <tr><th>Segunda</th><td>8h</td></tr>
          <tr><th>Terça</th><td>9h</td></tr>
        </table>`,
        expected: 'pass',
      },
      {
        name: 'simple table with a header row and a header column and no scope',
        html: `<table><caption>Horários</caption>
          <tr><th>Dia</th><th>Abertura</th></tr>
          <tr><th>Segunda</th><td>8h</td></tr>
        </table>`,
        expected: 'pass',
      },
      {
        name: 'two header rows without scope',
        html: `<table><caption>Vendas</caption>
          <tr><th>Produto</th><th colspan="2">Trimestre</th></tr>
          <tr><th>Nome</th><th>1º</th><th>2º</th></tr>
          <tr><td>Caneta</td><td>10</td><td>12</td></tr>
        </table>`,
        expected: 'finding',
      },
      {
        name: 'two header rows with scope',
        html: `<table><caption>Vendas</caption>
          <tr><th scope="col">Produto</th><th scope="colgroup" colspan="2">Trimestre</th></tr>
          <tr><th scope="col">Nome</th><th scope="col">1º</th><th scope="col">2º</th></tr>
          <tr><td>Caneta</td><td>10</td><td>12</td></tr>
        </table>`,
        expected: 'pass',
      },
      {
        name: 'header cell spanning rows without scope',
        html: `<table><caption>Turmas</caption>
          <tr><th rowspan="2">Manhã</th><td>Turma A</td></tr>
          <tr><td>Turma B</td></tr>
        </table>`,
        expected: 'finding',
      },
      {
        name: 'header cell among data cells without scope',
        html: `<table><caption>Horários</caption>
          <tr><th>Dia</th><th>Abertura</th></tr>
          <tr><td>Segunda</td><td>8h</td></tr>
          <tr><td>Feriados</td><th>Fechado</th></tr>
        </table>`,
        expected: 'finding',
      },
      {
        name: 'cells associated through headers and id',
        html: `<table><caption>Vendas</caption>
          <tr><td></td><th id="t1" colspan="2">Trimestre</th></tr>
          <tr><th id="produto">Produto</th><th id="q1">1º</th><th id="q2">2º</th></tr>
          <tr><td headers="produto">Caneta</td><td headers="t1 q1">10</td><td headers="t1 q2">12</td></tr>
        </table>`,
        expected: 'pass',
      },
      {
        name: 'headers attribute pointing to a missing id',
        html: `<table><caption>Horários</caption>
          <tr><th id="dia">Dia</th><th id="abertura">Abertura</th></tr>
          <tr><td headers="dia">Segunda</td><td headers="horario">8h</td></tr>
        </table>`,
        expected: 'finding',
      },
    ],
  ],
  [
    tableCaptionRule,
    [
      { name: 'table with a caption', html: dataTable('scope="col"'), expected: 'pass' },
      {
        name: 'table named by aria-label',
        html: dataTable('scope="col"', '').replace('<table>', '<table aria-label="Horários">'),
        expected: 'pass',
      },
      {
        name: 'data table without a name',
        html: dataTable('scope="col"', ''),
        expected: 'finding',
      },
    ],
  ],
]

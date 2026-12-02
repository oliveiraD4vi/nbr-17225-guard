import { t } from '@/i18n'
import type { Rule, Violation } from '@/types'
import { getAccessibleName } from '@/utils/accessible-name'
import { createViolation } from '@/utils/violation-factory'

export const tableSemanticRule: Rule = {
  id: 'table-semantic',
  nbrReference: '5.6.1',
  name: t('rules.tables.tableSemantic.name'),
  description: t('rules.tables.tableSemantic.description'),
  severity: 'error',
  wcagLevel: 'A',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []

    document.querySelectorAll<HTMLElement>('td, th, tr').forEach((cell) => {
      if (!cell.closest('table')) {
        violations.push(
          createViolation(tableSemanticRule, {
            element: cell,
            message: t('rules.tables.tableSemantic.message', {
              tagName: cell.tagName.toLowerCase(),
            }),
            suggestion: t('rules.tables.tableSemantic.suggestion'),
            remediationAdvice: t('rules.tables.tableSemantic.remediation'),
            customIdPrefix: 'table-structure',
          }),
        )
      }
    })

    return violations
  },
}

interface CellSlot {
  cell: HTMLTableCellElement
  row: number
  column: number
}

/** Places each cell of the table's own rows on the table grid, honouring row and column spans. */
function getCellSlots(table: HTMLTableElement): CellSlot[] {
  const occupied = new Set<string>()
  const slots: CellSlot[] = []

  Array.from(table.rows).forEach((tableRow, row) => {
    let column = 0
    Array.from(tableRow.cells).forEach((cell) => {
      while (occupied.has(`${row}:${column}`)) column += 1
      slots.push({ cell, row, column })
      const rowSpan = Math.max(cell.rowSpan, 1)
      const colSpan = Math.max(cell.colSpan, 1)
      for (let rowOffset = 0; rowOffset < rowSpan; rowOffset += 1) {
        for (let columnOffset = 0; columnOffset < colSpan; columnOffset += 1) {
          occupied.add(`${row + rowOffset}:${column + columnOffset}`)
        }
      }
      column += colSpan
    })
  })

  return slots
}

/**
 * The HTML table algorithm already associates a header cell in a first row or first column that
 * holds no data cells. Any other header (another header row or column, a spanning header or one
 * among the data) needs scope, or an id referenced by headers, to be associated unambiguously.
 */
function isInferableHeader(slot: CellSlot, dataRows: Set<number>, dataColumns: Set<number>) {
  const spansCells = slot.cell.rowSpan > 1 || slot.cell.colSpan > 1
  const inHeaderRow = slot.row === 0 && !dataRows.has(0)
  const inHeaderColumn = slot.column === 0 && !dataColumns.has(0)
  return !spansCells && (inHeaderRow || inHeaderColumn)
}

export const tableHeadersRule: Rule = {
  id: 'table-headers',
  nbrReference: '5.6.3',
  name: t('rules.tables.tableHeaders.name'),
  description: t('rules.tables.tableHeaders.description'),
  severity: 'error',
  wcagLevel: 'A',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []

    document.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
      const slots = getCellSlots(table)
      const dataSlots = slots.filter((slot) => slot.cell.tagName === 'TD')
      if (dataSlots.length === 0) return

      const headerSlots = slots.filter((slot) => slot.cell.tagName === 'TH')
      if (headerSlots.length === 0) {
        violations.push(
          createViolation(tableHeadersRule, {
            element: table,
            message: t('rules.tables.tableHeaders.missingMessage'),
            suggestion: t('rules.tables.tableHeaders.missingSuggestion'),
            remediationAdvice: t('rules.tables.tableHeaders.missingRemediation'),
            customIdPrefix: 'table-th',
          }),
        )
        return
      }

      const dataRows = new Set<number>()
      const dataColumns = new Set<number>()
      dataSlots.forEach(({ cell, row, column }) => {
        for (let offset = 0; offset < Math.max(cell.rowSpan, 1); offset += 1) {
          dataRows.add(row + offset)
        }
        for (let offset = 0; offset < Math.max(cell.colSpan, 1); offset += 1) {
          dataColumns.add(column + offset)
        }
      })

      const needsExplicitAssociation = headerSlots.some(
        (slot) => !isInferableHeader(slot, dataRows, dataColumns),
      )
      if (needsExplicitAssociation) {
        headerSlots
          .filter(({ cell }) => !cell.getAttribute('scope') && !cell.id)
          .forEach(({ cell }) => {
            violations.push(
              createViolation(tableHeadersRule, {
                element: cell,
                message: t('rules.tables.tableHeaders.associationMessage'),
                suggestion: t('rules.tables.tableHeaders.associationSuggestion'),
                remediationAdvice: t('rules.tables.tableHeaders.associationRemediation'),
                customIdPrefix: 'table-scope',
              }),
            )
          })
      }

      const headerIds = new Set(headerSlots.map(({ cell }) => cell.id).filter(Boolean))
      slots
        .filter(({ cell }) => cell.hasAttribute('headers'))
        .forEach(({ cell }) => {
          const missingIds = (cell.getAttribute('headers') ?? '')
            .split(/\s+/)
            .filter((id) => id && !headerIds.has(id))
          if (missingIds.length === 0) return
          violations.push(
            createViolation(tableHeadersRule, {
              element: cell,
              message: t('rules.tables.tableHeaders.headersReferenceMessage', {
                ids: missingIds.join(', '),
              }),
              suggestion: t('rules.tables.tableHeaders.headersReferenceSuggestion'),
              remediationAdvice: t('rules.tables.tableHeaders.headersReferenceRemediation'),
              customIdPrefix: 'table-headers-reference',
            }),
          )
        })
    })

    return violations
  },
}

export const tableCaptionRule: Rule = {
  id: 'table-caption',
  nbrReference: '5.6.5',
  name: t('rules.tables.tableCaption.name'),
  description: t('rules.tables.tableCaption.description'),
  severity: 'error',
  wcagLevel: 'A',
  category: 'Totalmente Automatizável',
  check: async (): Promise<Violation[]> => {
    const violations: Violation[] = []

    document.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
      const hasData = table.querySelector('td, th')
      if (!hasData) return

      const hasCaption = Boolean(table.querySelector('caption'))
      const accessibleName = getAccessibleName(table as unknown as HTMLElement)

      if (!hasCaption && !accessibleName) {
        violations.push(
          createViolation(tableCaptionRule, {
            element: table,
            message: t('rules.tables.tableCaption.message'),
            suggestion: t('rules.tables.tableCaption.suggestion'),
            remediationAdvice: t('rules.tables.tableCaption.remediation'),
            customIdPrefix: 'table-caption',
          }),
        )
      }
    })

    return violations
  },
}

export const tableRules: Rule[] = [tableSemanticRule, tableHeadersRule, tableCaptionRule]

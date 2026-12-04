import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigProvider } from 'antd'
import ptBR from 'antd/es/locale/pt_BR'
import type { FC } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { t } from '@/i18n'
import { CURRENT_AUDIT_SCHEMA_VERSION, type AuditResult, type Violation } from '@/types'
import { getAuditScoreData } from '@/utils/audit-score'
import { getReportSnapshot } from '@/utils/report-snapshots'

vi.mock('@/utils/report-snapshots', () => ({ getReportSnapshot: vi.fn() }))

function violation(fields: Partial<Violation>): Violation {
  return {
    ruleName: 'Regra',
    description: 'Descrição da regra',
    severity: 'error',
    wcagLevel: 'A',
    automationCategory: 'Totalmente Automatizável',
    normativeType: 'Requisito',
    requiresHumanReview: false,
    message: 'Mensagem',
    snippet: '<div></div>',
    suggestion: 'Sugestão',
    remediationAdvice: 'Correção',
    customId: 'custom',
    ...fields,
  } as Violation
}

const violations: Violation[] = [
  violation({
    id: 'table-1',
    ruleId: 'table-headers',
    ruleName: 'Cabeçalhos de tabela',
    nbrReference: '5.6.3',
    message: 'Tabela de dados sem cabeçalhos.',
    elementSelector: '#horarios',
    suggestion: 'Marque a primeira linha com th.',
    remediationAdvice: 'Use th com scope quando a associação for ambígua.',
  }),
  violation({
    id: 'table-2',
    ruleId: 'table-headers',
    ruleName: 'Cabeçalhos de tabela',
    nbrReference: '5.6.3',
    message: 'Cabeçalho sem associação.',
    elementSelector: '#precos th',
  }),
  violation({
    id: 'button-candidate',
    ruleId: 'button-semantic',
    ruleName: 'Semântica de botão',
    nbrReference: '5.8.1',
    severity: 'warning',
    automationCategory: 'Semi-Automatizável',
    requiresHumanReview: true,
    message: 'Elemento com aparência de botão sem semântica de botão.',
    elementSelector: '.btn-comprar',
    evidence: [{ kind: 'author_review', summary: 'div com classe de botão' }],
    reviewQuestion: 'O elemento executa uma ação?',
  }),
  violation({
    id: 'image-confirmed',
    ruleId: 'image-alt',
    ruleName: 'Texto alternativo',
    nbrReference: '5.7.1',
    requiresHumanReview: true,
    findingStatus: 'confirmed',
    message: 'Imagem informativa sem texto alternativo.',
    elementSelector: 'img.banner',
    alternativeTextReview: {
      currentSource: 'missing',
      proposedText: 'Mapa da unidade centro',
      targetAttribute: 'alt',
    },
  }),
  violation({
    id: 'contrast',
    ruleId: 'text-contrast',
    ruleName: 'Contraste de texto',
    nbrReference: '5.2.6',
    message: 'Razão de contraste insuficiente.',
    elementSelector: 'p.rodape',
    userContrastOverride: { foregroundHex: '#595959', backgroundHex: '#ffffff', updatedAt: 0 },
    userNote: 'Ajustar no tema escuro também.',
  }),
  violation({
    id: 'manual',
    ruleId: 'manual-focus-order',
    ruleName: 'Ordem de foco',
    nbrReference: '5.1.4',
    findingOrigin: 'manual',
    message: 'O foco salta do menu para o rodapé.',
  }),
  violation({
    id: 'recommendation',
    ruleId: 'link-purpose-context',
    ruleName: 'Propósito do link',
    nbrReference: '5.7.9',
    normativeType: 'Recomendação',
    severity: 'warning',
    message: 'Link com texto genérico.',
    elementSelector: 'a.saiba-mais',
  }),
  violation({
    id: 'ignored',
    ruleId: 'heading-order',
    ruleName: 'Hierarquia de cabeçalhos',
    nbrReference: '5.3.1',
    findingStatus: 'ignored',
    ignoreReason: 'out_of_scope',
    ignoreNote: 'Widget de terceiros.',
    message: 'Salto de h2 para h4.',
  }),
]

const audit: AuditResult = {
  schemaVersion: CURRENT_AUDIT_SCHEMA_VERSION,
  id: 'audit-1',
  timestamp: Date.UTC(2026, 11, 4, 12, 0),
  url: 'https://example.com/unidades',
  pageTitle: 'Unidades',
  includeRecommendations: true,
  includeHumanReview: true,
  auditScope: 'page',
  scoreRange: { conservative: 100, confirmed: 100 },
  ruleExecution: { executed: 146, withCandidates: 1, awaitingManualReview: 23 },
  totalViolations: violations.length,
  errors: 7,
  warnings: 1,
  humanReviewItems: 2,
  automatedFindings: 5,
  violations,
  violationsByRule: {},
  violationsBySeverity: { error: [], warning: [] },
}

const downloads: Blob[] = []

let ReportApp: FC

// The entry module renders itself into #root when it loads; the tests render its app afresh.
beforeAll(async () => {
  document.body.innerHTML = '<div id="root"></div>'
  ;({ ReportApp } = await import('./report'))
  document.body.innerHTML = ''
})

function openReport(snapshot: AuditResult | null, search = '?snapshotId=report-1') {
  vi.mocked(getReportSnapshot).mockResolvedValue(snapshot)
  window.history.replaceState(null, '', `/report.html${search}`)
  render(
    <ConfigProvider locale={ptBR}>
      <ReportApp />
    </ConfigProvider>,
  )
}

async function readDownload(): Promise<Record<string, unknown>> {
  await waitFor(() => expect(downloads).toHaveLength(1))
  return JSON.parse(await downloads[0].text()) as Record<string, unknown>
}

beforeEach(() => {
  vi.mocked(getReportSnapshot).mockReset()
  downloads.length = 0
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    downloads.push(blob as Blob)
    return 'blob:report'
  })
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  // jsdom cannot follow a download link.
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
})

describe('printable report', () => {
  it('shows the audited page, its context and the score range while reviews are pending', async () => {
    openReport(audit)
    const score = getAuditScoreData(audit)

    expect(await screen.findByRole('heading', { level: 2, name: 'Unidades' })).toBeTruthy()
    expect(screen.getByText('https://example.com/unidades')).toBeTruthy()
    expect(screen.getByText(new RegExp(t('report.scope.page')))).toBeTruthy()
    expect(score.isProvisional).toBe(true)
    expect(screen.getByText(`${score.conservativeScore}–${score.confirmedScore}/100`)).toBeTruthy()
    expect(vi.mocked(getReportSnapshot)).toHaveBeenCalledWith('report-1')
  })

  it('groups findings by rule into requirements, recommendations and ignored items', async () => {
    openReport(audit)

    const requirements = (
      await screen.findByRole('heading', { name: t('report.sections.requirementsTitle') })
    ).closest('section') as HTMLElement
    const recommendations = screen
      .getByRole('heading', { name: t('report.sections.recommendationsTitle') })
      .closest('section') as HTMLElement
    const ignored = screen
      .getByRole('heading', { name: t('report.sections.ignoredTitle') })
      .closest('section') as HTMLElement

    expect(
      within(requirements)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'Cabeçalhos de tabela',
      'Semântica de botão',
      'Texto alternativo',
      'Contraste de texto',
      'Ordem de foco',
    ])
    expect(
      within(requirements).getByRole('heading', {
        level: 4,
        name: 'Tabela de dados sem cabeçalhos.',
      }),
    ).toBeTruthy()
    expect(
      within(requirements).getByRole('heading', { level: 4, name: 'Cabeçalho sem associação.' }),
    ).toBeTruthy()
    expect(
      within(requirements).queryByRole('heading', { level: 4, name: 'Salto de h2 para h4.' }),
    ).toBeNull()
    expect(
      within(recommendations).getByRole('heading', { level: 4, name: 'Link com texto genérico.' }),
    ).toBeTruthy()
    expect(
      within(ignored).getByRole('heading', { level: 4, name: 'Salto de h2 para h4.' }),
    ).toBeTruthy()
    expect(within(ignored).getByText('Widget de terceiros.')).toBeTruthy()
  })

  it('keeps the evidence, the review question and the decisions recorded in triage', async () => {
    openReport(audit)

    expect(await screen.findByText('div com classe de botão')).toBeTruthy()
    expect(screen.getByText('O elemento executa uma ação?')).toBeTruthy()
    expect(screen.getByText('Mapa da unidade centro')).toBeTruthy()
    expect(screen.getByText(/#595959/)).toBeTruthy()
    expect(screen.getByText('Ajustar no tema escuro também.')).toBeTruthy()
    expect(screen.getAllByText(t('shared.findings.confirmed'))).toHaveLength(1)
    expect(screen.getAllByText(t('shared.findings.manualOpen'))).toHaveLength(1)
    expect(screen.getAllByText(t('shared.findings.ignored'))).toHaveLength(1)
  })

  it('switches to the summary with counts per rule', async () => {
    openReport(audit)

    await userEvent.click(await screen.findByText(t('report.modeSummary')))

    expect(screen.getByRole('heading', { name: t('report.summaryTitle') })).toBeTruthy()
    const tableRule = screen
      .getByRole('heading', { level: 3, name: 'Cabeçalhos de tabela' })
      .closest('article') as HTMLElement
    expect(tableRule.textContent).toContain(`2 ${t('report.summaryOccurrences')}`)
    expect(screen.getByRole('button', { name: t('report.printSummary') })).toBeTruthy()
  })

  it('prints the mode on screen', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    openReport(audit)

    await userEvent.click(await screen.findByRole('button', { name: t('report.printDetailed') }))

    expect(print).toHaveBeenCalledOnce()
  })

  it('says there is nothing to show when the snapshot is gone', async () => {
    openReport(null)

    expect(await screen.findByText(t('report.empty'))).toBeTruthy()
    expect(screen.queryByRole('button', { name: t('shared.actions.exportJson') })).toBeNull()
  })

  it('labels a pending review candidate as the panel does', async () => {
    openReport(audit)

    const candidate = (
      await screen.findByRole('heading', {
        level: 4,
        name: 'Elemento com aparência de botão sem semântica de botão.',
      })
    ).closest('article') as HTMLElement
    expect(within(candidate).getByText(t('shared.findings.needsConfirmation'))).toBeTruthy()
    expect(within(candidate).queryByText(t('shared.findings.automaticOpen'))).toBeNull()
  })

  it('names the ignore reason in both modes', async () => {
    openReport(audit)

    expect(await screen.findByText(t('violations.ignoreReasons.outOfScope'))).toBeTruthy()
    await userEvent.click(screen.getByText(t('report.modeSummary')))
    expect(
      screen.getByText(
        `${t('violations.ignoreSummaryTitle')}: ${t('violations.ignoreReasons.outOfScope')} — Widget de terceiros.`,
      ),
    ).toBeTruthy()
    expect(screen.queryByText(/out_of_scope/)).toBeNull()
  })

  it('names its buttons with their text alone', async () => {
    openReport(audit)

    expect(await screen.findByRole('button', { name: t('shared.actions.exportJson') })).toBeTruthy()
    expect(screen.getByRole('button', { name: t('report.printDetailed') })).toBeTruthy()
  })

  it('names the mode selector and reaches it with one tab stop', async () => {
    openReport(audit)

    const modes = await screen.findByRole('radiogroup', { name: t('report.modeLabel') })
    expect(modes.getAttribute('tabindex')).toBe('-1')
  })

  it('does not look for a snapshot without an id', async () => {
    openReport(audit, '')

    expect(await screen.findByText(t('report.empty'))).toBeTruthy()
    expect(vi.mocked(getReportSnapshot)).not.toHaveBeenCalled()
  })
})

describe('JSON export from the report', () => {
  it('exports the whole audit, ignored findings included, with the score range', async () => {
    openReport(audit)

    await userEvent.click(
      await screen.findByRole('button', { name: t('shared.actions.exportJson') }),
    )
    const exported = (await readDownload()) as {
      schemaVersion: number
      audit: AuditResult
      summary: { findings: Record<string, number>; humanReview: Record<string, number> }
    }
    const score = getAuditScoreData(audit)

    expect(exported.schemaVersion).toBe(4)
    expect(exported.audit.violations.map((item) => item.id)).toEqual(
      violations.map((item) => item.id),
    )
    expect(exported.audit.scoreRange).toEqual({
      conservative: score.conservativeScore,
      confirmed: score.confirmedScore,
    })
    expect(exported.audit).not.toHaveProperty('violationsByRule')
    expect(exported.summary.findings).toEqual({
      actionable: 7,
      confirmed: 1,
      ignored: 1,
      alternativeTextReviews: 1,
      total: 8,
    })
    expect(exported.summary.humanReview).toEqual({
      confirmed: 1,
      ignored: 1,
      pending: 1,
      completed: 2,
    })
  })

  it('exports the summary in the summary mode, ignored findings last', async () => {
    openReport(audit)

    await userEvent.click(await screen.findByText(t('report.modeSummary')))
    await userEvent.click(screen.getByRole('button', { name: t('shared.actions.exportJson') }))
    const exported = (await readDownload()) as {
      title: string
      counts: Record<string, number>
      mainFindings: Array<{ nbrReference: string; severity: string; findingStatus: string }>
    }

    expect(exported.title).toBe(t('summaryExport.title'))
    expect(exported.counts).toMatchObject({ total: 8, actionable: 7, recommendations: 1 })
    expect(exported.mainFindings.at(-1)?.findingStatus).toBe('ignored')
    expect(exported.mainFindings[0].severity).toBe('error')
  })
})

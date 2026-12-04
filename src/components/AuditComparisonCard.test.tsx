import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { t } from '@/i18n'
import { CURRENT_AUDIT_SCHEMA_VERSION, type AuditHistoryEntry, type Violation } from '@/types'
import { compareAuditResults } from '@/utils/audit-comparison'
import { AuditComparisonCard } from './AuditComparisonCard'

const violation: Violation = {
  id: 'heading-jump',
  ruleId: 'heading-order',
  ruleName: 'Hierarquia de cabeçalhos',
  nbrReference: '5.3.1',
  description: 'Cabeçalhos seguem a hierarquia do conteúdo.',
  severity: 'error',
  wcagLevel: 'A',
  automationCategory: 'Totalmente Automatizável',
  verificationMode: 'automatic',
  auditScope: 'page',
  confidence: 'high',
  evidence: [],
  normativeType: 'Requisito',
  requiresHumanReview: false,
  humanReviewStatus: 'not_applicable',
  findingOrigin: 'automatic',
  findingStatus: 'open',
  message: 'Salto de h2 para h4.',
  snippet: '<h4>Horários</h4>',
  suggestion: 'Use h3.',
  remediationAdvice: 'Siga a ordem dos níveis.',
  elementSelector: 'h4',
  elementTagName: 'h4',
  customId: 'heading-jump',
}

function createEntry(id: string, timestamp: number, entryViolation: Violation): AuditHistoryEntry {
  return {
    schemaVersion: CURRENT_AUDIT_SCHEMA_VERSION,
    id,
    timestamp,
    url: 'https://example.com/unidades',
    pageTitle: 'Unidades',
    includeRecommendations: true,
    includeHumanReview: true,
    auditScope: 'page',
    scoreRange: { conservative: 90, confirmed: 90 },
    ruleExecution: { executed: 96, withCandidates: 1, awaitingManualReview: 12 },
    totalViolations: 1,
    errors: 1,
    warnings: 0,
    humanReviewItems: 0,
    automatedFindings: 1,
    violations: [entryViolation],
    violationsByRule: {},
    violationsBySeverity: { error: [], warning: [] },
  }
}

function renderComparison() {
  const baseline = createEntry('baseline', Date.UTC(2026, 10, 13, 14), violation)
  const target = createEntry('target', Date.UTC(2026, 10, 20, 14), {
    ...violation,
    findingStatus: 'ignored',
    ignoreReason: 'out_of_scope',
  })
  render(
    <AuditComparisonCard
      entries={[target, baseline]}
      baselineId={baseline.id}
      targetId={target.id}
      summary={compareAuditResults(baseline, target)}
      trend={null}
      onBaselineChange={vi.fn()}
      onTargetChange={vi.fn()}
      onExportMarkdown={vi.fn()}
      onExportJson={vi.fn()}
      onExportCsv={vi.fn()}
    />,
  )
}

describe('AuditComparisonCard', () => {
  it('names its sections without the state of the expand arrow', () => {
    renderComparison()

    expect(screen.queryAllByRole('button', { name: /collapsed|expanded/ })).toEqual([])
  })

  it('shows a triage change with the translated ignore reason', async () => {
    renderComparison()

    await userEvent.click(
      screen.getByRole('button', { name: new RegExp(t('popup.history.stateChangedFindings')) }),
    )

    expect(
      await screen.findByText(new RegExp(t('violations.ignoreReasons.outOfScope'))),
    ).toBeTruthy()
  })
})

import { t } from '@/i18n'
import type { IgnoreReason, Violation } from '@/types'
import { isConfirmedFinding, isIgnoredFinding } from '@/utils/audit-triage'

// The panel, the history comparison and the report name a finding's state and ignore reason
// with the same words, so a finding reads the same wherever it is shown.

export function getFindingLabel(violation: Violation): string {
  if (isIgnoredFinding(violation)) return t('shared.findings.ignored')
  if (isConfirmedFinding(violation)) return t('shared.findings.confirmed')
  if (violation.findingOrigin === 'manual') return t('shared.findings.manualOpen')
  if (violation.requiresHumanReview) return t('shared.findings.needsConfirmation')
  return t('shared.findings.automaticOpen')
}

function getIgnoreReasonLabels(): Record<IgnoreReason, string> {
  return {
    false_positive: t('violations.ignoreReasons.falsePositive'),
    out_of_scope: t('violations.ignoreReasons.outOfScope'),
    accepted_risk: t('violations.ignoreReasons.acceptedRisk'),
    duplicate: t('violations.ignoreReasons.duplicate'),
    other: t('violations.ignoreReasons.other'),
  }
}

export function getIgnoreReasonLabel(reason: IgnoreReason): string {
  return getIgnoreReasonLabels()[reason]
}

export function getIgnoreReasonOptions(): Array<{ label: string; value: IgnoreReason }> {
  return Object.entries(getIgnoreReasonLabels()).map(([value, label]) => ({
    label,
    value: value as IgnoreReason,
  }))
}

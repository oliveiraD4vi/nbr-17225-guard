import { describe, expect, it, vi } from 'vitest'
import type { AuditResult, Rule, Violation } from '@/types'
import { getAuditScoreData, getRequirementScoreData } from '@/utils/audit-score'

// A small catalog keeps the arithmetic readable. Requirements in a page audit with human review:
// two errors (weight 2 each), one warning (1) and one assisted error (2), so a total weight of 7.
vi.mock('@/rules', async () => {
  const { isNormativeRequirement } =
    await vi.importActual<typeof import('@/normative')>('@/normative')
  const { getRuleVerificationMode } =
    await vi.importActual<typeof import('@/utils/audit-contract')>('@/utils/audit-contract')

  const rule = (fields: Partial<Rule>) =>
    ({ category: 'Totalmente Automatizável', check: async () => [], ...fields }) as Rule
  const catalog = [
    rule({ id: 'requirement-error-a', nbrReference: '5.1.1', severity: 'error' }),
    rule({ id: 'requirement-error-b', nbrReference: '5.2.1', severity: 'error' }),
    rule({ id: 'requirement-warning', nbrReference: '5.4.1', severity: 'warning' }),
    rule({
      id: 'requirement-assisted',
      nbrReference: '5.5.1',
      severity: 'error',
      category: 'Semi-Automatizável',
    }),
    rule({
      id: 'requirement-manual',
      nbrReference: '5.6.2',
      severity: 'error',
      category: 'Não Automatizável',
      verificationMode: 'manual',
    }),
    rule({ id: 'requirement-site', nbrReference: '5.7.15', severity: 'error', auditScope: 'site' }),
    rule({ id: 'recommendation-warning', nbrReference: '5.3.3', severity: 'warning' }),
    rule({ id: 'recommendation-error', nbrReference: '5.7.3', severity: 'error' }),
  ]

  // Same filters as the real getRunnableRules, over the small catalog.
  return {
    getRunnableRules: (
      includeRecommendations: boolean,
      includeHumanReview = true,
      auditScope = 'page',
    ) =>
      catalog.filter(
        (catalogRule) =>
          (includeRecommendations || isNormativeRequirement(catalogRule.nbrReference)) &&
          (includeHumanReview || getRuleVerificationMode(catalogRule) === 'automatic') &&
          [undefined, 'page', auditScope].includes(catalogRule.auditScope),
      ),
  }
})

const references: Record<string, string> = {
  'requirement-error-a': '5.1.1',
  'requirement-error-b': '5.2.1',
  'requirement-warning': '5.4.1',
  'requirement-assisted': '5.5.1',
  'requirement-site': '5.7.15',
  'recommendation-warning': '5.3.3',
  'recommendation-error': '5.7.3',
}

let occurrence = 0

function finding(ruleId: string, overrides: Partial<Violation> = {}): Violation {
  const nbrReference = references[ruleId] ?? '5.6.2'
  const isRecommendation = ruleId.startsWith('recommendation')
  return {
    id: `${ruleId}-${(occurrence += 1)}`,
    ruleId,
    ruleName: ruleId,
    nbrReference,
    description: 'Descrição',
    severity: ruleId.endsWith('warning') ? 'warning' : 'error',
    wcagLevel: 'A',
    automationCategory: 'Totalmente Automatizável',
    normativeType: isRecommendation ? 'Recomendação' : 'Requisito',
    requiresHumanReview: false,
    message: 'Mensagem',
    snippet: '<div></div>',
    suggestion: 'Sugestão',
    remediationAdvice: 'Correção',
    customId: ruleId,
    ...overrides,
  } as Violation
}

function audit(violations: Violation[], overrides: Partial<AuditResult> = {}): AuditResult {
  return {
    id: 'audit',
    timestamp: 0,
    url: 'https://example.com',
    pageTitle: 'Página',
    includeRecommendations: false,
    includeHumanReview: true,
    auditScope: 'page',
    totalViolations: violations.length,
    errors: 0,
    warnings: 0,
    humanReviewItems: 0,
    automatedFindings: violations.length,
    violations,
    violationsByRule: {},
    violationsBySeverity: { error: [], warning: [] },
    ...overrides,
  } as AuditResult
}

describe('rules in the score', () => {
  it('scores 100 when no rule fails', () => {
    const score = getAuditScoreData(audit([]))

    expect(score.score).toBe(100)
    expect(score.totalRequirementRules).toBe(4)
    expect(score.totalRequirementWeight).toBe(7)
    expect(score.isProvisional).toBe(false)
  })

  it('leaves manual rules out: they are a checklist, not a result', () => {
    expect(getAuditScoreData(audit([])).totalRequirementRules).toBe(4)
  })

  it('counts a rule once however many occurrences it has', () => {
    const score = getAuditScoreData(
      audit([
        finding('requirement-error-a'),
        finding('requirement-error-a'),
        finding('requirement-error-a'),
      ]),
    )

    expect(score.violatedRequirementRules).toBe(1)
    expect(score.failedRequirementWeight).toBe(2)
    expect(score.activeOccurrenceCount).toBe(3)
    expect(score.problemTypeCount).toBe(1)
  })

  it('weighs an error rule 2 and a warning rule 1', () => {
    // (7 - 2) / 7 = 71.4 % and (7 - 1) / 7 = 85.7 %
    expect(getAuditScoreData(audit([finding('requirement-error-a')])).score).toBe(71)
    expect(getAuditScoreData(audit([finding('requirement-warning')])).score).toBe(86)
  })

  it('takes the weight from the rule, not from the occurrence', () => {
    const score = getAuditScoreData(
      audit([finding('requirement-error-a', { severity: 'warning' })]),
    )

    expect(score.failedRequirementWeight).toBe(2)
  })

  it('counts only the rules of the selected context', () => {
    const page = getAuditScoreData(audit([finding('requirement-site')]))
    const site = getAuditScoreData(audit([finding('requirement-site')], { auditScope: 'site' }))

    expect(page.totalRequirementWeight).toBe(7)
    expect(page.score).toBe(100)
    expect(site.totalRequirementWeight).toBe(9)
    expect(site.score).toBe(78)
  })

  it('leaves assisted rules out when human review is off', () => {
    const score = getAuditScoreData(audit([], { includeHumanReview: false }))

    expect(score.totalRequirementRules).toBe(3)
    expect(score.totalRequirementWeight).toBe(5)
  })

  it('adds the rule of a finding recorded by hand', () => {
    const score = getAuditScoreData(
      audit([finding('requirement-manual', { findingOrigin: 'manual', severity: 'error' })]),
    )

    expect(score.totalRequirementRules).toBe(5)
    expect(score.totalRequirementWeight).toBe(9)
    expect(score.violatedRequirementRules).toBe(1)
    expect(score.manualFindingCount).toBe(1)
  })
})

describe('what counts as a failure', () => {
  it('lowers both limits for an automatic finding', () => {
    const score = getAuditScoreData(audit([finding('requirement-error-a')]))

    expect(score.conservativeScore).toBe(71)
    expect(score.confirmedScore).toBe(71)
    expect(score.isProvisional).toBe(false)
  })

  it('lowers only the conservative limit for a pending candidate', () => {
    const score = getAuditScoreData(
      audit([finding('requirement-assisted', { requiresHumanReview: true })]),
    )

    expect(score.conservativeScore).toBe(71)
    expect(score.confirmedScore).toBe(100)
    expect(score.isProvisional).toBe(true)
  })

  it('does not lower the score for an ignored finding, but keeps counting it', () => {
    const score = getAuditScoreData(
      audit([finding('requirement-error-a', { findingStatus: 'ignored' })]),
    )

    expect(score.score).toBe(100)
    expect(score.activeOccurrenceCount).toBe(0)
    expect(score.ignoredFindingCount).toBe(1)
    expect(score.totalOccurrenceCount).toBe(1)
  })
})

describe('requirements and recommendations', () => {
  it('ignores recommendation findings when recommendations are out of scope', () => {
    const score = getAuditScoreData(audit([finding('recommendation-error')]))

    expect(score.includesRecommendations).toBe(false)
    expect(score.totalRecommendationRules).toBe(0)
    expect(score.weights).toEqual({ requirements: 1, recommendations: 0, humanReview: 0 })
    expect(score.score).toBe(100)
  })

  it('makes the overall score equal to the requirement score without recommendations', () => {
    const score = getAuditScoreData(audit([finding('requirement-error-a')]))

    expect(score.score).toBe(score.requirementScore)
  })

  it('weighs requirements 90 % and recommendations 10 %', () => {
    // Requirements (7 - 2) / 7 rounds to 71; recommendations (3 - 2) / 3 rounds to 33.
    // The overall score combines the rounded dimensions: 71 × 0.9 + 33 × 0.1 = 67.2.
    const score = getAuditScoreData(
      audit([finding('requirement-error-a'), finding('recommendation-error')], {
        includeRecommendations: true,
      }),
    )

    expect(score.weights).toEqual({ requirements: 0.9, recommendations: 0.1, humanReview: 0 })
    expect(score.requirementScore).toBe(71)
    expect(score.recommendationScore).toBe(33)
    expect(score.score).toBe(67)
  })

  it('infers recommendations in scope from an older audit that does not record it', () => {
    const score = getAuditScoreData(
      audit([finding('recommendation-warning')], { includeRecommendations: undefined }),
    )

    expect(score.includesRecommendations).toBe(true)
    expect(score.recommendationScore).toBe(67)
  })
})

describe('getRequirementScoreData', () => {
  it('returns the requirement dimension alone, even with recommendations in scope', () => {
    const result = audit(
      [
        finding('requirement-warning'),
        finding('requirement-assisted', { requiresHumanReview: true }),
        finding('recommendation-error'),
      ],
      { includeRecommendations: true },
    )

    expect(getRequirementScoreData(result)).toEqual({
      score: 57,
      totalRequirementRules: 4,
      violatedRequirementRules: 2,
      pendingHumanRequirementRules: 1,
    })
  })
})

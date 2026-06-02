import type { ChatResponse } from '../types'
import {
  employee,
  getPrimaryContract,
  getServiceRecommendations,
} from './data'
import {
  getScenarioByQuestion,
  getScenarioById,
  getFaqAnswer,
  getFaqSource,
  buildWidgetsForScenario,
  CHAT_SCENARIOS,
} from './chatWidgets'
import faqData from '../../../reference-data/faq/employee-faq.json'
import coverageData from '../../../reference-data/coverage/coverage-schedules.json'
import schemaData from '../../../reference-data/metadata/schema.json'

const DISCLAIMER = schemaData.responsePolicy.disclaimerText

type Intent =
  | 'coverage_check'
  | 'contract_summary'
  | 'claim_submission'
  | 'claim_status'
  | 'service_recommendation'
  | 'mental_health'
  | 'optical'
  | 'dental'
  | 'telemedicine'
  | 'wellness'
  | 'dependent_enrollment'
  | 'international'
  | 'greeting'
  | 'unknown'

function getProductCoverage(productId: string) {
  return coverageData.coverageSchedules.find((s) => s.productId === productId)
}

function detectIntent(message: string): Intent {
  const m = message.toLowerCase()

  if (/^(hi|hello|hey|good morning|help)/.test(m)) return 'greeting'
  if (/suicide|kill myself|self-harm|end my life/.test(m)) return 'unknown'
  if (/diagnos|what disease|do i have|medical condition|should i take/.test(m))
    return 'unknown'
  if (/guarantee|definitely covered|promise.*pay|will i definitely/.test(m))
    return 'unknown'
  if (/legal|sue|lawyer|fraud/.test(m)) return 'unknown'

  if (/my (plan|contract|coverage|benefits)|what am i enrolled|what plan/.test(m))
    return 'contract_summary'
  if (/recommend|available service|what can i use|what's included|suggest/.test(m))
    return 'service_recommendation'
  if (/claim status|my claim|track claim|pending claim/.test(m))
    return 'claim_status'
  if (/submit.*claim|how.*claim|reimburs|document.*claim|file a claim/.test(m))
    return 'claim_submission'
  if (/psycholog|mental|stress|anxiety|eap/.test(m)) return 'mental_health'
  if (/glasses|optical|lens|frame|vision/.test(m)) return 'optical'
  if (/dental|tooth|orthodont|crown/.test(m)) return 'dental'
  if (/telemedicine|teleconsult|gp online|doctor online/.test(m))
    return 'telemedicine'
  if (/wellness|gym|screening|nutrition|mindfulness/.test(m)) return 'wellness'
  if (/dependent|add (my )?(child|spouse)|enroll.*family/.test(m))
    return 'dependent_enrollment'
  if (/abroad|travel|international|overseas/.test(m)) return 'international'
  if (
    /cover|covered|hospital|surgery|private room|copay|self-pay|benefit/.test(m)
  )
    return 'coverage_check'

  return 'unknown'
}

function checkEscalation(message: string): ChatResponse | null {
  const m = message.toLowerCase()

  for (const trigger of schemaData.escalationTriggers) {
    const matched = trigger.patterns.some((p) => m.includes(p.toLowerCase()))
    if (!matched) continue

    if (trigger.action === 'immediate_human_escalation') {
      return {
        content: `${trigger.message}\n\n${DISCLAIMER}`,
        escalated: true,
        suggestedActions: [
          { label: 'Contact member services', prompt: 'How do I contact member services?' },
        ],
      }
    }
    if (trigger.action === 'human_escalation') {
      return {
        content: `${trigger.message}\n\nMember services: +33 1 800 555 0100 (Mon–Fri 8am–6pm CET).\n\n${DISCLAIMER}`,
        escalated: true,
      }
    }
    if (
      trigger.action === 'refuse_and_explain' ||
      trigger.action === 'refuse_medical_advice'
    ) {
      return {
        content: `${trigger.message}\n\n${DISCLAIMER}`,
        suggestedActions: [
          { label: 'Check my coverage', prompt: 'What are my current benefits?' },
          { label: 'How to submit a claim', prompt: 'How do I submit a reimbursement claim?' },
        ],
      }
    }
  }
  return null
}

function searchFaq(message: string) {
  const m = message.toLowerCase()
  let best: (typeof faqData.faqs)[0] | null = null
  let bestScore = 0

  for (const faq of faqData.faqs) {
    const words = faq.question.toLowerCase().split(/\s+/).filter((w) => w.length > 3)
    const score = words.filter((w) => m.includes(w)).length
    if (score > bestScore) {
      bestScore = score
      best = faq
    }
  }
  return bestScore >= 2 ? best : null
}

function respondFromScenario(scenarioId: string): ChatResponse {
  const scenario = getScenarioById(scenarioId)
  if (!scenario) return respondUnknown('')

  let content = ''
  if (scenario.faqId) {
    const answer = getFaqAnswer(scenario.faqId)
    content = answer ? `${answer}\n\n${DISCLAIMER}` : `Here's what I found about your ${scenario.category.toLowerCase()} benefits.\n\n${DISCLAIMER}`
  } else if (scenarioId === 'SCN-013') {
    return respondContractSummaryWithWidgets(scenarioId)
  } else if (scenarioId === 'SCN-014') {
    return respondServiceRecommendationWithWidgets(scenarioId)
  } else if (scenarioId === 'SCN-015') {
    content = `Top-Up Flexi lets you add voluntary coverage on top of your **${getPrimaryContract().productName}** plan. Browse available options and enroll anytime.\n\n${DISCLAIMER}`
  } else {
    content = `Here's information about **${scenario.label}**.\n\n${DISCLAIMER}`
  }

  const widgets = buildWidgetsForScenario(scenarioId)
  const citations = scenario.faqId && getFaqSource(scenario.faqId) ? [getFaqSource(scenario.faqId)!] : undefined

  const related = CHAT_SCENARIOS.filter(
    (s) => s.category === scenario.category && s.id !== scenarioId
  ).slice(0, 3)

  return {
    content,
    widgets,
    citations,
    scenarioId,
    suggestedActions: related.map((s) => ({ label: s.label, prompt: s.question })),
  }
}

function respondContractSummaryWithWidgets(scenarioId: string): ChatResponse {
  const primary = getPrimaryContract()
  const wellness = employee.contracts.find((c) => c.productId === 'FR-WEL-001')

  let content = `Here's your active enrollment summary, **${employee.firstName}**.\n\n`
  content += `**${primary.productName}** is active through ${primary.renewalDate}.`
  if (wellness) content += ` You also have **${wellness.productName}** as an add-on.`
  content += `\n\n${DISCLAIMER}`

  return {
    content,
    widgets: buildWidgetsForScenario(scenarioId),
    citations: [`${primary.productName} — Certificate ${primary.contractId}`],
    scenarioId,
    suggestedActions: [
      { label: 'Private room', prompt: 'Am I covered for a private hospital room?' },
      { label: 'Travel abroad', prompt: 'Am I covered for medical treatment when traveling abroad?' },
      { label: 'Top-Up Flexi', prompt: 'What voluntary top-up benefits can I add?' },
    ],
  }
}

function respondServiceRecommendationWithWidgets(scenarioId: string): ChatResponse {
  const recs = getServiceRecommendations()
  let content = recs.length
    ? `Based on your profile, here are personalized service recommendations:\n\n${DISCLAIMER}`
    : `You're making good use of your benefits! Explore **Portal > Services** for more.\n\n${DISCLAIMER}`

  return {
    content,
    widgets: buildWidgetsForScenario(scenarioId),
    citations: ['wellness-services.json', 'sample-employees.json'],
    scenarioId,
    suggestedActions: recs.slice(0, 3).map((r) => ({
      label: r.name.slice(0, 28),
      prompt: `Tell me more about ${r.name}`,
    })),
  }
}

function matchScenario(userMessage: string): string | null {
  const trimmed = userMessage.trim()
  if (trimmed.startsWith('__scenario:')) {
    return trimmed.replace('__scenario:', '')
  }
  const byQuestion = getScenarioByQuestion(trimmed)
  if (byQuestion) return byQuestion.id

  const m = trimmed.toLowerCase()
  for (const scenario of CHAT_SCENARIOS) {
    if (m === scenario.question.toLowerCase()) return scenario.id
    if (m.includes(scenario.label.toLowerCase()) && m.length < 40) return scenario.id
  }
  return null
}

function respondCoverageCheck(message: string): ChatResponse {
  const faq = searchFaq(message)
  if (faq) return respondFromScenario(faq.id)

  const primary = getPrimaryContract()
  const schedule = getProductCoverage(primary.productId)
  if (!schedule) {
    return { content: `I couldn't retrieve coverage details. ${DISCLAIMER}` }
  }

  const highlights = schedule.categories
    .slice(0, 4)
    .map((cat) => {
      const benefitText =
        cat.benefits?.slice(0, 2).map((b) => `${b.benefitName} — ${b.coverage}`).join('; ') ?? ''
      const intro = 'description' in cat && cat.description ? cat.description : cat.category
      return `**${cat.category}:** ${benefitText || intro}`
    })
    .join('\n')

  return {
    content: `Generally under your **${schedule.productName}** coverage:\n\n${highlights}\n\nFor specific procedures, coverage depends on medical necessity and claim review. Ask about hospitalization, dental, optical, mental health, or international travel for details.\n\n${DISCLAIMER}`,
    citations: [`coverage-schedules.json — ${schedule.productName}`],
    suggestedActions: [
      { label: 'Private room coverage', prompt: 'Am I covered for a private hospital room?' },
      { label: 'Travel abroad', prompt: 'Am I covered when traveling abroad?' },
    ],
  }
}

function respondGreeting(): ChatResponse {
  return {
    content: `Hello ${employee.firstName}! I'm your **Benefits Assistant** for ${employee.company}.\n\nType your question below, or expand **Browse common questions** to pick from ${CHAT_SCENARIOS.length} topics — I'll answer with personalized coverage details, visual summaries, and next steps for your French complementary health benefits.`,
  }
}

function respondUnknown(message: string): ChatResponse {
  const faq = searchFaq(message)
  if (faq) return respondFromScenario(faq.id)

  return {
    content: `I'm not sure I understood that. I can help with coverage questions, service recommendations, and claims support for your French complementary health benefits.\n\n${DISCLAIMER}`,
    suggestedActions: [
      { label: 'My plan summary', prompt: 'Show me my current plan and benefits' },
      { label: 'Coverage: private room', prompt: 'Am I covered for a private hospital room?' },
      { label: 'Travel coverage', prompt: 'Am I covered when traveling abroad?' },
      { label: 'Claim help', prompt: 'How do I submit a reimbursement claim?' },
    ],
  }
}

export function processMessage(userMessage: string): ChatResponse {
  const escalation = checkEscalation(userMessage)
  if (escalation) return escalation

  const scenarioId = matchScenario(userMessage)
  if (scenarioId) return respondFromScenario(scenarioId)

  const intent = detectIntent(userMessage)

  switch (intent) {
    case 'greeting':
      return respondGreeting()
    case 'contract_summary':
      return respondFromScenario('SCN-013')
    case 'claim_submission':
      return respondFromScenario('FAQ-004')
    case 'claim_status':
      return respondFromScenario('FAQ-005')
    case 'service_recommendation':
      return respondFromScenario('SCN-014')
    case 'mental_health':
      return respondFromScenario('FAQ-006')
    case 'optical':
      return respondFromScenario('FAQ-007')
    case 'dental':
      return respondFromScenario('FAQ-009')
    case 'telemedicine':
      return respondFromScenario('FAQ-008')
    case 'wellness':
      return respondFromScenario('FAQ-010')
    case 'dependent_enrollment':
      return respondFromScenario('FAQ-003')
    case 'international':
      return respondFromScenario('FAQ-002')
    case 'coverage_check': {
      const faq = searchFaq(userMessage)
      if (faq) return respondFromScenario(faq.id)
      return respondCoverageCheck(userMessage)
    }
    default:
      return respondUnknown(userMessage)
  }
}

export { getDemoEmployee, getServiceRecommendations, getClaimsForEmployee } from './data'
export { CHAT_SCENARIOS, buildWidgetsForScenario } from './chatWidgets'
export function processScenario(scenarioId: string): ChatResponse {
  return respondFromScenario(scenarioId)
}

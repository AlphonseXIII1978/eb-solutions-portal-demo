export interface SuggestedAction {
  label: string
  prompt: string
}

export interface ChatResponse {
  content: string
  citations?: string[]
  suggestedActions?: SuggestedAction[]
  escalated?: boolean
  widgets?: ChatWidget[]
  scenarioId?: string
}

export interface ChatScenario {
  id: string
  category: string
  label: string
  question: string
  faqId: string | null
  widgetType: ChatWidgetType
}

export type ChatWidgetType =
  | 'coverage_highlight'
  | 'coverage_limits'
  | 'process_steps'
  | 'workflow_timeline'
  | 'claims_board'
  | 'usage_meter'
  | 'allowance_tracker'
  | 'service_access'
  | 'dependent_benefit'
  | 'benefit_tiles'
  | 'comparison_split'
  | 'checklist_alert'
  | 'plan_summary'
  | 'recommendation_cards'
  | 'topup_teaser'

export interface ChatWidgetBase {
  title?: string
  subtitle?: string
}

export interface CoverageHighlightWidget extends ChatWidgetBase {
  type: 'coverage_highlight'
  planName: string
  highlight: string
  limit: string
  unit: string
  covered: boolean
  details: string[]
  compareNote?: string
}

export interface CoverageLimitsWidget extends ChatWidgetBase {
  type: 'coverage_limits'
  limits: { label: string; value: string; percent: number; color: string }[]
  exclusions: string[]
}

export interface ProcessStepsWidget extends ChatWidgetBase {
  type: 'process_steps'
  steps: { num: number; title: string; detail: string }[]
  deadline?: string
}

export interface WorkflowTimelineWidget extends ChatWidgetBase {
  type: 'workflow_timeline'
  steps: { step: number; title: string; detail: string; icon: string }[]
  processingDays: string
}

export interface ClaimsBoardWidget extends ChatWidgetBase {
  type: 'claims_board'
  claims: {
    id: string
    type: string
    status: string
    date: string
    amount?: string
    action?: string
  }[]
}

export interface UsageMeterWidget extends ChatWidgetBase {
  type: 'usage_meter'
  label: string
  used: number
  limit: number
  unit: string
  copay: string
  networkNote: string
}

export interface AllowanceTrackerWidget extends ChatWidgetBase {
  type: 'allowance_tracker'
  allowance: string
  frequency: string
  lastClaim: string
  nextEligible: string
  progress: number
  items: { label: string; value: string }[]
}

export interface ServiceAccessWidget extends ChatWidgetBase {
  type: 'service_access'
  serviceName: string
  availability: string
  copay: string
  accessPaths: string[]
  emergencyNote: string
}

export interface DependentBenefitWidget extends ChatWidgetBase {
  type: 'dependent_benefit'
  dependents: { name: string; age: string; covered: boolean; limit: string }[]
  coverageRate: string
  requirements: string[]
}

export interface BenefitTilesWidget extends ChatWidgetBase {
  type: 'benefit_tiles'
  tiles: { icon: string; title: string; value: string; enrolled: boolean }[]
}

export interface ComparisonSplitWidget extends ChatWidgetBase {
  type: 'comparison_split'
  left: { title: string; steps: string[]; badge: string }
  right: { title: string; steps: string[]; badge: string }
}

export interface ChecklistAlertWidget extends ChatWidgetBase {
  type: 'checklist_alert'
  required: { title: string; items: string[] }
  notRequired: { title: string; items: string[] }
  contact: string
  penalty?: string
}

export interface PlanSummaryWidget extends ChatWidgetBase {
  type: 'plan_summary'
  memberName: string
  primaryPlan: string
  status: string
  contractId: string
  effectiveDate: string
  renewalDate: string
  addons: string[]
  dependents: string[]
  premiumSplit: string
}

export interface RecommendationCardsWidget extends ChatWidgetBase {
  type: 'recommendation_cards'
  items: { name: string; reason: string; access: string; priority: 'high' | 'medium' }[]
}

export interface TopUpTeaserWidget extends ChatWidgetBase {
  type: 'topup_teaser'
  enrolled: { name: string; cost: string }[]
  available: { name: string; cost: string; highlight: string }[]
}

export type ChatWidget =
  | CoverageHighlightWidget
  | CoverageLimitsWidget
  | ProcessStepsWidget
  | WorkflowTimelineWidget
  | ClaimsBoardWidget
  | UsageMeterWidget
  | AllowanceTrackerWidget
  | ServiceAccessWidget
  | DependentBenefitWidget
  | BenefitTilesWidget
  | ComparisonSplitWidget
  | ChecklistAlertWidget
  | PlanSummaryWidget
  | RecommendationCardsWidget
  | TopUpTeaserWidget

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  citations?: string[]
  suggestedActions?: SuggestedAction[]
  escalated?: boolean
  widgets?: ChatWidget[]
  timestamp: Date
}

export interface Employee {
  employeeId: string
  firstName: string
  lastName: string
  email: string
  company: string
  department: string
  workLocation: string
  hireDate?: string
  country?: string
  mutuelleCardNumber?: string
  socialSecurityNumberMasked?: string
  contracts: Contract[]
  recentClaims?: RecentClaim[]
  utilizationProfile?: UtilizationProfile
  voluntaryBenefits?: VoluntaryBenefits
}

export interface Contract {
  contractId: string
  productId: string
  productName: string
  status: string
  effectiveDate: string
  renewalDate: string
  coverageStart?: string
  premiumSplit?: {
    employerPercent: number
    employeePercent: number
  }
  dependents?: Dependent[]
}

export interface Dependent {
  dependentId: string
  firstName: string
  lastName: string
  relationship: string
  dateOfBirth?: string
  status: string
}

export interface RecentClaim {
  claimId: string
  type: string
  status: string
  submittedDate: string
  amountClaimed: number
  amountReimbursed?: number
  currency: string
}

export interface UtilizationProfile {
  lastWellnessScreening: string | null
  telemedicineUsed: boolean
  mentalHealthSessionsUsed?: number
  mentalHealthSessionsLimit?: number
  gymSubsidyUsedThisMonth?: boolean
}

export interface VoluntaryBenefitEnrollment {
  optionId: string
  name: string
  status: string
  enrolledDate: string
  monthlyPremiumEmployee: number
}

export interface VoluntaryBenefits {
  programId: string
  enrolledOptions: VoluntaryBenefitEnrollment[]
}

export interface TopUpFlexiOption {
  optionId: string
  name: string
  category: string
  description: string
  coverageHighlight: string
  monthlyPremiumEmployee: number
  employerSubsidyPercent: number
  eligibleAudience: string[]
  compatibleBasePlans: string[]
  waitingPeriodDays: number
  popular?: boolean
  underwritingRequired?: boolean
  recommendedForPlans?: string[]
  features: string[]
}

export interface Service {
  serviceId: string
  name: string
  category: string
  description: string
  accessMethod: string
  copay?: string
}

export interface FAQ {
  id: string
  intent: string
  category: string
  question: string
  answer: string
  source: string
}

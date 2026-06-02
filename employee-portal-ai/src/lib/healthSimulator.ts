import type { Locale } from './i18n/types'
import { localeTag, pickLocalized } from './i18n/localeHelpers'

interface LocalizedField {
  en: string
  fr: string
  ja: string
}

export type HealthScenarioCategory =
  | 'everyday'
  | 'specialist'
  | 'hospital'
  | 'dental'
  | 'optical'
  | 'maternity'
  | 'chronic'
  | 'mentalHealth'

/**
 * Cost scenarios modelled on the French statutory health insurance system
 * (Assurance Maladie / Sécurité sociale, 2025–2026 reference figures).
 *
 * The simulator deliberately models only TWO things:
 * - `totalCost`    : typical billed amount in France (€).
 * - `publicCovered`: amount reimbursed by the Assurance Maladie. This already
 *   accounts for the reimbursement rate applied to the BRSS (base de
 *   remboursement de la Sécurité sociale) and the statutory deductions
 *   (participation forfaitaire €2, franchises, forfait patient urgences…).
 *
 * The remainder (`totalCost − publicCovered`) is the "reste à charge": what
 * stays out of pocket WITHOUT any complementary insurance (mutuelle). We do not
 * model individual complementary products here — their reimbursement depends on
 * each contract, so encoding it per product × per condition would be unreliable
 * and impossible to maintain as the product catalogue grows. Instead, the
 * reste à charge is exactly the gap a complementary plan is designed to cover.
 *
 * Figures are illustrative averages, rounded for clarity — not a quote.
 */
export interface HealthScenario {
  id: string
  category: HealthScenarioCategory
  icon: string
  name: LocalizedField
  summary: LocalizedField
  totalCost: number
  publicCovered: number
  publicRateNote: LocalizedField
  frenchNote: LocalizedField
}

export const HEALTH_SCENARIOS: HealthScenario[] = [
  {
    id: 'gp-visit',
    category: 'everyday',
    icon: '🩺',
    name: {
      en: 'GP consultation',
      fr: 'Consultation médecin généraliste',
      ja: '一般医（かかりつけ医）の診察',
    },
    summary: {
      en: 'A standard visit to your referring GP (secteur 1).',
      fr: 'Consultation chez votre médecin traitant (secteur 1).',
      ja: 'かかりつけ医（セクター1）での標準的な診察。',
    },
    totalCost: 30,
    publicCovered: 19,
    publicRateNote: {
      en: '70% of the €30 base rate, minus the €2 flat fee.',
      fr: '70 % du tarif de base de 30 €, moins la participation forfaitaire de 2 €.',
      ja: '基準額30€の70%から、2€の定額自己負担を差し引いた額。',
    },
    frenchNote: {
      en: 'The €9 ticket modérateur plus the €2 flat fee stay out of pocket without a complementary plan.',
      fr: 'Le ticket modérateur de 9 € et la participation de 2 € restent à charge sans complémentaire.',
      ja: '補完保険がない場合、9€の自己負担分（ティケ・モデラトゥール）と2€の定額負担が自己負担となります。',
    },
  },
  {
    id: 'specialist-visit',
    category: 'specialist',
    icon: '🧑‍⚕️',
    name: {
      en: 'Specialist consultation',
      fr: 'Consultation spécialiste',
      ja: '専門医の診察',
    },
    summary: {
      en: 'A dermatologist in secteur 2 charging an extra fee (dépassement).',
      fr: 'Un dermatologue en secteur 2 pratiquant un dépassement d’honoraires.',
      ja: '追加料金（超過診療費）のあるセクター2の皮膚科医。',
    },
    totalCost: 60,
    publicCovered: 19,
    publicRateNote: {
      en: '70% of the regulated base, minus the €2 flat fee — the extra fee is not covered by the Sécu.',
      fr: '70 % de la base conventionnée, moins 2 € — le dépassement n’est pas pris en charge par la Sécu.',
      ja: '協定基準額の70%から2€を差し引いた額。超過分は公的保険の対象外。',
    },
    frenchNote: {
      en: 'The ticket modérateur and the whole dépassement d’honoraires stay out of pocket without a complementary plan.',
      fr: 'Le ticket modérateur et l’intégralité du dépassement d’honoraires restent à charge sans complémentaire.',
      ja: '補完保険がない場合、自己負担分と超過診療費の全額が自己負担となります。',
    },
  },
  {
    id: 'medicines',
    category: 'everyday',
    icon: '💊',
    name: {
      en: 'Prescription medicines (1 month)',
      fr: 'Médicaments sur ordonnance (1 mois)',
      ja: '処方薬（1か月分）',
    },
    summary: {
      en: 'A mix of prescription drugs reimbursed at 15 / 30 / 65%.',
      fr: 'Un panier de médicaments remboursés à 15 / 30 / 65 %.',
      ja: '15／30／65%で償還される処方薬の組み合わせ。',
    },
    totalCost: 60,
    publicCovered: 40,
    publicRateNote: {
      en: 'Rates vary by drug (15–65%); a €1 franchise applies per box.',
      fr: 'Taux variables selon le médicament (15–65 %) ; franchise de 1 € par boîte.',
      ja: '薬剤ごとに償還率が異なり（15〜65%）、1箱あたり1€の控除があります。',
    },
    frenchNote: {
      en: 'The unreimbursed share plus the €1-per-box franchise stay out of pocket without a complementary plan.',
      fr: 'La part non remboursée et la franchise de 1 € par boîte restent à charge sans complémentaire.',
      ja: '補完保険がない場合、未償還分と1箱1€の控除が自己負担となります。',
    },
  },
  {
    id: 'physio',
    category: 'everyday',
    icon: '🤸',
    name: {
      en: 'Physiotherapy (10 sessions)',
      fr: 'Kinésithérapie (10 séances)',
      ja: '理学療法（10回）',
    },
    summary: {
      en: 'A prescribed course of 10 physiotherapy sessions.',
      fr: 'Une série prescrite de 10 séances de kinésithérapie.',
      ja: '処方された理学療法10回のコース。',
    },
    totalCost: 230,
    publicCovered: 138,
    publicRateNote: {
      en: '60% of the €23 base rate per session.',
      fr: '60 % du tarif de base de 23 € par séance.',
      ja: '1回あたり基準額23€の60%。',
    },
    frenchNote: {
      en: 'The remaining 40% stays out of pocket without a complementary plan.',
      fr: 'Les 40 % restants restent à charge sans complémentaire.',
      ja: '補完保険がない場合、残り40%が自己負担となります。',
    },
  },
  {
    id: 'emergency',
    category: 'hospital',
    icon: '🚑',
    name: {
      en: 'ER visit (no admission)',
      fr: 'Passage aux urgences (sans hospitalisation)',
      ja: '救急外来（入院なし）',
    },
    summary: {
      en: 'An emergency-room visit with X-ray, discharged the same day.',
      fr: 'Un passage aux urgences avec radio, sortie le jour même.',
      ja: 'レントゲンを含む救急外来受診、当日帰宅。',
    },
    totalCost: 120,
    publicCovered: 79,
    publicRateNote: {
      en: 'Since 2022 a flat Forfait Patient Urgences (≈ €19.61) replaces the ticket modérateur.',
      fr: 'Depuis 2022, un Forfait Patient Urgences (≈ 19,61 €) remplace le ticket modérateur.',
      ja: '2022年以降、定額の救急受診料（約19.61€）が自己負担分に代わります。',
    },
    frenchNote: {
      en: 'The Forfait Patient Urgences stays out of pocket without a complementary plan.',
      fr: 'Le Forfait Patient Urgences reste à charge sans complémentaire.',
      ja: '補完保険がない場合、救急受診料が自己負担となります。',
    },
  },
  {
    id: 'surgery',
    category: 'hospital',
    icon: '🏥',
    name: {
      en: 'Surgery + 3-day hospital stay',
      fr: 'Chirurgie + hospitalisation 3 jours',
      ja: '手術＋3日間の入院',
    },
    summary: {
      en: 'A planned appendectomy with a three-night stay in a public hospital.',
      fr: 'Une appendicectomie programmée avec trois nuits en hôpital public.',
      ja: '公立病院での3泊を伴う計画的な虫垂切除術。',
    },
    totalCost: 4800,
    publicCovered: 4140,
    publicRateNote: {
      en: '80% of hospital costs; the €24 lump-sum applies to acts over €120.',
      fr: '80 % des frais hospitaliers ; le forfait de 24 € s’applique aux actes > 120 €.',
      ja: '入院費の80%。120€超の医療行為には24€の定額負担が適用。',
    },
    frenchNote: {
      en: 'The 20% ticket modérateur and the €20/day forfait journalier stay out of pocket without a complementary plan.',
      fr: 'Le ticket modérateur de 20 % et le forfait journalier de 20 €/jour restent à charge sans complémentaire.',
      ja: '補完保険がない場合、20%の自己負担分と1日20€の入院定額負担が自己負担となります。',
    },
  },
  {
    id: 'dental-crown',
    category: 'dental',
    icon: '🦷',
    name: {
      en: 'Dental crown',
      fr: 'Couronne dentaire',
      ja: '歯のクラウン（被せ物）',
    },
    summary: {
      en: 'A ceramic-metal crown outside the “100% Santé” basket.',
      fr: 'Une couronne céramo-métallique hors panier « 100 % Santé ».',
      ja: '「100%サンテ」対象外のセラモメタルクラウン。',
    },
    totalCost: 550,
    publicCovered: 84,
    publicRateNote: {
      en: '70% of the low €120 base rate, regardless of the real price.',
      fr: '70 % de la faible base de 120 €, quel que soit le prix réel.',
      ja: '実際の価格に関わらず、低い基準額120€の70%。',
    },
    frenchNote: {
      en: '“100% Santé” crowns leave €0 out of pocket; premium options like this one leave a large gap without a complementary plan.',
      fr: 'Les couronnes « 100 % Santé » sont sans reste à charge ; les options premium comme celle-ci laissent un reste à charge élevé sans complémentaire.',
      ja: '「100%サンテ」のクラウンは自己負担0€ですが、補完保険がない場合、このような上位オプションは大きな自己負担が残ります。',
    },
  },
  {
    id: 'glasses',
    category: 'optical',
    icon: '👓',
    name: {
      en: 'Glasses (complex lenses)',
      fr: 'Lunettes (verres complexes)',
      ja: 'メガネ（複雑なレンズ）',
    },
    summary: {
      en: 'Adult frames with complex lenses in the open (“libre”) basket.',
      fr: 'Monture adulte avec verres complexes en panier libre.',
      ja: '自由価格帯の複雑なレンズ付き成人用フレーム。',
    },
    totalCost: 350,
    publicCovered: 5,
    publicRateNote: {
      en: 'The Sécu reimbursement for adult optics is symbolic (a few euros).',
      fr: 'Le remboursement Sécu de l’optique adulte est symbolique (quelques euros).',
      ja: '成人用メガネに対する公的保険の償還は名目的（数ユーロ）です。',
    },
    frenchNote: {
      en: '“100% Santé” class A glasses are fully covered; in the open basket almost the entire price stays out of pocket without a complementary plan.',
      fr: 'Les lunettes classe A « 100 % Santé » sont intégralement prises en charge ; en panier libre, la quasi-totalité du prix reste à charge sans complémentaire.',
      ja: '「100%サンテ」クラスAのメガネは全額カバー。自由価格帯では、補完保険がない場合ほぼ全額が自己負担となります。',
    },
  },
  {
    id: 'maternity',
    category: 'maternity',
    icon: '🤰',
    name: {
      en: 'Childbirth',
      fr: 'Accouchement',
      ja: '出産',
    },
    summary: {
      en: 'A standard delivery with a stay in a public maternity ward.',
      fr: 'Un accouchement standard avec séjour en maternité publique.',
      ja: '公立産科病棟での入院を伴う通常分娩。',
    },
    totalCost: 3200,
    publicCovered: 3100,
    publicRateNote: {
      en: 'Covered at 100% from the 6th month of pregnancy through the postnatal period.',
      fr: 'Pris en charge à 100 % du 6e mois de grossesse jusqu’à la période postnatale.',
      ja: '妊娠6か月目から産後まで100%カバーされます。',
    },
    frenchNote: {
      en: 'Only comfort extras (private room, etc.) stay out of pocket without a complementary plan.',
      fr: 'Seuls les extras de confort (chambre particulière…) restent à charge sans complémentaire.',
      ja: '補完保険がない場合、快適性のための追加（個室など）のみが自己負担となります。',
    },
  },
  {
    id: 'cardiac',
    category: 'hospital',
    icon: '❤️',
    name: {
      en: 'Heart attack (hospital + stent)',
      fr: 'Infarctus (hospitalisation + stent)',
      ja: '心筋梗塞（入院＋ステント）',
    },
    summary: {
      en: 'Emergency cardiac care with angioplasty and a coronary stent.',
      fr: 'Soins cardiaques d’urgence avec angioplastie et pose de stent.',
      ja: '血管形成術と冠動脈ステントを伴う緊急心臓治療。',
    },
    totalCost: 13000,
    publicCovered: 12200,
    publicRateNote: {
      en: 'Often classified as an ALD, exempting the ticket modérateur for the condition.',
      fr: 'Souvent classé en ALD, exonérant le ticket modérateur pour cette affection.',
      ja: '多くの場合ALD（長期疾患）として認定され、当該疾患の自己負担分が免除されます。',
    },
    frenchNote: {
      en: 'Even with ALD status, daily hospital lump sums and comfort extras stay out of pocket without a complementary plan.',
      fr: 'Même en ALD, le forfait journalier et les extras de confort restent à charge sans complémentaire.',
      ja: 'ALD認定下でも、補完保険がない場合、入院定額負担や快適性のための追加費用が自己負担となります。',
    },
  },
  {
    id: 'cancer',
    category: 'chronic',
    icon: '🎗️',
    name: {
      en: 'Cancer treatment (1 year, ALD)',
      fr: 'Traitement du cancer (1 an, ALD)',
      ja: 'がん治療（1年・ALD）',
    },
    summary: {
      en: 'A year of chemotherapy and follow-up under long-term illness (ALD) status.',
      fr: 'Une année de chimiothérapie et de suivi en affection de longue durée (ALD).',
      ja: '長期疾患（ALD）認定下での1年間の化学療法と経過観察。',
    },
    totalCost: 28000,
    publicCovered: 27500,
    publicRateNote: {
      en: 'ALD status waives the ticket modérateur for all care related to the illness (100%).',
      fr: 'L’ALD exonère le ticket modérateur pour tous les soins liés à la maladie (100 %).',
      ja: 'ALD認定により、当該疾患に関する全ての治療で自己負担分が免除（100%）されます。',
    },
    frenchNote: {
      en: 'Daily hospital lump sums and comfort extras still stay out of pocket without a complementary plan.',
      fr: 'Le forfait journalier et les extras de confort restent à charge sans complémentaire.',
      ja: '補完保険がない場合、入院定額負担や快適性のための追加費用は自己負担として残ります。',
    },
  },
  {
    id: 'psychologist',
    category: 'mentalHealth',
    icon: '🧠',
    name: {
      en: 'Psychologist (12 sessions)',
      fr: 'Psychologue (12 séances)',
      ja: '心理士（12回）',
    },
    summary: {
      en: 'A year of sessions under the “Mon soutien psy” scheme.',
      fr: 'Une année de séances dans le cadre de « Mon soutien psy ».',
      ja: '「Mon soutien psy」制度による1年間のセッション。',
    },
    totalCost: 600,
    publicCovered: 360,
    publicRateNote: {
      en: '60% of the €50 session rate, up to 12 sessions a year.',
      fr: '60 % du tarif de 50 € par séance, jusqu’à 12 séances par an.',
      ja: '1回50€の60%、年間最大12回まで。',
    },
    frenchNote: {
      en: 'The remaining 40% of each session stays out of pocket without a complementary plan.',
      fr: 'Les 40 % restants de chaque séance restent à charge sans complémentaire.',
      ja: '補完保険がない場合、各セッションの残り40%が自己負担となります。',
    },
  },
]

export interface ScenarioBreakdown {
  scenario: HealthScenario
  total: number
  publicCovered: number
  outOfPocket: number
  publicPct: number
  outOfPocketPct: number
}

/** Clamp helper so rounding/data edits can never produce negative shares. */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Two-way split: what the statutory Assurance Maladie covers vs the reste à
 * charge (out of pocket without a complementary plan). No product-specific
 * mutuelle modelling — the out-of-pocket figure IS the gap a complementary plan
 * is designed to close.
 */
export function computeBreakdown(scenario: HealthScenario): ScenarioBreakdown {
  const total = scenario.totalCost
  const publicCovered = clamp(scenario.publicCovered, 0, total)
  const outOfPocket = Math.max(0, total - publicCovered)

  const pct = (part: number) => (total > 0 ? (part / total) * 100 : 0)

  return {
    scenario,
    total,
    publicCovered,
    outOfPocket,
    publicPct: pct(publicCovered),
    outOfPocketPct: pct(outOfPocket),
  }
}

export function scenarioName(scenario: HealthScenario, locale: Locale): string {
  return pickLocalized(locale, scenario.name)
}

export function scenarioSummary(scenario: HealthScenario, locale: Locale): string {
  return pickLocalized(locale, scenario.summary)
}

export function scenarioPublicRateNote(scenario: HealthScenario, locale: Locale): string {
  return pickLocalized(locale, scenario.publicRateNote)
}

export function scenarioFrenchNote(scenario: HealthScenario, locale: Locale): string {
  return pickLocalized(locale, scenario.frenchNote)
}

export function getScenario(id: string): HealthScenario {
  return HEALTH_SCENARIOS.find((s) => s.id === id) ?? HEALTH_SCENARIOS[0]
}

export function formatEuro(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(localeTag(locale), {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export const SCENARIO_CATEGORY_ORDER: HealthScenarioCategory[] = [
  'everyday',
  'specialist',
  'mentalHealth',
  'dental',
  'optical',
  'maternity',
  'hospital',
  'chronic',
]

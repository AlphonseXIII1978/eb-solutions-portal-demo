#!/usr/bin/env python3
"""
Rebuild EB Solutions chat prompt library: scenarios, RAG bundles, FAQ items, and Excel export.
Pillars: App Navigation | Insurance & Claims | Health Market
Library version 4.0 — reflects Contact, Profile, Plan detail, Wellness Mileage, Action required.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[2]
REF = ROOT / "reference-data"
OUT_DIR = Path(__file__).resolve().parents[1]
BUNDLES_DIR = REF / "chat-operational" / "scenario-bundles"
FAQ_DIR = REF / "faq" / "items"

LIBRARY_VERSION = "4.0"
EXCEL_FILENAME = "EB_Solutions_Chat_Prompts_54_Scenarios_v4.0.xlsx"
ARCHIVE_FILENAME = "EB_Solutions_Chat_Prompts_49_Scenarios_v3.0_archive_2026-05-26.xlsx"

DISCLAIMER = (
    "This information is for general guidance only and does not guarantee coverage. "
    "Final decisions depend on your certificate of coverage and claim review. "
    "This is not medical or legal advice."
)

PILLAR_COLORS = {
    "App Navigation": "2C5282",
    "Insurance & Claims": "1B365D",
    "Health Market": "276749",
}

WIDGET_DESCRIPTIONS = {
    "coverage_highlight": "Visual card: plan badge, daily limit (€), coverage status, bullet details",
    "coverage_limits": "Bar chart: emergency limit, trip duration, claim window + exclusions list",
    "process_steps": "Numbered enrollment / navigation flow with deadline badge",
    "workflow_timeline": "4-step claim submission timeline with icons + processing days",
    "claims_board": "Color-coded claim cards: type, status, ID, date, amount, pending actions",
    "usage_meter": "Circular progress: sessions used/limit, copay, network note",
    "allowance_tracker": "Allowance amount, 24-month progress bar, last/next eligible dates",
    "service_access": "Telemedicine CTA: 24/7 badge, copay, access paths, emergency note",
    "dependent_benefit": "Per-dependent cards: name, age, coverage rate, requirements list",
    "benefit_tiles": "6-tile grid: gym, nutrition, mindfulness, screening, EAP, ergonomic",
    "comparison_split": "Two-column comparison or market vs plan contrast",
    "checklist_alert": "Required vs not-required blocks + contact + penalty note",
    "plan_summary": "Member plan card: contract, dates, premium split, add-ons, dependents",
    "recommendation_cards": "Prioritized service recommendation cards with reasons",
    "topup_teaser": "Active vs available voluntary top-ups + link to Top-Up Flexi page",
    "wellness_mileage": "Loyalty card: miles balance, tier badge (Platinum/Gold/Silver/Explorer), earn factors list",
    "action_notifications": "Stacked coral alerts: Action required count, pending documents per claim, upload CTAs",
    "contact_card": "Advisor card: photo initials, email/phone, branch map link, booking CTA",
    "profile_summary": "Profile snapshot: personal/contact fields, family members table, edit CTAs",
}

PORTAL_ROUTES = [
    ("/", "Home", "KPIs, Wellness Mileage, Action required, Today's focus, draggable tiles"),
    ("/coverage", "My Coverage", "Plans, dependents, glossary, benefit schedule"),
    ("/plans/global-health-plus", "Global Health Plus", "Primary plan detail — features, schedule, claims"),
    ("/plans/wellness-pack", "Wellness Pack", "Add-on plan detail — wellness features"),
    ("/top-up", "Top-Up Flexi", "Voluntary benefits catalog & enrollment"),
    ("/claims", "Claims", "List, detail, wizard (?new=true, ?id=CLM-xxx)"),
    ("/services", "Services", "Wellness programs, filters, recommendations"),
    ("/contact", "Contact", "Advisor, branch map, request form, consultation booking"),
    ("/profile", "Profile", "Editable profile, family members"),
]

PORTAL_CHANGELOG_V4 = [
    ("2026-05-26", "Routes", "Added /contact, /profile, /plans/global-health-plus, /plans/wellness-pack"),
    ("2026-05-26", "Home", "Wellness Mileage loyalty card replaces benefits health score ring"),
    ("2026-05-26", "Home", "Unified Action required panel (getHomeNotifications) for Pending Documents claims"),
    ("2026-05-26", "Home", "Today's focus separated from action alerts — no duplicate claim messaging"),
    ("2026-05-26", "Home", "New tiles: advisor, book consultation, profile, family (tile order v5)"),
    ("2026-05-26", "Navigation", "Header + bottom nav: Contact and Profile added (7 pages + Ask AI)"),
    ("2026-05-26", "Contact", "Advisor card, Opéra branch + Google Maps, request form, Doctolib-style booking"),
    ("2026-05-26", "Profile", "Editable personal/contact info, family members, add dependent form"),
    ("2026-05-26", "UI/i18n", "Primary CTAs: nowrap + fixed min-width — no EN/FR layout shift"),
    ("2026-05-26", "Chat library", "5 new NAV scenarios (013–017); Excel v4.0; portal-manual-en.json v4.0"),
]

# ── Existing insurance scenarios (15) ─────────────────────────────────────────
LEGACY_INSURANCE = [
    ("FAQ-001", "Hospitalization", "Private room", "Am I covered for a private hospital room?", "FAQ-001", "coverage_highlight"),
    ("FAQ-002", "International", "Travel abroad", "Am I covered for medical treatment when traveling abroad?", "FAQ-002", "coverage_limits"),
    ("FAQ-003", "Enrollment", "Add dependent", "How do I add a dependent to my coverage?", "FAQ-003", "process_steps"),
    ("FAQ-004", "Claims", "Submit a claim", "How do I submit a reimbursement claim?", "FAQ-004", "workflow_timeline"),
    ("FAQ-005", "Claims", "Claim status", "How can I check my claim status?", "FAQ-005", "claims_board"),
    ("FAQ-006", "Mental Health", "Psych sessions", "How many psychologist sessions am I entitled to?", "FAQ-006", "usage_meter"),
    ("FAQ-007", "Optical", "New glasses", "When can I claim new glasses?", "FAQ-007", "allowance_tracker"),
    ("FAQ-008", "Telemedicine", "Telemedicine", "How do I access telemedicine?", "FAQ-008", "service_access"),
    ("FAQ-009", "Dental", "Child orthodontics", "Is orthodontic treatment covered for my child?", "FAQ-009", "dependent_benefit"),
    ("FAQ-010", "Wellness", "Wellness perks", "What wellness benefits are included?", "FAQ-010", "benefit_tiles"),
    ("FAQ-011", "General", "Tiers payant", "What is tiers payant and how does it work?", "FAQ-011", "comparison_split"),
    ("FAQ-012", "Hospitalization", "Pre-authorization", "Do I need pre-authorization for hospitalization?", "FAQ-012", "checklist_alert"),
    ("SCN-013", "Coverage", "My plan", "Show me my current plan and benefits", None, "plan_summary"),
    ("SCN-014", "Services", "Recommendations", "What services do you recommend for me?", None, "recommendation_cards"),
    ("SCN-015", "Voluntary", "Top-Up Flexi", "What voluntary top-up benefits can I add?", None, "topup_teaser"),
]

NEW_NAV = [
    ("NAV-001", "Portal", "Portal overview", "How do I use the EB Solutions employee portal?", "process_steps"),
    ("NAV-002", "Portal", "Home dashboard", "What can I do on the Home dashboard?", "plan_summary"),
    ("NAV-003", "Portal", "AI Assistant", "How do I use the AI Benefits Assistant?", "service_access"),
    ("NAV-004", "Portal", "My Coverage page", "Where do I find my coverage details and benefit schedule?", "process_steps"),
    ("NAV-005", "Portal", "Claims page", "How do I submit and track a claim in the portal?", "workflow_timeline"),
    ("NAV-006", "Portal", "Services page", "How do I find and access wellness services?", "service_access"),
    ("NAV-007", "Portal", "Top-Up Flexi page", "How do I enroll in voluntary Top-Up Flexi benefits?", "process_steps"),
    ("NAV-008", "Portal", "Bottom navigation", "How does the mobile bottom navigation work?", "process_steps"),
    ("NAV-009", "Portal", "Language switch", "How do I change the portal language to French?", "process_steps"),
    ("NAV-010", "Portal", "Dashboard tiles", "How do I reorder my dashboard tiles?", "process_steps"),
    ("NAV-011", "Portal", "Upload documents", "Where do I upload missing claim documents?", "workflow_timeline"),
    ("NAV-012", "Portal", "Contact support", "How do I contact member services or escalate to a human?", "checklist_alert"),
    ("NAV-013", "Portal", "Contact page", "How do I contact my advisor or book a consultation?", "contact_card"),
    ("NAV-014", "Portal", "Profile page", "How do I update my profile or manage family members?", "profile_summary"),
    ("NAV-015", "Portal", "Plan detail", "Where can I see details of my Global Health Plus or Wellness Pack plan?", "plan_summary"),
    ("NAV-016", "Portal", "Wellness Mileage", "What is Wellness Mileage on the Home page?", "wellness_mileage"),
    ("NAV-017", "Portal", "Action required", "What are the Action required notifications on Home?", "action_notifications"),
]

NEW_INS = [
    ("INS-016", "Coverage", "Mutuelle card", "How do I use my mutuelle card for tiers payant?", "comparison_split"),
    ("INS-017", "Coverage", "Premium split", "How is my premium split between employer and me?", "plan_summary"),
    ("INS-018", "Claims", "Dental documents", "What documents do I need for a dental reimbursement claim?", "checklist_alert"),
    ("INS-019", "Claims", "Processing time", "How long does claim processing usually take?", "workflow_timeline"),
    ("INS-020", "Claims", "Pending documents", "My claim says Pending Documents — what should I do?", "claims_board"),
    ("INS-021", "Voluntary", "Mid-year Top-Up", "Can I subscribe to Top-Up Flexi benefits mid-year?", "process_steps"),
    ("INS-022", "Voluntary", "Active top-ups", "What voluntary benefits am I already enrolled in?", "topup_teaser"),
    ("INS-023", "Claims", "Denied claim", "What can I do if my claim is denied?", "checklist_alert"),
    ("INS-024", "Coverage", "Maternity cover", "Am I covered for maternity and prenatal care?", "coverage_highlight"),
    ("INS-025", "Coverage", "Dental & optical limits", "What are my dental and optical annual limits?", "allowance_tracker"),
]

NEW_MKT = [
    ("MKT-001", "Market", "Mutuelle basics", "What is a mutuelle and how does it work in France?", "comparison_split"),
    ("MKT-002", "Market", "BRSS explained", "What is BRSS and how does it relate to my reimbursement?", "comparison_split"),
    ("MKT-003", "Market", "ANI minimums", "What are ANI minimum employer coverage requirements?", "coverage_highlight"),
    ("MKT-004", "Market", "Optical benchmarks", "What are typical optical allowances in the French market?", "allowance_tracker"),
    ("MKT-005", "Market", "Mental health market", "What mental health coverage is typical in employer plans?", "usage_meter"),
    ("MKT-006", "Market", "Tiers payant practice", "How does tiers payant work in practice in France?", "comparison_split"),
    ("MKT-007", "Market", "Surcomplémentaire", "What is the difference between complementary and surcomplémentaire?", "comparison_split"),
    ("MKT-008", "Market", "Prevention standards", "What preventive care is commonly covered in French EB?", "benefit_tiles"),
    ("MKT-009", "Market", "CPAM workflow", "How does the CPAM décompte fit into reimbursement?", "workflow_timeline"),
    ("MKT-010", "Market", "Cadre benchmarks", "What do executive health plans typically include in France?", "coverage_limits"),
    ("MKT-011", "Market", "Telemedicine trends", "How common is telemedicine in French employee benefits?", "service_access"),
    ("MKT-012", "Market", "Wellness trends", "What wellness benefits are trending in French EB programs?", "benefit_tiles"),
]

NAV_ANSWERS = {
    "NAV-001": "The EB Solutions portal has **nine routes**: **Home** (dashboard), **My Coverage**, **Top-Up Flexi**, **Claims**, **Services**, **Contact**, **Profile**, plus **Plan detail** pages (`/plans/global-health-plus`, `/plans/wellness-pack`). **Ask AI** (Benefits Assistant) opens from the header or bottom nav. Use the header menu on desktop or the bottom dock on mobile.",
    "NAV-002": "Home shows: hero with plan chips (link to plan details), **Wellness Mileage** loyalty card (miles + tier), **Ask Benefits Assistant** and **Submit a claim** CTAs, KPI strip, **Action required** panel (if claims need documents), **Today's focus** recommendations, and draggable tiles (advisor, book consultation, profile, family, utilization, activity, coverage, Top-Up, quick actions). Drag the **Drag to move** bar to reorder tiles; **Reset layout** restores defaults (layout key v5).",
    "NAV-003": "Click **Ask AI** in the header or bottom navigation (rightmost, highlighted). The chat opens above the button with **54 guided scenarios**, visual widgets, and citations. Type a question or expand **Browse common questions**. Page CTAs such as **Ask Benefits Assistant** and **Ask about coverage** also open the assistant. For crises, call 3114 or emergency 15/112.",
    "NAV-004": "Go to **My Coverage**. You'll see Global Health Plus (primary), Wellness Pack add-on, dependents, glossary, and benefit schedule accordion. Click **Manage this plan** for `/plans/global-health-plus` or `/plans/wellness-pack` detail pages with full features and utilization.",
    "NAV-005": "Open **Claims** → **Submit new claim** for the 3-step wizard (type → documents → review). Track claims in the left panel; filter by status. Deep links: `/claims?new=true`, `/claims?id=CLM-xxx`. Pending document claims appear in Home **Action required** with **Upload now** links.",
    "NAV-006": "Open **Services** for eligible programs by category. Use the recommendation banner for personalized picks. **Wellness Pack** button links to plan detail. Click **Access service** for how-to paths, or **Get recommendations** / **Ask AI** for eligibility.",
    "NAV-007": "Go to **Top-Up Flexi** → browse categories → **Add to selection** → **Review & apply** in the sidebar. Confirm payroll deduction acknowledgment. Effective date is the 1st of the month after validation.",
    "NAV-008": "The bottom dock has **seven page tabs** — Home, Coverage, Top-Up, Claims, Services, Contact, Profile — plus **Ask AI** highlighted on the right. It stays visible while scrolling. On desktop, use the full header menu (same seven pages + Ask AI).",
    "NAV-009": "Click **EN | FR** in the top-right header. French translates portal labels and buttons; preference saves automatically. Primary buttons use fixed sizing so layout does not change between languages (no multi-line wrap on **Ask Benefits Assistant**).",
    "NAV-010": "On Home under **Your dashboard**, drag the grey **Drag to move** bar on any tile onto another tile to swap positions. Layout saves in your browser (key `eb-portal-dashboard-tile-order-v5`). Click **Reset layout** to undo.",
    "NAV-011": "Check Home **Action required** first — it lists claims needing documents with **Upload now** → `/claims?id=CLM-xxx`. Or open **Claims** → filter **Pending Documents** → review the checklist (e.g. CPAM décompte from ameli.fr, pre-treatment devis for dental prosthetics). Demo: `CLM-2026-001234`.",
    "NAV-012": "For complex issues: **Contact** page (`/contact`) for your dedicated advisor and consultation booking, or Member Services **+33 1 800 555 0100** (footer). Emergency medical: **15** or **112**. Mental health crisis: **3114**. AI explains processes but cannot guarantee payment.",
    "NAV-013": "Open **Contact** from the menu or Home **Your advisor** / **Book a consultation** tiles. You'll see your EB Solutions advisor (email, phone), Opéra branch with **Open in Maps**, a **Send request** form, and **Consultation booking** (life planning or insurance advisory slots). Ask the assistant CTA is also in the page header.",
    "NAV-014": "Open **Profile** from the menu or Home **My profile** / **Family members** tiles. Edit personal info (name, DOB) and contact details (email, phone, address). View family members with coverage status; use **Add family member** for dependent enrollment (prototype — local state only).",
    "NAV-015": "From **My Coverage**, click **Manage this plan** on each plan card, or from Home click the plan chips in the hero. Routes: `/plans/global-health-plus` (primary — contract, schedule, utilization, recent claims) and `/plans/wellness-pack` (add-on — wellness features and linked services).",
    "NAV-016": "**Wellness Mileage** is a loyalty program on the Home hero card showing your miles balance and tier (Platinum, Gold, Silver, or Explorer). Click the card to open the program modal with earn factors: telemedicine, mental health sessions, wellness screening, gym subsidy, approved claims, voluntary top-up. Miles reflect your utilization profile.",
    "NAV-017": "**Action required** on Home groups all items needing your attention — currently claims with **Pending Documents** status. It shows a count badge, coral-styled alert cards per claim, missing document lists, **Upload now** buttons, and **View all claims**. Separate from **Today's focus**, which shows recommendations only.",
}

INS_ANSWERS = {
    "INS-016": "Present your mutuelle card (Carte Tiers Payant) at network pharmacies, optical, and dental providers. The provider bills CPAM and your mutuelle directly; you pay only non-covered amounts. Card number is on My Coverage.",
    "INS-017": "Under Global Health Plus, employer pays 75% and you pay 25% of the base premium (see My Coverage). Voluntary Top-Up Flexi premiums are billed separately via payroll for the employee share.",
    "INS-018": "Dental claims typically require: original invoice (facture), CPAM décompte, treatment plan for prosthetics/orthodontics, and X-rays if applicable. Submit via Claims → New claim → Dental.",
    "INS-019": "Market average: 8–15 business days after complete file for mutuelle top-up. Optical/dental often 10 days. Complex hospitalization may take longer if pre-auth review is needed.",
    "INS-020": "Check Home **Action required** for pending claims (demo: dental `CLM-2026-001234` needs CPAM décompte + pre-treatment devis). Click **Upload now** or open Claims → **Pending Documents** filter → review checklist → upload PDFs. Ask AI for document-specific help. Incomplete files pause processing.",
    "INS-021": "Yes — Top-Up Flexi allows mid-year enrollment for most options. Coverage starts the 1st of the month following validation. Underwriting-required options may need additional review.",
    "INS-022": "View active voluntary enrollments on the Top-Up Flexi page under **Your active top-ups**, or ask AI to summarize enrolled options and monthly employee cost.",
    "INS-023": "If denied, review the denial reason on the claim detail. You may submit additional documentation or request a review via Member Services within the appeals window stated on your certificate (typically 30–60 days).",
    "INS-024": "Global Health Plus includes enhanced prenatal visits, private room maternity option, and neonatal care top-up per certificate. See benefit schedule → Maternity on My Coverage.",
    "INS-025": "Global Health Plus: optical €350/24mo frames; dental prosthetics €1,200/year; orthodontics for dependents under 18 at 300% BRSS. Essentiel Santé limits are lower — see your schedule.",
}

MKT_ANSWERS = {
    "MKT-001": "A mutuelle is complementary health insurance topping up French Sécurité sociale. Employers must provide ANI-minimum cover; enhanced plans add private room, international travel, and expanded dental/optical.",
    "MKT-002": "BRSS (Base de Remboursement de la Sécurité Sociale) is the tariff reference. CPAM reimburses a % of BRSS; your mutuelle covers the ticket modérateur and may pay multiples of BRSS (150%, 300%).",
    "MKT-003": "ANI requires employers to fund at least 50% of base complementary premium and cover minimum baskets (hospitalization, dental, optical, prevention). Many employers fund 75%+ on cadre plans.",
    "MKT-004": "Market typical: €200 frame allowance every 24 months on standard plans; €350–€450 on executive plans with progressive lens coverage. 100% Santé reforms capped some lens prices.",
    "MKT-005": "Enhanced employer plans commonly offer 8–12 psychologist sessions/year at €0 network copay, plus EAP helpline. Mon Psy provides additional Sécurité sociale sessions separately.",
    "MKT-006": "At network providers, present your mutuelle card — you pay only the non-covered portion. Elsewhere, pay upfront, obtain CPAM décompte, then submit to mutuelle (5–15 business days processing).",
    "MKT-007": "Complémentaire santé = mandatory employer mutuelle meeting ANI. Surcomplémentaire = optional voluntary modules (Top-Up Flexi) with separate enrollment and payroll billing.",
    "MKT-008": "Common inclusions: annual wellness screening, vaccination top-ups, smoking cessation, maternity bundles, and telemedicine. Wellness Pack adds gym subsidy and nutrition coaching.",
    "MKT-009": "After care, download CPAM décompte from ameli.fr. Submit décompte + provider invoice to mutuelle unless tiers payant settled automatically. CPAM typically processes in 5–10 days.",
    "MKT-010": "Cadre plans often include: private room €350–500/day, international emergency €50k+, 300% BRSS dental, concierge care navigation, and second medical opinion.",
    "MKT-011": "Over 60% of large French employers bundle telemedicine; typical €0 copay 24/7 GP access via app. Utilization averages 8–12% of eligible employees annually.",
    "MKT-012": "Trending: €30–50/mo gym subsidies, mindfulness apps, ergonomic assessments, nutrition coaching, and preventive screening campaigns integrated with portal booking.",
}


def load_json(path: Path) -> Any:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


def build_scenario_list() -> list[dict]:
    scenarios = []
    for sid, cat, label, question, faq_id, widget in LEGACY_INSURANCE:
        scenarios.append({
            "id": sid,
            "primaryPillar": "Insurance & Claims",
            "category": cat,
            "label": label,
            "question": question,
            "faqId": faq_id,
            "widgetType": widget,
        })
    for sid, cat, label, question, widget in NEW_NAV:
        scenarios.append({
            "id": sid,
            "primaryPillar": "App Navigation",
            "category": cat,
            "label": label,
            "question": question,
            "faqId": sid,
            "widgetType": widget,
        })
    for sid, cat, label, question, widget in NEW_INS:
        scenarios.append({
            "id": sid,
            "primaryPillar": "Insurance & Claims",
            "category": cat,
            "label": label,
            "question": question,
            "faqId": sid,
            "widgetType": widget,
        })
    for sid, cat, label, question, widget in NEW_MKT:
        scenarios.append({
            "id": sid,
            "primaryPillar": "Health Market",
            "category": cat,
            "label": label,
            "question": question,
            "faqId": sid,
            "widgetType": widget,
        })
    return scenarios


def canonical_answer(scenario: dict) -> tuple[str, str]:
    sid = scenario["id"]
    faq_id = scenario.get("faqId")
    if faq_id and (FAQ_DIR / f"{faq_id}.json").exists():
        faq = load_json(FAQ_DIR / f"{faq_id}.json")
        return faq["answer"], faq.get("source", "")
    if sid in NAV_ANSWERS:
        return NAV_ANSWERS[sid], "chat-operational/portal-navigation/portal-manual-en.json"
    if sid in INS_ANSWERS:
        return INS_ANSWERS[sid], "employees/sample-employees.json; coverage/coverage-schedules.json"
    if sid in MKT_ANSWERS:
        return MKT_ANSWERS[sid], "chat-operational/health-market/france-eb-market-practices-en.json"
    return "Synthesize from employee contract + linked operational files.", "scenario bundle"


def write_faq_item(scenario: dict) -> None:
    sid = scenario["id"]
    path = FAQ_DIR / f"{sid}.json"
    if path.exists() and sid.startswith("FAQ-"):
        return
    answer, source = canonical_answer(scenario)
    save_json(path, {
        "id": sid,
        "intent": "portal_navigation" if scenario["primaryPillar"] == "App Navigation"
        else "market_education" if scenario["primaryPillar"] == "Health Market"
        else "coverage_check",
        "category": scenario["category"],
        "primaryPillar": scenario["primaryPillar"],
        "question": scenario["question"],
        "answer": answer,
        "source": source,
        "audience": "Employee",
        "country": "FR",
        "language": "en",
        "operationalFile": f"faq/items/{sid}.json",
        "productIds": ["FR-EHP-002", "FR-WEL-001"] if scenario["primaryPillar"] != "Health Market" else [],
        "relatedBenefitCodes": [],
        "chatScenarioIds": [sid],
        "keywords": scenario["label"].lower().split(),
        "lastUpdated": "2026-05-26",
    })


def data_paths_for(scenario: dict) -> dict:
    sid = scenario["id"]
    pillar = scenario["primaryPillar"]
    idx = sum(1 for c in sid if c.isdigit())  # simple hash substitute
    num = int("".join(c for c in sid if c.isdigit()) or "1")

    base = {
        "faq": f"faq/items/{scenario.get('faqId') or sid}.json",
        "benefits": [],
        "claims": [],
        "providers": [],
        "enrollment": [],
        "preauth": [],
        "international": [],
        "wellness": [],
        "voluntary": [],
        "documents": [],
        "navigation": [],
        "market": [],
        "guardrails": [],
    }

    if pillar == "App Navigation":
        base["navigation"] = ["chat-operational/portal-navigation/portal-manual-en.json"]
        if "Claims" in sid or "NAV-005" in sid or "NAV-011" in sid or sid == "NAV-017":
            base["claims"] = ["claims/claims-status-mock.json", f"claims/records/CLM-2026-{500000 + num:06d}.json"]
            base["documents"] = ["documents/templates/DOC-001.json"]
        if "Top-Up" in scenario["label"] or sid == "NAV-007":
            base["voluntary"] = ["voluntary/scenarios/VOL-0001.json"]
        if sid in ("NAV-013", "NAV-012"):
            base["navigation"].append("chat-operational/portal-navigation/portal-manual-en.json")
        if sid in ("NAV-014",):
            base["enrollment"] = ["enrollment/scenarios/ENR-0001.json"]
        if sid in ("NAV-015",):
            base["benefits"] = ["coverage/coverage-schedules.json", "products/product-catalog.json"]
        if sid == "NAV-016":
            base["wellness"] = ["wellness/programs/WEL-001.json"]
        return base

    if pillar == "Health Market":
        base["market"] = ["chat-operational/health-market/france-eb-market-practices-en.json"]
        base["guardrails"] = ["chat-operational/guardrails/fwa-blocklist-en.json"]
        if num <= 3:
            base["benefits"] = [f"coverage/benefits/BEN-{num:03d}.json"]
        return base

    # Insurance & Claims
    base["benefits"] = [f"coverage/benefits/BEN-{((num - 1) % 10) + 1:03d}.json"]
    if scenario["category"] in ("Claims",) or sid.startswith("INS-01"):
        base["claims"] = [f"claims/records/CLM-2026-{500000 + num:06d}.json"]
        base["documents"] = ["documents/templates/DOC-001.json"]
    if scenario["category"] == "International" or sid == "INS-024":
        base["international"] = ["international/countries/INT-001.json"]
    if scenario["category"] == "Voluntary" or sid.startswith("INS-02"):
        base["voluntary"] = ["voluntary/scenarios/VOL-0001.json"]
    if scenario["category"] == "Hospitalization":
        base["preauth"] = ["preauthorization/rules/PA-001.json"]
    if scenario["category"] in ("Wellness", "Telemedicine", "Mental Health"):
        base["wellness"] = ["wellness/programs/WEL-001.json"]
    if scenario["category"] == "Enrollment":
        base["enrollment"] = ["enrollment/scenarios/ENR-0001.json"]
    if num % 3 == 0:
        base["providers"] = [f"providers/network/PRV-FR-{num:05d}.json"]
    return base


def build_bundle(scenario: dict) -> dict:
    return {
        "scenarioId": scenario["id"],
        "label": scenario["label"],
        "question": scenario["question"],
        "widgetType": scenario["widgetType"],
        "category": scenario["category"],
        "primaryPillar": scenario["primaryPillar"],
        "faqId": scenario.get("faqId"),
        "dataPaths": data_paths_for(scenario),
        "employeeContext": "EMP-2024-10482",
        "productContext": "FR-EHP-002",
    }


def flatten_paths(data_paths: dict) -> str:
    lines = []
    for key, val in data_paths.items():
        if not val:
            continue
        if isinstance(val, list):
            lines.extend(f"reference-data/{p}" for p in val)
        elif isinstance(val, str):
            lines.append(f"reference-data/{val}")
    return "\n".join(lines)


def build_system_prompt(bundle: dict, answer: str, pillar: str) -> str:
    fwa_note = ""
    if pillar == "Health Market":
        fwa_note = """
FWA GUARDRAIL: Do NOT answer fraud, waste, abuse, investigation, or claim falsification questions.
If detected, use refusal from chat-operational/guardrails/fwa-blocklist-en.json and redirect to Member Services."""
    nav_note = ""
    if pillar == "App Navigation":
        nav_note = """
NAVIGATION MODE: Act as a conversational portal manual. Give step-by-step UI paths (menu → page → button).
Include deep links where applicable (/claims?new=true, /claims?id=CLM-xxx, /contact, /profile, /plans/global-health-plus, /plans/wellness-pack). Do not invent features not in portal-manual-en.json v4.0."""

    return f"""You are the EB Solutions Benefits Assistant for French Employee Benefits (mutuelle).
PRIMARY PILLAR: {pillar}
SCENARIO: {bundle["scenarioId"]} — {bundle["label"]}
MARKET: France | LANGUAGE: English (mirror FR if user locale=fr) | AUDIENCE: Employee

EMPLOYEE CONTEXT: EMP-2024-10482 (Tom Cruise, Acme Corp France SAS, Paris)
PRIMARY PRODUCT: Global Health Plus (FR-EHP-002) | ADD-ON: Wellness Pack (FR-WEL-001)
{nav_note}{fwa_note}

TASK:
1. Retrieve operational data from reference paths in this row.
2. Answer using ONLY retrieved certificate, portal manual, or market education data.
3. Personalize for active plan when pillar = Insurance & Claims.
4. Render widget: {bundle["widgetType"]} → {WIDGET_DESCRIPTIONS.get(bundle["widgetType"], "Custom")}

RESPONSE RULES:
- Ground answers in retrieved documents with citations.
- Use uncertainty phrasing: "Based on your plan documents," / "Generally in the French market,"
- Never guarantee payment; no medical/legal diagnosis.
- Append disclaimer: "{DISCLAIMER}"

CANONICAL ANSWER (ground truth):
{answer}"""


def build_rag_prompt(bundle: dict, pillar: str) -> str:
    paths = flatten_paths(bundle.get("dataPaths", {}))
    return f"""Retrieve documents for {bundle["scenarioId"]} [{pillar}].

PRIMARY QUERY: "{bundle["question"]}"

SCENARIO BUNDLE: reference-data/chat-operational/scenario-bundles/{bundle["scenarioId"]}.json

EXPLICIT PATHS:
{paths}

RETRIEVAL STRATEGY:
1. Load scenario bundle and linked FAQ item.
2. If App Navigation → prioritize portal-manual-en.json sections matching route.
3. If Insurance → merge employee.json + benefit codes + claims records + product catalog.
4. If Health Market → load france-eb-market-practices-en.json topic; NEVER retrieve FWA/SIU content.
5. Rank: employeeId match > productId match > pillar category match.

OUTPUT: Top 8 chunks + source metadata. Block if query matches fwa-blocklist-en.json keywords."""


def style_header_row(ws, headers: list[str], fill_color: str = "1B365D") -> None:
    header_fill = PatternFill("solid", fgColor=fill_color)
    header_font = Font(bold=True, color="FFFFFF", size=10)
    thin = Side(style="thin", color="DDE4EC")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)
    for col, h in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(wrap_text=True, vertical="top")
        cell.border = border


def write_excel(scenarios: list[dict], bundles: dict[str, dict]) -> Path:
    wb = Workbook()
    thin = Side(style="thin", color="DDE4EC")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    # ── Overview ──
    ws0 = wb.active
    ws0.title = "Overview"
    ws0.append(["EB Solutions — Chat Prompt Library"])
    ws0.append(["Version", f"{LIBRARY_VERSION} Professional"])
    ws0.append(["Generated", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")])
    ws0.append(["Market", "France — Employee Benefits (mutuelle)"])
    ws0.append(["Total scenarios", len(scenarios)])
    ws0.append(["Excel output", EXCEL_FILENAME])
    ws0.append(["Previous archive", ARCHIVE_FILENAME])
    ws0.append(["Legacy filename", "EB_Solutions_Chat_Prompts_15_Scenarios.xlsx (v3.0 — superseded)"])
    ws0.append([])
    ws0.append(["Primary Pillar", "Count", "Purpose"])
    pillars = ["App Navigation", "Insurance & Claims", "Health Market"]
    for p in pillars:
        ws0.append([p, sum(1 for s in scenarios if s["primaryPillar"] == p), {
            "App Navigation": "Conversational portal manual — how to use each page",
            "Insurance & Claims": "Contract, coverage, claims, Top-Up voluntary benefits",
            "Health Market": "Market practice & benchmarks — NO fraud/waste/abuse",
        }[p]])
    ws0.column_dimensions["A"].width = 28
    ws0.column_dimensions["B"].width = 12
    ws0.column_dimensions["C"].width = 60

    # ── All Scenario Prompts ──
    ws = wb.create_sheet("Scenario Prompts")
    headers = [
        "No.", "Primary Pillar", "Scenario ID", "Category", "Nav Label",
        "User Question", "User Prompt Variants", "System Prompt", "RAG Retrieval Prompt",
        "Widget Type", "Expected Widget", "Response Instructions",
        "FAQ ID", "Canonical Answer", "Citation", "Reference Paths", "Follow-ups", "Priority",
    ]
    style_header_row(ws, headers)

    follow_ups_map = {
        "App Navigation": "Try it in portal | Ask about my coverage | Contact member services",
        "Insurance & Claims": "Submit claim | Check status | Top-Up Flexi | Another topic",
        "Health Market": "Compare to my plan | How to claim | Ask about my contract",
    }

    for i, scenario in enumerate(scenarios, 1):
        sid = scenario["id"]
        bundle = bundles[sid]
        answer, source = canonical_answer(scenario)
        pillar = scenario["primaryPillar"]
        variants = " | ".join(dict.fromkeys([
            scenario["question"],
            f"Can you help me with {scenario['label'].lower()}?",
            f"I need information about {scenario['label'].lower()}.",
        ]))
        row = i + 1
        values = [
            i, pillar, sid, scenario["category"], scenario["label"],
            scenario["question"], variants,
            build_system_prompt(bundle, answer, pillar),
            build_rag_prompt(bundle, pillar),
            scenario["widgetType"],
            WIDGET_DESCRIPTIONS.get(scenario["widgetType"], ""),
            f"Render {scenario['widgetType']} widget + citations + disclaimer. Pillar={pillar}.",
            scenario.get("faqId") or "—",
            answer, source,
            flatten_paths(bundle.get("dataPaths", {})),
            follow_ups_map[pillar],
            "P1" if sid.startswith("NAV-") or sid in ("FAQ-004", "FAQ-005", "SCN-013", "INS-020", "NAV-017") else "P2",
        ]
        pillar_fill = PatternFill("solid", fgColor=PILLAR_COLORS.get(pillar, "FFFFFF"))
        for col, val in enumerate(values, 1):
            cell = ws.cell(row=row, column=col, value=val)
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            cell.border = border
            if col == 2:
                cell.fill = pillar_fill
                cell.font = Font(color="FFFFFF", bold=True, size=9)
            if col in (8, 9, 14, 16):
                cell.font = Font(size=9)

    widths = [4, 18, 12, 14, 16, 32, 36, 52, 44, 16, 28, 32, 10, 44, 28, 40, 28, 8]
    for col, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(col)].width = w
    ws.freeze_panes = "A2"

    # ── Pillar sheets ──
    for pillar in pillars:
        short = pillar.replace(" & ", " ").replace(" ", "")[:12]
        wsp = wb.create_sheet(pillar[:31])
        style_header_row(wsp, ["No.", "Scenario ID", "Label", "Question", "Widget", "Priority"], PILLAR_COLORS[pillar])
        n = 1
        for s in scenarios:
            if s["primaryPillar"] != pillar:
                continue
            wsp.append([n, s["id"], s["label"], s["question"], s["widgetType"], "P1" if n <= 5 else "P2"])
            n += 1
        for col, w in enumerate([5, 14, 18, 40, 16, 8], 1):
            wsp.column_dimensions[get_column_letter(col)].width = w
        wsp.freeze_panes = "A2"

    # ── RAG Index ──
    ws2 = wb.create_sheet("RAG Data Index")
    style_header_row(ws2, ["Scenario ID", "Pillar", "Domain", "File Path", "Purpose"])
    domain_purpose = {
        "faq": "Canonical Q&A ground truth",
        "navigation": "Portal manual section",
        "market": "French EB market education",
        "guardrails": "FWA blocklist / refusal",
        "benefits": "Benefit code & BRSS limits",
        "claims": "Employee claim record",
        "providers": "Network / tiers payant",
        "enrollment": "Life-event enrollment",
        "preauth": "Pre-authorization rule",
        "international": "Travel emergency rule",
        "wellness": "Wellness program",
        "voluntary": "Top-Up Flexi scenario",
        "documents": "Required document template",
    }
    for s in scenarios:
        dp = bundles[s["id"]].get("dataPaths", {})
        for domain, val in dp.items():
            if not val:
                continue
            paths = val if isinstance(val, list) else [val]
            for p in paths:
                ws2.append([s["id"], s["primaryPillar"], domain, f"reference-data/{p}", domain_purpose.get(domain, "Operational")])
    for col, w in enumerate([14, 18, 14, 48, 32], 1):
        ws2.column_dimensions[get_column_letter(col)].width = w
    ws2.freeze_panes = "A2"

    # ── Guardrails ──
    ws3 = wb.create_sheet("Guardrails & FWA")
    fwa = load_json(REF / "chat-operational" / "guardrails" / "fwa-blocklist-en.json")
    ws3.append(["FWA / Fraud / Waste / Abuse — OUT OF SCOPE"])
    ws3.append(["Refusal message", fwa["refusalMessage"]])
    ws3.append([])
    ws3.append(["Blocked keywords (sample)"])
    for kw in fwa["blockedKeywords"][:15]:
        ws3.append(["", kw])
    ws3.append([])
    ws3.append(["Allowed alternatives"])
    for alt in fwa["allowedAlternatives"]:
        ws3.append(["", alt])
    ws3.column_dimensions["A"].width = 22
    ws3.column_dimensions["B"].width = 80

    # ── Quick Test ──
    ws4 = wb.create_sheet("Quick Test Prompts")
    style_header_row(ws4, ["Scenario ID", "Pillar", "Copy-Paste Prompt", "Widget", "Pass Criteria"])
    for s in scenarios:
        ws4.append([
            s["id"], s["primaryPillar"], s["question"], s["widgetType"],
            "Widget renders | answer matches canonical | disclaimer | citations | FWA blocked if applicable",
        ])
    ws4.column_dimensions["A"].width = 14
    ws4.column_dimensions["B"].width = 18
    ws4.column_dimensions["C"].width = 52
    ws4.column_dimensions["D"].width = 18
    ws4.column_dimensions["E"].width = 50
    ws4.freeze_panes = "A2"

    # ── LLM Config ──
    ws5 = wb.create_sheet("LLM System Config")
    schema = load_json(REF / "metadata" / "schema.json")
    ws5.append(["Global system instructions"])
    ws5.append(["Disclaimer", schema["responsePolicy"]["disclaimerText"]])
    ws5.append(["Require citation", schema["responsePolicy"]["requireCitation"]])
    ws5.append(["Uncertainty phrases", ", ".join(schema["responsePolicy"]["uncertaintyPhrasing"])])
    ws5.append(["Forbidden phrases", ", ".join(schema["responsePolicy"]["forbiddenPhrasing"])])
    ws5.append([])
    ws5.append(["Escalation triggers"])
    for esc in schema["escalationTriggers"]:
        ws5.append([esc["triggerId"], esc["action"], ", ".join(esc["patterns"])])
    ws5.column_dimensions["A"].width = 20
    ws5.column_dimensions["B"].width = 30
    ws5.column_dimensions["C"].width = 60

    # ── Portal Routes (v4.0) ──
    ws6 = wb.create_sheet("Portal Routes")
    style_header_row(ws6, ["Route", "Page", "Description", "Deep links / notes"], "2C5282")
    route_notes = {
        "/": "Wellness Mileage card; Action required panel; tile order v5",
        "/claims": "?new=true wizard; ?id=CLM-xxx select claim",
        "/contact": "Advisor, map, request form, booking",
        "/profile": "Edit profile; family members",
        "/plans/global-health-plus": "From Coverage Manage this plan or Home chip",
        "/plans/wellness-pack": "From Services or Coverage add-on card",
    }
    for route, label, desc in PORTAL_ROUTES:
        ws6.append([route, label, desc, route_notes.get(route, "")])
    for col, w in enumerate([28, 18, 48, 40], 1):
        ws6.column_dimensions[get_column_letter(col)].width = w
    ws6.freeze_panes = "A2"

    # ── Changelog v4.0 ──
    ws7 = wb.create_sheet("Changelog v4.0")
    style_header_row(ws7, ["Date", "Area", "Change"], "276749")
    for date, area, change in PORTAL_CHANGELOG_V4:
        ws7.append([date, area, change])
    ws7.column_dimensions["A"].width = 14
    ws7.column_dimensions["B"].width = 16
    ws7.column_dimensions["C"].width = 72
    ws7.freeze_panes = "A2"

    # ── Widget Catalog ──
    ws8 = wb.create_sheet("Widget Catalog")
    style_header_row(ws8, ["Widget Type", "Description", "Used in scenarios"])
    widget_usage: dict[str, list[str]] = {}
    for s in scenarios:
        wt = s["widgetType"]
        widget_usage.setdefault(wt, []).append(s["id"])
    for wt, desc in WIDGET_DESCRIPTIONS.items():
        ids = ", ".join(widget_usage.get(wt, []))
        ws8.append([wt, desc, ids or "—"])
    ws8.column_dimensions["A"].width = 22
    ws8.column_dimensions["B"].width = 56
    ws8.column_dimensions["C"].width = 40
    ws8.freeze_panes = "A2"

    out_path = OUT_DIR / EXCEL_FILENAME
    wb.save(out_path)
    return out_path


def update_manifest(scenarios: list[dict]) -> None:
    manifest_path = REF / "metadata" / "operational-manifest.json"
    manifest = load_json(manifest_path)
    mapping = {}
    for s in scenarios:
        sid = s["id"]
        pillar = s["primaryPillar"]
        if pillar == "App Navigation":
            mapping[sid] = ["chat-operational/portal-navigation/", "faq/items/"]
        elif pillar == "Health Market":
            mapping[sid] = ["chat-operational/health-market/", "chat-operational/guardrails/"]
        else:
            mapping[sid] = manifest.get("chatScenarioMapping", {}).get(sid, [
                "coverage/benefits/", "claims/records/", "employees/",
            ])
    manifest["version"] = LIBRARY_VERSION
    manifest["generatedAt"] = datetime.now(timezone.utc).isoformat()
    manifest["purpose"] = "Operational RAG for App Navigation, Insurance & Claims, and Health Market chat scenarios"
    manifest["chatScenarioMapping"] = mapping
    manifest["primaryPillars"] = {
        "App Navigation": sum(1 for s in scenarios if s["primaryPillar"] == "App Navigation"),
        "Insurance & Claims": sum(1 for s in scenarios if s["primaryPillar"] == "Insurance & Claims"),
        "Health Market": sum(1 for s in scenarios if s["primaryPillar"] == "Health Market"),
    }
    manifest["chatOperationalBundles"] = len(scenarios)
    manifest.setdefault("domains", {})["chat-operational/portal-navigation"] = 1
    manifest["domains"]["chat-operational/health-market"] = 1
    manifest["domains"]["chat-operational/guardrails"] = 1
    manifest["domains"]["chat-operational/scenario-bundles"] = len(scenarios)
    save_json(manifest_path, manifest)


def main() -> None:
    scenarios = build_scenario_list()
    print(f"Total scenarios: {len(scenarios)}")

    # chat-scenarios.json
    save_json(REF / "faq" / "chat-scenarios.json", {
        "version": LIBRARY_VERSION,
        "market": "France",
        "context": "French Employee Benefits — 3-pillar chat: App Navigation | Insurance & Claims | Health Market (portal v4.0)",
        "primaryPillars": ["App Navigation", "Insurance & Claims", "Health Market"],
        "scenarios": scenarios,
    })

    bundles: dict[str, dict] = {}
    for s in scenarios:
        write_faq_item(s)
        bundle = build_bundle(s)
        bundles[s["id"]] = bundle
        save_json(BUNDLES_DIR / f"{s['id']}.json", bundle)

    save_json(BUNDLES_DIR / "_all.json", {"count": len(bundles), "bundles": list(bundles.values())})
    update_manifest(scenarios)

    out_path = write_excel(scenarios, bundles)
    print(f"Saved Excel: {out_path}")
    print(f"Archive (unchanged): {OUT_DIR / ARCHIVE_FILENAME}")
    print(f"Sheets: Overview, Scenario Prompts, 3 pillar sheets, RAG Index, Guardrails, Quick Test, LLM Config, Portal Routes, Changelog v4.0, Widget Catalog")
    print(f"Pillars: Nav={sum(1 for s in scenarios if s['primaryPillar']=='App Navigation')}, "
          f"Ins={sum(1 for s in scenarios if s['primaryPillar']=='Insurance & Claims')}, "
          f"Mkt={sum(1 for s in scenarios if s['primaryPillar']=='Health Market')}")


if __name__ == "__main__":
    main()

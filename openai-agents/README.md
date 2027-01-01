# OpenAI Agents SDK — agent definition (agent.json)

> Auto-generated from `skills/*/SKILL.md` by `scripts/build-exports.mjs`.
> **Do not edit these files by hand** — edit the source skill and regenerate.

1898 skills exported. Copy a `agent.json` into the tool to use it.

```python
import json
from agents import Agent, Runner

spec = json.load(open("pm-essentials/prd-template/agent.json"))
prd = Agent(name=spec["name"], instructions=spec["instructions"], handoff_description=spec["handoff_description"])
print(Runner.run_sync(prd, "A referral programme for B2B users").final_output)
```

```ts
import { Agent, run } from "@openai/agents";
import spec from "./pm-essentials/prd-template/agent.json" with { type: "json" };

const prd = new Agent({ name: spec.name, instructions: spec.instructions, handoffDescription: spec.handoff_description });
console.log((await run(prd, "A referral programme for B2B users")).finalOutput);
```

Several specs can be handed to one triage agent as `handoffs`; the `handoff_description` is what it routes on.

Every file ends with a provenance block: library version, source path, the SHA-256 of the source
`SKILL.md` and the licence. The same hash is published at `https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json`,
so a copy can be checked against the library with `shasum -a 256` on the source file.

| Skill | Bundle | Path |
|---|---|---|
| 360-Degree Feedback Template | `pm-people` | `pm-people/360-feedback-template/agent.json` |
| 401k Plan Decoder | `pm-decoders` | `pm-decoders/401k-plan-decoder/agent.json` |
| A/B Test Planner | `pm-delivery` | `pm-delivery/ab-test-planner/agent.json` |
| A/B Test Readout | `pm-data` | `pm-data/ab-test-readout/agent.json` |
| Academic CV | `pm-cv` | `pm-cv/academic-cv/agent.json` |
| Accessibility Audit | `pm-design` | `pm-design/accessibility-audit/agent.json` |
| Accessible Travel Planner | `pm-accessibility` | `pm-accessibility/accessible-travel-planner/agent.json` |
| Accommodation Request | `pm-accessibility` | `pm-accessibility/accommodation-request/agent.json` |
| Account Plan | `pm-sales` | `pm-sales/account-plan/agent.json` |
| Account Recovery Plan | `pm-digital-safety` | `pm-digital-safety/account-recovery-plan/agent.json` |
| Acquirer Red Team | `pm-simulators` | `pm-simulators/acquirer-red-team/agent.json` |
| Acquisition Proposal | `pm-libraries-museums` | `pm-libraries-museums/acquisition-proposal/agent.json` |
| Action Feature Launch Gate | `pm-agent-product` | `pm-agent-product/action-feature-launch-gate/agent.json` |
| Action Receipt | `pm-muse` | `pm-muse/action-receipt/agent.json` |
| Action Runner | `pm-cross` | `pm-cross/action-runner/agent.json` |
| Ad Copy | `pm-copy` | `pm-copy/ad-copy/agent.json` |
| AEO Optimizer | `pm-writers` | `pm-writers/aeo-optimizer/agent.json` |
| After The Disaster | `pm-emergency` | `pm-emergency/after-the-disaster/agent.json` |
| Agenda Or Cancel | `pm-cowork` | `pm-cowork/agenda-or-cancel/agent.json` |
| Agent Access Policy Writer | `pm-agent-product` | `pm-agent-product/agent-access-policy-writer/agent.json` |
| Agent Ads Guardrails | `pm-agent-product` | `pm-agent-product/agent-ads-guardrails/agent.json` |
| Agent Checkout Readiness | `pm-muse` | `pm-muse/agent-checkout-readiness/agent.json` |
| Agent Chooser | `pm-agent-apps` | `pm-agent-apps/agent-chooser/agent.json` |
| Agent Design Review | `pm-ai` | `pm-ai/agent-design-review/agent.json` |
| Agent Era Pricing | `pm-agentnative` | `pm-agentnative/agent-era-pricing/agent.json` |
| Agent Fleet Cost Review | `pm-agent-product` | `pm-agent-product/agent-fleet-cost-review/agent.json` |
| Agent Hiring Panel | `pm-2027` | `pm-2027/agent-hiring-panel/agent.json` |
| Agent Impersonation Check | `pm-agent-apps` | `pm-agent-apps/agent-impersonation-check/agent.json` |
| Agent Inbox Rules | `pm-muse` | `pm-muse/agent-inbox-rules/agent.json` |
| Agent Incident Postmortem | `pm-agentops` | `pm-agentops/agent-incident-postmortem/agent.json` |
| Agent Kill Switch Plan | `pm-duet` | `pm-duet/agent-kill-switch-plan/agent.json` |
| Agent Memory Audit | `pm-muse` | `pm-muse/agent-memory-audit/agent.json` |
| Agent Metrics Verifier | `pm-agent-apps` | `pm-agent-apps/agent-metrics-verifier/agent.json` |
| Agent Mistake Recovery | `pm-agent-apps` | `pm-agent-apps/agent-mistake-recovery/agent.json` |
| Agent Negotiation Brief | `pm-agentnative` | `pm-agentnative/agent-negotiation-brief/agent.json` |
| Agent Observability Spec | `pm-agentops` | `pm-agentops/agent-observability-spec/agent.json` |
| Agent Output Review | `pm-method` | `pm-method/agent-output-review/agent.json` |
| Agent Project File | `pm-agentnative` | `pm-agentnative/agent-project-file/agent.json` |
| Agent Query Letter | `pm-authors` | `pm-authors/agent-query-letter/agent.json` |
| Agent Readiness Audit | `pm-agentnative` | `pm-agentnative/agent-readiness-audit/agent.json` |
| Agent Ready Business Page | `pm-agent-product` | `pm-agent-product/agent-ready-business-page/agent.json` |
| Agent Scheduled Task Spec | `pm-muse` | `pm-muse/agent-scheduled-task-spec/agent.json` |
| Agent Severance | `pm-2027` | `pm-2027/agent-severance/agent.json` |
| Agent Spec | `pm-ai` | `pm-ai/agent-spec/agent.json` |
| Agent Spending Mandate | `pm-agentnative` | `pm-agentnative/agent-spending-mandate/agent.json` |
| Agent Store Listing | `pm-agent-product` | `pm-agent-product/agent-store-listing/agent.json` |
| Agent Subscription Audit | `pm-agent-apps` | `pm-agent-apps/agent-subscription-audit/agent.json` |
| Agent Switch Plan | `pm-agent-apps` | `pm-agent-apps/agent-switch-plan/agent.json` |
| Agent To Agent Brief | `pm-agent-apps` | `pm-agent-apps/agent-to-agent-brief/agent.json` |
| Agent Traffic Metrics | `pm-agent-product` | `pm-agent-product/agent-traffic-metrics/agent.json` |
| Agent Usage Budgeter | `pm-muse` | `pm-muse/agent-usage-budgeter/agent.json` |
| Agent Wallet Setup | `pm-agent-apps` | `pm-agent-apps/agent-wallet-setup/agent.json` |
| Aging-in-Place Assessment | `pm-caregiving` | `pm-caregiving/aging-in-place-assessment/agent.json` |
| Aging Parent Talks | `pm-aging-parents` | `pm-aging-parents/aging-parent-talks/agent.json` |
| AGM In A Box | `pm-committee` | `pm-committee/agm-in-a-box/agent.json` |
| AI-Agent Reliability | `pm-ai-native` | `pm-ai-native/ai-agent-reliability/agent.json` |
| AI Assistance Statement | `pm-personal` | `pm-personal/ai-assistance-statement/agent.json` |
| AI-Assisted Performance Review | `pm-aiwork` | `pm-aiwork/ai-assisted-performance-review/agent.json` |
| AI Code Review | `pm-engineering` | `pm-engineering/ai-code-review/agent.json` |
| AI Content Audit | `pm-aiwork` | `pm-aiwork/ai-content-audit/agent.json` |
| AI-Context Primer | `pm-ai-native` | `pm-ai-native/ai-context-primer/agent.json` |
| AI Disclosure Policy | `pm-2027` | `pm-2027/ai-disclosure-policy/agent.json` |
| AI Ethics Review | `pm-advanced` | `pm-advanced/ai-ethics-review/agent.json` |
| AI Eval Plan | `pm-ai` | `pm-ai/ai-eval-plan/agent.json` |
| AI Feature PRD | `pm-ai` | `pm-ai/ai-feature-prd/agent.json` |
| AI-Output Verifier | `pm-ai-native` | `pm-ai-native/ai-output-verifier/agent.json` |
| AI Product Canvas | `pm-advanced` | `pm-advanced/ai-product-canvas/agent.json` |
| AI ROI Audit | `pm-aiwork` | `pm-aiwork/ai-roi-audit/agent.json` |
| AI-Tool Picker | `pm-ai-native` | `pm-ai-native/ai-tool-picker/agent.json` |
| AI Usage Policy | `pm-aiwork` | `pm-aiwork/ai-usage-policy/agent.json` |
| AI-Workflow Designer | `pm-ai-native` | `pm-ai-native/ai-workflow-designer/agent.json` |
| Air Quality | `pm-live` | `pm-live/air-quality/agent.json` |
| All Hands Deck | `pm-cowork` | `pm-cowork/all-hands-deck/agent.json` |
| Altitude Shifter | `pm-comms` | `pm-comms/altitude-shifter/agent.json` |
| Ambiguity Resolver | `pm-strategy` | `pm-strategy/ambiguity-resolver/agent.json` |
| Analyst Relations Brief | `pm-pmm` | `pm-pmm/analyst-relations-brief/agent.json` |
| Analytics Event Taxonomy | `pm-data` | `pm-data/analytics-event-taxonomy/agent.json` |
| Announcement Card | `pm-visuals` | `pm-visuals/announcement-card/agent.json` |
| Annual Meeting Pack | `pm-faith-community` | `pm-faith-community/annual-meeting-pack/agent.json` |
| Annual Report Tutor | `pm-investing-literacy` | `pm-investing-literacy/annual-report-tutor/agent.json` |
| Anz Arrival Setup Checklist | `pm-anz` | `pm-anz/anz-arrival-setup-checklist/agent.json` |
| API Docs Writer | `pm-engineering` | `pm-engineering/api-docs-writer/agent.json` |
| API For Yourself | `pm-2027` | `pm-2027/api-for-yourself/agent.json` |
| API Test Plan | `pm-qa` | `pm-qa/api-test-plan/agent.json` |
| API Versioning Strategy | `pm-engineering` | `pm-engineering/api-versioning-strategy/agent.json` |
| Apology Letter | `pm-crisis` | `pm-crisis/apology-letter/agent.json` |
| App Review Rejection Response | `pm-mobile-dev` | `pm-mobile-dev/app-review-rejection-response/agent.json` |
| App Store Submission Guard | `pm-fieldwork` | `pm-fieldwork/app-store-submission-guard/agent.json` |
| Appliance Buying Guide | `pm-lifeadmin` | `pm-lifeadmin/appliance-buying-guide/agent.json` |
| Application Tracker | `pm-cv` | `pm-cv/application-tracker/agent.json` |
| Apprentice First Week | `pm-trades` | `pm-trades/apprentice-first-week/agent.json` |
| Approval Policy Designer | `pm-duet` | `pm-duet/approval-policy-designer/agent.json` |
| Approval Ux Teardown | `pm-agent-product` | `pm-agent-product/approval-ux-teardown/agent.json` |
| Architectural Programme Brief | `pm-architecture` | `pm-architecture/architectural-programme-brief/agent.json` |
| Architectural Specification Section | `pm-architecture` | `pm-architecture/architectural-specification/agent.json` |
| Architecture Client Presentation | `pm-architecture` | `pm-architecture/architecture-client-presentation/agent.json` |
| Architecture Decision Record (ADR) | `pm-engineering` | `pm-engineering/architecture-decision-record/agent.json` |
| Architecture Diagram | `pm-visuals` | `pm-visuals/architecture-diagram/agent.json` |
| Archival Finding Aid | `pm-libraries-museums` | `pm-libraries-museums/archival-finding-aid/agent.json` |
| Archive Strategy | `pm-cowork` | `pm-cowork/archive-strategy/agent.json` |
| Arrival Setup | `pm-newcomer` | `pm-newcomer/arrival-setup/agent.json` |
| Ask for a Raise | `pm-wealth` | `pm-wealth/ask-for-a-raise/agent.json` |
| Asset Condition Summary | `pm-energy-utilities` | `pm-energy-utilities/asset-condition-summary/agent.json` |
| Assumption Audit | `pm-thinking` | `pm-thinking/assumption-audit/agent.json` |
| Assumption Bounty | `pm-warroom` | `pm-warroom/assumption-bounty/agent.json` |
| Assumption Mapper | `pm-discovery` | `pm-discovery/assumption-mapper/agent.json` |
| Async Decision Memo | `pm-operations` | `pm-operations/async-decision-memo/agent.json` |
| Async Instead | `pm-cowork` | `pm-cowork/async-instead/agent.json` |
| Async Standup Compiler (Live) | `pm-cowork-live` | `pm-cowork-live/async-standup-compiler/agent.json` |
| Async Update Format | `pm-cowork` | `pm-cowork/async-update-format/agent.json` |
| ATS Detector | `pm-cv` | `pm-cv/ats-detector/agent.json` |
| Attention Reset | `pm-newgen` | `pm-newgen/attention-reset/agent.json` |
| Au Centrelink Claim Prep | `pm-anz` | `pm-anz/au-centrelink-claim-prep/agent.json` |
| Au Dismissal Facts Prep | `pm-anz` | `pm-anz/au-dismissal-facts-prep/agent.json` |
| Au Payslip Super Check | `pm-anz` | `pm-anz/au-payslip-super-check/agent.json` |
| Au Rental Bond Dispute Prep | `pm-anz` | `pm-anz/au-rental-bond-dispute-prep/agent.json` |
| Au Tax Return Records Prep | `pm-anz` | `pm-anz/au-tax-return-records-prep/agent.json` |
| Audit Finding Response | `pm-aviation` | `pm-aviation/audit-finding-response/agent.json` |
| Audited Boundary Check | `pm-investing-literacy` | `pm-investing-literacy/audited-boundary-check/agent.json` |
| Auto Repair Estimate Decoder | `pm-decoders` | `pm-decoders/auto-repair-estimate-decoder/agent.json` |
| Autopilot Charter | `pm-autopilot` | `pm-autopilot/autopilot-charter/agent.json` |
| Aviation Safety Report Writeup | `pm-aviation` | `pm-aviation/aviation-safety-report-writeup/agent.json` |
| Awkward Message Helper | `pm-comms` | `pm-comms/awkward-message-helper/agent.json` |
| Back Cover Copy | `pm-authors` | `pm-authors/back-cover-copy/agent.json` |
| Backup Strategy | `pm-digital-safety` | `pm-digital-safety/backup-strategy/agent.json` |
| Baggage Claim Reply | `pm-aviation` | `pm-aviation/baggage-claim-reply/agent.json` |
| Balance Change Note | `pm-gamedev` | `pm-gamedev/balance-change-note/agent.json` |
| Band Agreement | `pm-musician` | `pm-musician/band-agreement/agent.json` |
| Bank Fee Refund | `pm-money` | `pm-money/bank-fee-refund/agent.json` |
| Bankruptcy Decision | `pm-hardship` | `pm-hardship/bankruptcy-decision/agent.json` |
| Behavior Intervention Plan | `pm-teaching` | `pm-teaching/behavior-intervention-plan/agent.json` |
| Beneficiary Audit | `pm-estate` | `pm-estate/beneficiary-audit/agent.json` |
| Benefits-Cliff Check | `pm-hardship` | `pm-hardship/benefits-cliff-check/agent.json` |
| Benefits Decoder | `pm-decoders` | `pm-decoders/benefits-decoder/agent.json` |
| Bennett Time Audit | `pm-dead-mentors` | `pm-dead-mentors/bennett-time-audit/agent.json` |
| Beta Reader Brief | `pm-authors` | `pm-authors/beta-reader-brief/agent.json` |
| Bid / Tender Review | `pm-construction` | `pm-construction/bid-tender-review/agent.json` |
| Big-Purchase Timing | `pm-money` | `pm-money/big-purchase-timing/agent.json` |
| B 站视频脚本 | `pm-zh-content` | `pm-zh-content/bilibili-video-script/agent.json` |
| Bilingual CV, Chinese and English | `pm-cv` | `pm-cv/bilingual-cv-zh-en/agent.json` |
| Billing Dispute Response | `pm-energy-utilities` | `pm-energy-utilities/billing-dispute-response/agent.json` |
| Birdwatching Log | `pm-hobbies` | `pm-hobbies/birdwatching-log/agent.json` |
| Blast Radius Drill | `pm-seatbelt` | `pm-seatbelt/blast-radius-drill/agent.json` |
| Blended-Family Plan | `pm-family` | `pm-family/blended-family-plan/agent.json` |
| Board Deck Narrative | `pm-business` | `pm-business/board-deck-narrative/agent.json` |
| Board Game Designer | `pm-tabletop` | `pm-tabletop/board-game-designer/agent.json` |
| Board Game Night Planner | `pm-hobbies` | `pm-hobbies/board-game-night-planner/agent.json` |
| Board Minutes | `pm-business` | `pm-business/board-minutes/agent.json` |
| Board Pre-Read | `pm-business` | `pm-business/board-pre-read/agent.json` |
| Body Double Session | `pm-neurodivergent` | `pm-neurodivergent/body-double-session/agent.json` |
| Body-Doubling Partner | `pm-focus` | `pm-focus/body-doubling-partner/agent.json` |
| BOM Cost Review | `pm-hardware` | `pm-hardware/bom-cost-review/agent.json` |
| Book Chapter Outline | `pm-authors` | `pm-authors/book-chapter-outline/agent.json` |
| Booking Confirmation And Reminders | `pm-local-services` | `pm-local-services/booking-confirmation-and-reminders/agent.json` |
| Bookkeeping Categorization | `pm-accounting` | `pm-accounting/bookkeeping-categorization/agent.json` |
| Boolean Search Builder | `pm-recruiting` | `pm-recruiting/boolean-search-builder/agent.json` |
| Boundary-Setting Scripts | `other` | `other/boundary-setting-scripts/agent.json` |
| Br Contrato De Aluguel Check | `pm-brazil` | `pm-brazil/br-contrato-de-aluguel-check/agent.json` |
| Br Documentos Setup Checklist | `pm-brazil` | `pm-brazil/br-documentos-setup-checklist/agent.json` |
| Br Ferias Decimo Terceiro Check | `pm-brazil` | `pm-brazil/br-ferias-decimo-terceiro-check/agent.json` |
| Br Fgts Seguro Desemprego Prep | `pm-brazil` | `pm-brazil/br-fgts-seguro-desemprego-prep/agent.json` |
| Br Holerite Decoder | `pm-brazil` | `pm-brazil/br-holerite-decoder/agent.json` |
| Br Inss Requerimento Prep | `pm-brazil` | `pm-brazil/br-inss-requerimento-prep/agent.json` |
| IRPF Prep (Brazil) | `pm-latam` | `pm-latam/br-irpf-prep/agent.json` |
| Br Juizado Especial Prep | `pm-brazil` | `pm-brazil/br-juizado-especial-prep/agent.json` |
| Br Mei Obrigacoes Organizer | `pm-brazil` | `pm-brazil/br-mei-obrigacoes-organizer/agent.json` |
| Br Reclamacao Consumidor | `pm-brazil` | `pm-brazil/br-reclamacao-consumidor/agent.json` |
| Rescisão CLT (Brazil) | `pm-latam` | `pm-latam/br-rescisao-clt/agent.json` |
| Brag Doc | `pm-career` | `pm-career/brag-doc/agent.json` |
| Brainstorming | `pm-method` | `pm-method/brainstorming/agent.json` |
| Brand Guidelines | `pm-design` | `pm-design/brand-guidelines/agent.json` |
| Brand Impersonation Response | `pm-crisis` | `pm-crisis/brand-impersonation-response/agent.json` |
| Brief Builder | `pm-cross` | `pm-cross/brief-builder/agent.json` |
| Brief From Pile | `pm-cowork` | `pm-cowork/brief-from-pile/agent.json` |
| Briefing Note | `pm-gov` | `pm-gov/briefing-note/agent.json` |
| Browser Agent Preflight | `pm-seatbelt` | `pm-seatbelt/browser-agent-preflight/agent.json` |
| Budget Builder | `pm-money` | `pm-money/budget-builder/agent.json` |
| Budget Tracker Design | `pm-cowork` | `pm-cowork/budget-tracker-design/agent.json` |
| Budget Variance Analysis | `pm-finance` | `pm-finance/budget-variance-analysis/agent.json` |
| Bug Diagnosis | `pm-craft` | `pm-craft/bug-diagnosis/agent.json` |
| Bug Report | `pm-qa` | `pm-qa/bug-report/agent.json` |
| Bug Triage Pack | `pm-qa` | `pm-qa/bug-triage-pack/agent.json` |
| Build My Memory File | `pm-focus` | `pm-focus/build-my-memory-file/agent.json` |
| Bunker Discrepancy Letter | `pm-maritime` | `pm-maritime/bunker-discrepancy-letter/agent.json` |
| Burnout Recovery Plan | `pm-career` | `pm-career/burnout-recovery-plan/agent.json` |
| Business Call Brief | `pm-muse` | `pm-muse/business-call-brief/agent.json` |
| Business-Idea Validator | `pm-freelance` | `pm-freelance/business-idea-validator/agent.json` |
| Byo Agent Policy | `pm-agent-product` | `pm-agent-product/byo-agent-policy/agent.json` |
| Ca Access To Information Request | `pm-canada` | `pm-canada/ca-access-to-information-request/agent.json` |
| Ca Benefits And Credits Checklist | `pm-canada` | `pm-canada/ca-benefits-and-credits-checklist/agent.json` |
| Ca Ei Claim Prep | `pm-canada` | `pm-canada/ca-ei-claim-prep/agent.json` |
| Ca Money Dispute Demand Notice | `pm-canada` | `pm-canada/ca-money-dispute-demand-notice/agent.json` |
| Ca Notice Of Assessment Decoder | `pm-canada` | `pm-canada/ca-notice-of-assessment-decoder/agent.json` |
| Ca Registered Accounts Organiser | `pm-canada` | `pm-canada/ca-registered-accounts-organiser/agent.json` |
| Ca Tax Return Records Prep | `pm-canada` | `pm-canada/ca-tax-return-records-prep/agent.json` |
| Ca Tenancy Board Application Prep | `pm-canada` | `pm-canada/ca-tenancy-board-application-prep/agent.json` |
| Ca Termination Pay Review | `pm-canada` | `pm-canada/ca-termination-pay-review/agent.json` |
| Calendar Defrag | `pm-operator` | `pm-operator/calendar-defrag/agent.json` |
| Candidate Scorecard | `pm-recruiting` | `pm-recruiting/candidate-scorecard/agent.json` |
| Cap Table Explainer | `pm-founders` | `pm-founders/cap-table-explainer/agent.json` |
| Capacity Planning | `pm-engineering` | `pm-engineering/capacity-planning/agent.json` |
| Capital Allocation | `pm-business` | `pm-business/capital-allocation/agent.json` |
| Car-Buying Negotiation | `pm-lifeadmin` | `pm-lifeadmin/car-buying-negotiation/agent.json` |
| Car Lease Decoder | `pm-decoders` | `pm-decoders/car-lease-decoder/agent.json` |
| Car TCO | `pm-calculators` | `pm-calculators/car-tco/agent.json` |
| Carbon Accounting Check | `pm-climate` | `pm-climate/carbon-accounting-check/agent.json` |
| Care-Decision Family Meeting | `pm-caregiving` | `pm-caregiving/care-decision-family-meeting/agent.json` |
| Care-Home Contract Decoder | `pm-decoders` | `pm-decoders/care-home-contract-decoder/agent.json` |
| Care-Team Coordinator | `pm-caregiving` | `pm-caregiving/care-team-coordinator/agent.json` |
| Career-Changer CV | `pm-cv` | `pm-cv/career-changer-cv/agent.json` |
| Career Inventory | `pm-cv` | `pm-cv/career-inventory/agent.json` |
| Career Ladder Map | `pm-career` | `pm-career/career-ladder-map/agent.json` |
| Career Pivot Plan | `pm-career` | `pm-career/career-pivot-plan/agent.json` |
| Caregiver-Burnout Check | `pm-caregiving` | `pm-caregiving/caregiver-burnout-check/agent.json` |
| Caregiver Coordination | `pm-lifeadmin` | `pm-lifeadmin/caregiver-coordination/agent.json` |
| Cargo Damage Notice | `pm-maritime` | `pm-maritime/cargo-damage-notice/agent.json` |
| Case Chronology Builder | `pm-social-work` | `pm-social-work/case-chronology-builder/agent.json` |
| Case Closure Summary | `pm-social-work` | `pm-social-work/case-closure-summary/agent.json` |
| Case for Support | `pm-nonprofit` | `pm-nonprofit/case-for-support/agent.json` |
| Case Study Write-up | `pm-consulting` | `pm-consulting/case-study-writeup/agent.json` |
| Cash Flow Forecast | `pm-accounting` | `pm-accounting/cash-flow-forecast/agent.json` |
| Cash Watch | `pm-duet` | `pm-duet/cash-watch/agent.json` |
| Category Page Brief | `pm-ecommerce` | `pm-ecommerce/category-page-brief/agent.json` |
| Cease-and-Desist Letter | `pm-legal` | `pm-legal/cease-and-desist-letter/agent.json` |
| Cell Capacity Planning Note | `pm-telecoms` | `pm-telecoms/cell-capacity-planning-note/agent.json` |
| Change Management Plan | `pm-hr` | `pm-hr/change-management-plan/agent.json` |
| Change Order Writer | `pm-construction` | `pm-construction/change-order-writer/agent.json` |
| Changelog For Humans | `pm-cowork` | `pm-cowork/changelog-for-humans/agent.json` |
| Changelog from Commits (Live) | `pm-cowork-live` | `pm-cowork-live/changelog-from-commits/agent.json` |
| Changelog Generator | `pm-engineering` | `pm-engineering/changelog-generator/agent.json` |
| Changelog Writer | `pm-devrel` | `pm-devrel/changelog-writer/agent.json` |
| Changeover Time Analysis | `pm-manufacturing` | `pm-manufacturing/changeover-time-analysis/agent.json` |
| Channel Hygiene | `pm-cowork` | `pm-cowork/channel-hygiene/agent.json` |
| Chargeback Dispute Response | `pm-ecommerce` | `pm-ecommerce/chargeback-dispute-response/agent.json` |
| Chart | `pm-visuals` | `pm-visuals/chart/agent.json` |
| Chart Choice | `pm-cowork` | `pm-cowork/chart-choice/agent.json` |
| Chart Data Extractor | `pm-vision` | `pm-vision/chart-data-extractor/agent.json` |
| Charter Party Clause Decoder | `pm-maritime` | `pm-maritime/charter-party-clause-decoder/agent.json` |
| Chess Opening Coach | `pm-hobbies` | `pm-hobbies/chess-opening-coach/agent.json` |
| Childcare Comparison | `pm-family` | `pm-family/childcare-comparison/agent.json` |
| 出海 Market Entry | `pm-chuhai` | `pm-chuhai/chuhai-market-entry/agent.json` |
| Churn Analysis | `pm-cs` | `pm-cs/churn-analysis/agent.json` |
| CI/CD Playbook | `pm-engineering` | `pm-engineering/cicd-playbook/agent.json` |
| Citation Hygiene | `pm-cowork` | `pm-cowork/citation-hygiene/agent.json` |
| Civil Service and NHS Application | `pm-cv` | `pm-cv/civil-service-application/agent.json` |
| Claim Denial Decoder | `pm-decoders` | `pm-decoders/claim-denial-decoder/agent.json` |
| Claims Triage | `pm-insurance` | `pm-insurance/claims-triage/agent.json` |
| Class-Action Claim Finder | `pm-money` | `pm-money/class-action-claim-finder/agent.json` |
| Claude Project Setup | `pm-ai-native` | `pm-ai-native/claude-project-setup/agent.json` |
| Claude Superpowers | `pm-engineering` | `pm-engineering/claude-superpowers/agent.json` |
| Clause Explainer | `pm-legal` | `pm-legal/clause-explainer/agent.json` |
| Client Discharge Notes | `pm-veterinary` | `pm-veterinary/client-discharge-notes/agent.json` |
| Client Discovery | `pm-consulting` | `pm-consulting/client-discovery/agent.json` |
| Client Offboarding | `pm-freelance` | `pm-freelance/client-offboarding/agent.json` |
| Client-Onboarding Kit | `pm-freelance` | `pm-freelance/client-onboarding-kit/agent.json` |
| Client Progress Review | `pm-fitness` | `pm-fitness/client-progress-review/agent.json` |
| Client Red Flags | `pm-freelance` | `pm-freelance/client-red-flags/agent.json` |
| Climate Risk Assessment | `pm-climate` | `pm-climate/climate-risk-assessment/agent.json` |
| Clinical Case Summary | `pm-research` | `pm-research/clinical-case-summary/agent.json` |
| Clinical Complaint Response | `pm-doctors` | `pm-doctors/clinical-complaint-response/agent.json` |
| Clinical Supervision Prep | `pm-therapists` | `pm-therapists/clinical-supervision-prep/agent.json` |
| Clinical Trial Protocol | `pm-health` | `pm-health/clinical-trial-protocol/agent.json` |
| Clip Factory | `pm-newgen` | `pm-newgen/clip-factory/agent.json` |
| Clone Brief | `pm-2027` | `pm-2027/clone-brief/agent.json` |
| Closing Disclosure Decoder | `pm-decoders` | `pm-decoders/closing-disclosure-decoder/agent.json` |
| 1688 批发 Listing | `pm-china-ecommerce` | `pm-china-ecommerce/cn-1688-wholesale-listing/agent.json` |
| 5S / 6S Audit (5S / 6S 检查表) | `pm-china-manufacturing` | `pm-china-manufacturing/cn-5s-audit/agent.json` |
| 8D Report (8D 报告) | `pm-china-manufacturing` | `pm-china-manufacturing/cn-8d-report/agent.json` |
| Briefing an AI Assistant for an Errand (让 AI 助理办事的交代清单) | `pm-china-agents` | `pm-china-agents/cn-agent-errand-brief/agent.json` |
| Payment Limits for an AI Assistant (AI 助理的支付限额) | `pm-china-agents` | `pm-china-agents/cn-agent-payment-limits/agent.json` |
| Setting Up a Personal AI Assistant (个人 AI 助理上手) | `pm-china-agents` | `pm-china-agents/cn-ai-assistant-setup/agent.json` |
| Self-Check for Human-Like AI Interaction Services (AI 拟人化互动服务自查) | `pm-china-agents` | `pm-china-agents/cn-anthropomorphic-ai-selfcheck/agent.json` |
| 审计忙季个人计划 (Audit Busy Season Plan) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-audit-busy-season-plan/agent.json` |
| 银行面试演练 (Bank Interview Drill) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-bank-interview-drill/agent.json` |
| 银行笔试备考计划 (Bank Written Test Plan) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-bank-written-test-plan/agent.json` |
| Campus Recruitment (校招) | `pm-china-exams` | `pm-china-exams/cn-campus-recruitment/agent.json` |
| 养老院对比 (Care Home Comparison) | `pm-china-elder-care` | `pm-china-elder-care/cn-care-home-comparison/agent.json` |
| 慢病复诊记录 (Chronic Illness Follow-up Notes) | `pm-china-healthcare` | `pm-china-healthcare/cn-chronic-followup-notes/agent.json` |
| 出海合规问题清单 (Going-Global Compliance Questions) | `pm-china-going-global` | `pm-china-going-global/cn-chuhai-compliance-questions/agent.json` |
| 出海首批招聘计划 (First Overseas Hires Plan) | `pm-china-going-global` | `pm-china-going-global/cn-chuhai-first-hires-plan/agent.json` |
| 出海首发计划 (Overseas Launch Plan) | `pm-china-going-global` | `pm-china-going-global/cn-chuhai-gtm-plan/agent.json` |
| 出海本地化方案 (Localisation Brief) | `pm-china-going-global` | `pm-china-going-global/cn-chuhai-localisation-brief/agent.json` |
| GB/T 7714 References (参考文献著录) | `pm-china-exams` | `pm-china-exams/cn-citation-gbt7714/agent.json` |
| Civil Service Essay (申论) | `pm-china-exams` | `pm-china-exams/cn-civil-exam-essay/agent.json` |
| Civil Service Interview (结构化面试) | `pm-china-exams` | `pm-china-exams/cn-civil-exam-interview/agent.json` |
| Class Meeting Plan (主题班会方案) | `pm-china-teachers` | `pm-china-teachers/cn-class-meeting/agent.json` |
| 社群活动 SOP (Community Activity SOP) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-community-activity-sop/agent.json` |
| 公司注册 | `pm-china-startup` | `pm-china-startup/cn-company-registration/agent.json` |
| 农民专业合作社方案 (Farmers' Cooperative Plan) | `pm-china-rural` | `pm-china-rural/cn-cooperative-plan/agent.json` |
| 注册会计师备考计划 (CPA Study Planner) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-cpa-study-planner/agent.json` |
| 跨境广告投放 Brief (Cross-Border Ad Brief) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-cross-border-ad-brief/agent.json` |
| 跨境物流方案对比 (Cross-Border Logistics Comparison) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-cross-border-logistics-compare/agent.json` |
| 跨境退货政策 (Cross-Border Returns Policy) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-cross-border-returns-policy/agent.json` |
| 海外买家评价回复 (Overseas Review Replies) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-cross-border-review-reply/agent.json` |
| 跨境单件利润核算 (Cross-Border Unit Economics) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-cross-border-unit-economics/agent.json` |
| 电商客服话术 | `pm-china-ecommerce` | `pm-china-ecommerce/cn-customer-service-scripts/agent.json` |
| Customs Documents (报关单证清单) | `pm-china-trade` | `pm-china-trade/cn-customs-docs/agent.json` |
| Data Export Assessment (数据出境) | `pm-china-compliance` | `pm-china-compliance/cn-data-export-assessment/agent.json` |
| 押金退还函 (Deposit Dispute Letter) | `pm-china-property` | `pm-china-property/cn-deposit-dispute-letter/agent.json` |
| 出院后护理计划 (Discharge Care Plan) | `pm-china-healthcare` | `pm-china-healthcare/cn-discharge-care-plan/agent.json` |
| 大促方案（双 11 / 618） | `pm-china-ecommerce` | `pm-china-ecommerce/cn-double11-promotion-plan/agent.json` |
| 国内电商商品 Listing | `pm-china-ecommerce` | `pm-china-ecommerce/cn-ecommerce-listing/agent.json` |
| 居家养老照护计划 (Elder Care Plan) | `pm-china-elder-care` | `pm-china-elder-care/cn-elder-care-plan/agent.json` |
| 居家适老化安全检查 (Elder Home Safety Check) | `pm-china-elder-care` | `pm-china-elder-care/cn-elder-home-safety-check/agent.json` |
| 设备点检与保养记录 (Equipment Maintenance Log) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-equipment-maintenance-log/agent.json` |
| 创始人股权分配 | `pm-china-startup` | `pm-china-startup/cn-equity-split/agent.json` |
| 考后谈话 (After-exam Talk) | `pm-china-family-learning` | `pm-china-family-learning/cn-exam-results-talk/agent.json` |
| China Arrival Setup for Foreign Nationals | `pm-china-foreigners` | `pm-china-foreigners/cn-expat-arrival-setup/agent.json` |
| Leaving China Checklist for Foreign Nationals | `pm-china-foreigners` | `pm-china-foreigners/cn-expat-departure-checklist/agent.json` |
| Seeing a Doctor in China as a Foreign National | `pm-china-foreigners` | `pm-china-foreigners/cn-expat-hospital-visit/agent.json` |
| Payments and Apps in China for Foreign Nationals | `pm-china-foreigners` | `pm-china-foreigners/cn-expat-payment-apps-setup/agent.json` |
| Renting in China as a Foreign National | `pm-china-foreigners` | `pm-china-foreigners/cn-expat-rental-guide/agent.json` |
| Extracurricular Planner (兴趣班与课外安排) | `pm-china-parents` | `pm-china-parents/cn-extracurricular-plan/agent.json` |
| 车间交接班记录 (Factory Shift Handover) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-factory-shift-handover/agent.json` |
| 家庭照护会议 (Family Care Meeting) | `pm-china-elder-care` | `pm-china-elder-care/cn-family-care-meeting/agent.json` |
| 家庭照护分工排班 (Family Care Rota) | `pm-china-elder-care` | `pm-china-elder-care/cn-family-care-rota/agent.json` |
| 家庭农场记账 (Family Farm Ledger) | `pm-china-rural` | `pm-china-rural/cn-family-farm-ledger/agent.json` |
| 家庭用药清单 (Family Medication List) | `pm-china-healthcare` | `pm-china-healthcare/cn-family-medication-list/agent.json` |
| 农产品电商文案 (Farm Produce Listing) | `pm-china-rural` | `pm-china-rural/cn-farm-produce-listing/agent.json` |
| 调研报告 (Field Research Report) | `pm-china-public-sector` | `pm-china-public-sector/cn-field-research-report/agent.json` |
| 金融求职简历 (Finance CV) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-finance-cv/agent.json` |
| 金融从业资格备考 (Finance Qualification Planner) | `pm-china-finance-careers` | `pm-china-finance-careers/cn-finance-qualification-planner/agent.json` |
| 融资商业计划书（BP） | `pm-china-startup` | `pm-china-startup/cn-financing-bp/agent.json` |
| 首件检验记录 (First Article Inspection) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-first-article-inspection/agent.json` |
| 个人开票与结算 (Freelance Invoicing) | `pm-china-freelance` | `pm-china-freelance/cn-freelance-invoice-request/agent.json` |
| 自由职业报价单 (Freelance Quote) | `pm-china-freelance` | `pm-china-freelance/cn-freelance-quote/agent.json` |
| 自由职业服务合同 (Freelance Service Contract) | `pm-china-freelance` | `pm-china-freelance/cn-freelance-service-contract/agent.json` |
| 复盘 (Fupan) | `pm-china-work` | `pm-china-work/cn-fupan/agent.json` |
| Gaokao Application Planner (高考志愿) | `pm-china-life` | `pm-china-life/cn-gaokao-planner/agent.json` |
| Generative AI Filing (生成式人工智能备案) | `pm-china-compliance` | `pm-china-compliance/cn-genai-filing/agent.json` |
| 灵活就业收入复盘 (Gig Earnings Review) | `pm-china-freelance` | `pm-china-freelance/cn-gig-earnings-review/agent.json` |
| 毕业后空窗期规划 (Graduate Gap Year Plan) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-graduate-gap-year-plan/agent.json` |
| Offer 对比 (Graduate Offer Comparison) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-graduate-offer-comparison/agent.json` |
| 团购套餐设计 (Group-buying Offer) | `pm-china-small-shop` | `pm-china-small-shop/cn-group-buying-offer/agent.json` |
| 无领导小组讨论演练 (Group Interview Drill) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-group-interview-drill/agent.json` |
| Helping Parents With Admin (帮爸妈办事) | `pm-china-life` | `pm-china-life/cn-help-parents-admin/agent.json` |
| 高新技术企业认定申报 | `pm-china-startup` | `pm-china-startup/cn-high-tech-enterprise-application/agent.json` |
| 寒暑假学习计划 (Holiday Study Plan) | `pm-china-family-learning` | `pm-china-family-learning/cn-holiday-study-plan/agent.json` |
| 买房流程清单 (Home Buying Checklist) | `pm-china-property` | `pm-china-property/cn-home-buying-checklist/agent.json` |
| Home-School Messages (家校沟通) | `pm-china-parents` | `pm-china-parents/cn-home-school-comms/agent.json` |
| Homework Guide for Parents (家长辅导作业) | `pm-china-parents` | `pm-china-parents/cn-homework-helper-parent/agent.json` |
| 陪诊交接单 (Hospital Escort Brief) | `pm-china-elder-care` | `pm-china-elder-care/cn-hospital-escort-brief/agent.json` |
| 门诊就诊准备 (Hospital Visit Prep) | `pm-china-healthcare` | `pm-china-healthcare/cn-hospital-visit-prep/agent.json` |
| Housing Fund Withdrawal (公积金提取) | `pm-china-life` | `pm-china-life/cn-housing-fund-withdrawal/agent.json` |
| Hukou Points (积分落户) | `pm-china-life` | `pm-china-life/cn-hukou-points/agent.json` |
| China Annual Tax Reconciliation (个税年度汇算) | `pm-china-life` | `pm-china-life/cn-iit-reconciliation/agent.json` |
| Inquiry Reply (外贸询盘回复) | `pm-china-trade` | `pm-china-trade/cn-inquiry-reply/agent.json` |
| 实习转正计划 (Internship to Offer Plan) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-internship-to-offer-plan/agent.json` |
| Chinese Internet Jargon Translator (互联网黑话翻译器) | `pm-china-work` | `pm-china-work/cn-jargon-translator/agent.json` |
| Kaoyan Planner (考研规划) | `pm-china-exams` | `pm-china-exams/cn-kaoyan-planner/agent.json` |
| China Labour Contract Decoder (劳动合同) | `pm-china-life` | `pm-china-life/cn-labour-contract-decoder/agent.json` |
| 领导讲话稿 (Speech Draft for a Leader) | `pm-china-public-sector` | `pm-china-public-sector/cn-leader-speech-draft/agent.json` |
| Chinese Lesson Plan (教案 / 教学设计) | `pm-china-teachers` | `pm-china-teachers/cn-lesson-plan/agent.json` |
| Letter of Credit Check (信用证审证与审单) | `pm-china-trade` | `pm-china-trade/cn-letter-of-credit-check/agent.json` |
| Level Mapper (职级对标) | `pm-china-work` | `pm-china-work/cn-level-mapper/agent.json` |
| 直播话术合规自查 (Livestream Claims Check) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-claims-check/agent.json` |
| 主播培训计划 (Livestream Host Training) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-host-training/agent.json` |
| 直播选品与排品 (Livestream Product Line-up) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-product-lineup/agent.json` |
| 直播复盘 (Livestream Review) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-review/agent.json` |
| 直播执行表 (Livestream Run Sheet) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-run-sheet/agent.json` |
| 直播间流量计划 (Livestream Traffic Plan) | `pm-china-livestream` | `pm-china-livestream/cn-livestream-traffic-plan/agent.json` |
| Medical Insurance Claims (医保报销) | `pm-china-life` | `pm-china-life/cn-medical-insurance-claim/agent.json` |
| 体检报告和化验单解读 (Medical Report Reader) | `pm-china-healthcare` | `pm-china-healthcare/cn-medical-report-reader/agent.json` |
| 小程序上线准备 (Mini-Programme Launch Notes) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-miniprogram-launch-notes/agent.json` |
| MLPS 2.0 Checklist (等保 2.0) | `pm-china-compliance` | `pm-china-compliance/cn-mlps-checklist/agent.json` |
| 朋友圈文案 (WeChat Moments Copy) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-moments-copy/agent.json` |
| 房贷咨询清单 (Mortgage Question List) | `pm-china-property` | `pm-china-property/cn-mortgage-question-list/agent.json` |
| Next Year's OKR and Development Plan (明年个人 OKR 与个人发展计划) | `pm-china-yearend` | `pm-china-yearend/cn-next-year-plan/agent.json` |
| 公众号内容日历 (Official Account Content Calendar) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-official-account-content-calendar/agent.json` |
| Official Document (公文) | `pm-china-work` | `pm-china-work/cn-official-document/agent.json` |
| 机关会议纪要 (Official Meeting Minutes) | `pm-china-public-sector` | `pm-china-public-sector/cn-official-meeting-minutes/agent.json` |
| Open Class and Lesson Talk (公开课准备与说课稿) | `pm-china-teachers` | `pm-china-teachers/cn-open-class/agent.json` |
| 海外主体设立问题清单 (Overseas Entity Questions) | `pm-china-going-global` | `pm-china-going-global/cn-overseas-entity-question-list/agent.json` |
| 海外展会计划 (Overseas Trade Show Plan) | `pm-china-going-global` | `pm-china-going-global/cn-overseas-trade-show-plan/agent.json` |
| 家长群沟通 (Parent Group Messages) | `pm-china-family-learning` | `pm-china-family-learning/cn-parent-group-etiquette/agent.json` |
| Parent Meeting Pack (家长会发言稿与材料) | `pm-china-teachers` | `pm-china-teachers/cn-parent-meeting/agent.json` |
| Helping Parents Use an AI Assistant Safely (帮爸妈用好 AI 助理) | `pm-china-agents` | `pm-china-agents/cn-parents-ai-assistant-guide/agent.json` |
| 催款话术 (Payment Chase Script) | `pm-china-freelance` | `pm-china-freelance/cn-payment-chase-script/agent.json` |
| PIPL Impact Assessment (个人信息保护影响评估) | `pm-china-compliance` | `pm-china-compliance/cn-pipl-pia/agent.json` |
| PRD Review (需求评审) | `pm-china-work` | `pm-china-work/cn-prd-review/agent.json` |
| 私域社群运营方案 (Private-Domain Community Plan) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-private-domain-community-plan/agent.json` |
| 跨境产品合规问题清单 (Product Compliance Questions) | `pm-china-cross-border-sellers` | `pm-china-cross-border-sellers/cn-product-compliance-question-list/agent.json` |
| 生产日报 (Production Daily Report) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-production-daily-report/agent.json` |
| Promotion Defence (晋升答辩) | `pm-china-work` | `pm-china-work/cn-promotion-defence/agent.json` |
| 收房验房清单 (Property Handover Inspection) | `pm-china-property` | `pm-china-property/cn-property-handover-inspection/agent.json` |
| Quality Traceability Plan (质量追溯方案) | `pm-china-manufacturing` | `pm-china-manufacturing/cn-quality-traceability/agent.json` |
| 秋招春招时间表 (Recruitment Season Calendar) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-recruitment-season-calendar/agent.json` |
| 整改报告 (Rectification Report) | `pm-china-public-sector` | `pm-china-public-sector/cn-rectification-report/agent.json` |
| 语体转换 (Register Switch) | `pm-china-work` | `pm-china-work/cn-register-switch/agent.json` |
| 装修报价对比 (Renovation Quote Comparison) | `pm-china-property` | `pm-china-property/cn-renovation-quote-compare/agent.json` |
| 租房合同解读 (Rental Contract Decoder) | `pm-china-property` | `pm-china-property/cn-rental-contract-decoder/agent.json` |
| 海归求职 | `pm-china-study-abroad` | `pm-china-study-abroad/cn-returnee-job-search/agent.json` |
| 乡村民宿经营计划 (Rural Homestay Plan) | `pm-china-rural` | `pm-china-rural/cn-rural-homestay-plan/agent.json` |
| School Entry Planner (幼升小 / 小升初) | `pm-china-parents` | `pm-china-parents/cn-school-entry/agent.json` |
| 手机使用约定 (Screen-time Agreement) | `pm-china-family-learning` | `pm-china-family-learning/cn-screen-time-agreement/agent.json` |
| 第二诊疗意见准备 (Second Opinion Brief) | `pm-china-healthcare` | `pm-china-healthcare/cn-second-opinion-brief/agent.json` |
| China Severance Calculator (经济补偿金) | `pm-china-life` | `pm-china-life/cn-severance-calculator/agent.json` |
| 门店每日流水 (Shop Daily Takings) | `pm-china-small-shop` | `pm-china-small-shop/cn-shop-daily-takings/agent.json` |
| 老顾客消息 (Messages to Regular Customers) | `pm-china-small-shop` | `pm-china-small-shop/cn-shop-member-messages/agent.json` |
| 开店筹备计划 (Shop Opening Plan) | `pm-china-small-shop` | `pm-china-small-shop/cn-shop-opening-plan/agent.json` |
| 门店评价回复 (Shop Review Reply) | `pm-china-small-shop` | `pm-china-small-shop/cn-shop-review-reply/agent.json` |
| 门店排班表 (Shop Staff Rota) | `pm-china-small-shop` | `pm-china-small-shop/cn-shop-staff-rota/agent.json` |
| 述职 PPT Builder (述职 PPT 大纲与讲稿) | `pm-china-yearend` | `pm-china-yearend/cn-shuzhi-deck/agent.json` |
| 副业计划 (Side Income Plan) | `pm-china-freelance` | `pm-china-freelance/cn-side-income-plan/agent.json` |
| Small Business Tax (个体户与小微企业税务) | `pm-china-life` | `pm-china-life/cn-small-business-tax/agent.json` |
| China Social Insurance Explainer (五险一金) | `pm-china-life` | `pm-china-life/cn-social-insurance-explainer/agent.json` |
| State-Owned Enterprise Interview (国企面试) | `pm-china-exams` | `pm-china-exams/cn-soe-interview/agent.json` |
| Work Instruction (作业指导书 / SOP) | `pm-china-manufacturing` | `pm-china-manufacturing/cn-sop-writer/agent.json` |
| 留学申请文书 | `pm-china-study-abroad` | `pm-china-study-abroad/cn-study-abroad-essay/agent.json` |
| 学习习惯养成计划 (Study Habit Plan) | `pm-china-family-learning` | `pm-china-family-learning/cn-study-habit-plan/agent.json` |
| 留学签证准备 | `pm-china-study-abroad` | `pm-china-study-abroad/cn-study-visa-prep/agent.json` |
| 补贴与政策申报 | `pm-china-startup` | `pm-china-startup/cn-subsidy-filing/agent.json` |
| 供应商催交货 (Supplier Delivery Chaser) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-supplier-delivery-chaser/agent.json` |
| Tech Interview Drill (大厂技术面试) | `pm-china-exams` | `pm-china-exams/cn-tech-interview-drill/agent.json` |
| End-of-Term Comments (期末评语) | `pm-china-teachers` | `pm-china-teachers/cn-term-comments/agent.json` |
| Thesis Proposal (开题报告) | `pm-china-exams` | `pm-china-exams/cn-thesis-proposal/agent.json` |
| Export Quotation (外贸报价单与成本核算) | `pm-china-trade` | `pm-china-trade/cn-trade-quotation/agent.json` |
| 三方协议问题清单 (Tripartite Agreement Questions) | `pm-china-graduate-jobs` | `pm-china-graduate-jobs/cn-tripartite-agreement-questions/agent.json` |
| 单位工作总结 (Work Summary for a Public Body) | `pm-china-public-sector` | `pm-china-public-sector/cn-unit-work-summary/agent.json` |
| 短视频账号定位 (Video Account Positioning) | `pm-china-short-video` | `pm-china-short-video/cn-video-account-positioning/agent.json` |
| 视频评论区回复 (Video Comment Replies) | `pm-china-short-video` | `pm-china-short-video/cn-video-comment-reply/agent.json` |
| 短视频数据复盘 (Video Data Review) | `pm-china-short-video` | `pm-china-short-video/cn-video-data-review/agent.json` |
| 短视频开头钩子库 (Video Hook Bank) | `pm-china-short-video` | `pm-china-short-video/cn-video-hook-bank/agent.json` |
| 系列视频规划 (Video Series Plan) | `pm-china-short-video` | `pm-china-short-video/cn-video-series-plan/agent.json` |
| 分镜与拍摄清单 (Video Shot List) | `pm-china-short-video` | `pm-china-short-video/cn-video-shot-list/agent.json` |
| 村务通知与广播稿 (Village Notice) | `pm-china-rural` | `pm-china-rural/cn-village-notice/agent.json` |
| 村级项目申报书 (Village Project Application) | `pm-china-rural` | `pm-china-rural/cn-village-project-application/agent.json` |
| 企业微信客户欢迎流程 (WeCom Welcome Flow) | `pm-china-wechat-ops` | `pm-china-wechat-ops/cn-wecom-customer-welcome-flow/agent.json` |
| Chinese Weekly Report (周报) | `pm-china-work` | `pm-china-work/cn-weekly-report/agent.json` |
| 工作简报与信息报送 (Work Bulletin) | `pm-china-public-sector` | `pm-china-public-sector/cn-work-bulletin/agent.json` |
| China Work Permit Document List | `pm-china-foreigners` | `pm-china-foreigners/cn-work-permit-document-list/agent.json` |
| 班前安全会 (Workshop Safety Briefing) | `pm-china-factory-floor` | `pm-china-factory-floor/cn-workshop-safety-briefing/agent.json` |
| 小红书账号定位 (Xiaohongshu Account Positioning) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-account-positioning/agent.json` |
| 小红书达人合作 Brief (Xiaohongshu Collaboration Brief) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-brand-collab-brief/agent.json` |
| 小红书评论私信话术 (Xiaohongshu Comment and DM Scripts) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-comment-dm-scripts/agent.json` |
| 小红书封面标题测试 (Xiaohongshu Cover and Title Test) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-cover-title-test/agent.json` |
| 小红书关键词布局 (Xiaohongshu Keyword Plan) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-keyword-plan/agent.json` |
| 小红书笔记数据复盘 (Xiaohongshu Note Data Review) | `pm-china-xiaohongshu` | `pm-china-xiaohongshu/cn-xhs-note-data-review/agent.json` |
| Year-End Bonus Clarifier (年终奖、13薪与个税) | `pm-china-yearend` | `pm-china-yearend/cn-year-end-bonus/agent.json` |
| Chinese Year-End Review (述职报告 / 年终总结) | `pm-china-yearend` | `pm-china-yearend/cn-year-end-review/agent.json` |
| 中考规划 (Zhongkao Planner) | `pm-china-family-learning` | `pm-china-family-learning/cn-zhongkao-planner/agent.json` |
| 专精特新申报 | `pm-china-startup` | `pm-china-startup/cn-zhuanjingtexin-application/agent.json` |
| Co-Marketing | `pm-growth` | `pm-growth/co-marketing/agent.json` |
| Co-Parenting Messages | `pm-family` | `pm-family/co-parenting-messages/agent.json` |
| Coaching Season Plan | `pm-sports-coaching` | `pm-sports-coaching/coaching-season-plan/agent.json` |
| Coaching Session Plan | `pm-sports-coaching` | `pm-sports-coaching/coaching-session-plan/agent.json` |
| Cocktail From What I Have | `pm-hobbies` | `pm-hobbies/cocktail-from-what-i-have/agent.json` |
| Code Explainer | `pm-engineering` | `pm-engineering/code-explainer/agent.json` |
| Code Review Checklist | `pm-engineering` | `pm-engineering/code-review-checklist/agent.json` |
| Code Review Guide | `pm-craft` | `pm-craft/code-review-guide/agent.json` |
| Code Simplification | `pm-method` | `pm-method/code-simplification/agent.json` |
| Cohort Analysis | `pm-data` | `pm-data/cohort-analysis/agent.json` |
| Cohort Curve Model | `pm-calculators` | `pm-calculators/cohort-curve-model/agent.json` |
| Cold Email | `pm-copy` | `pm-copy/cold-email/agent.json` |
| Cold Outreach That Isn't Spam | `pm-freelance` | `pm-freelance/cold-outreach-that-isnt-spam/agent.json` |
| Collaboration Contract | `pm-cowork` | `pm-cowork/collaboration-contract/agent.json` |
| Collection Weeding Rationale | `pm-libraries-museums` | `pm-libraries-museums/collection-weeding-rationale/agent.json` |
| Collections Email | `pm-accounting` | `pm-accounting/collections-email/agent.json` |
| College App Parent Guide | `pm-parents` | `pm-parents/college-app-parent-guide/agent.json` |
| College Cost | `pm-calculators` | `pm-calculators/college-cost/agent.json` |
| Coming Out Rehearsal | `pm-identity` | `pm-identity/coming-out-rehearsal/agent.json` |
| Committee Handover Pack | `pm-committee` | `pm-committee/committee-handover-pack/agent.json` |
| Community Appeal And Thanks | `pm-faith-community` | `pm-faith-community/community-appeal-and-thanks/agent.json` |
| Community Event Risk Checklist | `pm-faith-community` | `pm-faith-community/community-event-risk-checklist/agent.json` |
| Community Management Playbook | `pm-social` | `pm-social/community-management-playbook/agent.json` |
| Community Moderation Policy | `pm-social` | `pm-social/community-moderation-policy/agent.json` |
| Company Brief | `pm-jobsearch` | `pm-jobsearch/company-brief/agent.json` |
| Company Compare, Same Definitions | `pm-investing-literacy` | `pm-investing-literacy/company-compare-same-definitions/agent.json` |
| Company Event Ops | `pm-cowork` | `pm-cowork/company-event-ops/agent.json` |
| Company-Tailored CV | `pm-cv` | `pm-cv/company-tailored-cv/agent.json` |
| Comparative Market Analysis | `pm-realestate` | `pm-realestate/comparative-market-analysis/agent.json` |
| Competitive Analysis | `pm-essentials` | `pm-essentials/competitive-analysis/agent.json` |
| Competitive Intelligence Monitor | `pm-strategy` | `pm-strategy/competitive-intelligence-monitor/agent.json` |
| Competitive Scan Lite | `pm-cowork` | `pm-cowork/competitive-scan-lite/agent.json` |
| Competitor Signal Tracker | `pm-strategy` | `pm-strategy/competitor-signal-tracker/agent.json` |
| Competitor Teardown | `pm-gtm` | `pm-gtm/competitor-teardown/agent.json` |
| Complaint Letter | `pm-lifeadmin` | `pm-lifeadmin/complaint-letter/agent.json` |
| Compliance Checklist | `pm-legal` | `pm-legal/compliance-checklist/agent.json` |
| Compound-Growth Explainer | `pm-wealth` | `pm-wealth/compound-growth-explainer/agent.json` |
| Compounding Record | `pm-pharmacy` | `pm-pharmacy/compounding-record/agent.json` |
| Compute Request Justification | `pm-ml-engineering` | `pm-ml-engineering/compute-request-justification/agent.json` |
| Computer-Use Runbook | `pm-agentnative` | `pm-agentnative/computer-use-runbook/agent.json` |
| Condolence Message Helper | `pm-family` | `pm-family/condolence-message-helper/agent.json` |
| Conference Talk Proposal | `pm-devrel` | `pm-devrel/conference-talk-proposal/agent.json` |
| Conflict De-escalation | `other` | `other/conflict-deescalation/agent.json` |
| Consent Form Plain Language Check | `pm-biotech-lab` | `pm-biotech-lab/consent-form-plain-language-check/agent.json` |
| Construction RFI Response | `pm-architecture` | `pm-architecture/construction-rfi-response/agent.json` |
| Consulting and Banking CV | `pm-cv` | `pm-cv/consulting-banking-cv/agent.json` |
| Consulting Proposal | `pm-consulting` | `pm-consulting/consulting-proposal/agent.json` |
| Content Calendar | `pm-gtm` | `pm-gtm/content-calendar/agent.json` |
| Content Pillar Audit | `pm-creator` | `pm-creator/content-pillar-audit/agent.json` |
| Content Repurposer | `pm-creator` | `pm-creator/content-repurposer/agent.json` |
| Content Style Guide | `pm-uxwriting` | `pm-uxwriting/content-style-guide/agent.json` |
| Context Bankruptcy | `pm-2027` | `pm-2027/context-bankruptcy/agent.json` |
| Context Budget | `pm-tokens` | `pm-tokens/context-budget/agent.json` |
| Context Crusher | `pm-tokens` | `pm-tokens/context-crusher/agent.json` |
| Context Engineering Review | `pm-agentops` | `pm-agentops/context-engineering-review/agent.json` |
| Context Mode | `pm-engineering` | `pm-engineering/context-mode/agent.json` |
| Context Switch Budget | `pm-cowork` | `pm-cowork/context-switch-budget/agent.json` |
| Context-Switch Recovery | `pm-focus` | `pm-focus/context-switch-recovery/agent.json` |
| Contract Red Flags | `pm-legal` | `pm-legal/contract-red-flags/agent.json` |
| Contract Renewal Brief | `pm-procurement` | `pm-procurement/contract-renewal-brief/agent.json` |
| Contract Renewal Tracker | `pm-procurement` | `pm-procurement/contract-renewal-tracker/agent.json` |
| Contract Review | `pm-legal` | `pm-legal/contract-review/agent.json` |
| Contractor Dispute | `pm-lifeadmin` | `pm-lifeadmin/contractor-dispute/agent.json` |
| Contributor Guide | `pm-devrel` | `pm-devrel/contributor-guide/agent.json` |
| Control Centre Shift Handover | `pm-aviation` | `pm-aviation/control-centre-shift-handover/agent.json` |
| Controlled Substance Reconciliation & Audit | `pm-pharmacy` | `pm-pharmacy/controlled-substance-audit/agent.json` |
| Conversion Rate Optimization | `pm-growth` | `pm-growth/conversion-rate-optimization/agent.json` |
| Core Loop And Progression Spec | `pm-gamedev` | `pm-gamedev/core-loop-and-progression-spec/agent.json` |
| Corrective Action Report | `pm-manufacturing` | `pm-manufacturing/corrective-action-report/agent.json` |
| Couch-to-Goal Runner | `pm-wellbeing` | `pm-wellbeing/couch-to-goal-runner/agent.json` |
| Contract Intake Triage | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-contract-intake-triage/agent.json` |
| Legal Team Workload Report | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-legal-workload-report/agent.json` |
| Contract Obligations Register | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-obligations-register/agent.json` |
| Outside Counsel Instruction Letter | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-outside-instruction-letter/agent.json` |
| Outside Counsel Invoice Review | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-outside-invoice-review/agent.json` |
| Contract Playbook Check | `pm-inhouse-counsel` | `pm-inhouse-counsel/counsel-playbook-check/agent.json` |
| Counteroffer Decoder | `pm-resignation` | `pm-resignation/counteroffer-decoder/agent.json` |
| Country CV Format | `pm-cv` | `pm-cv/country-cv-format/agent.json` |
| Court Report Structure | `pm-social-work` | `pm-social-work/court-report-structure/agent.json` |
| Cover Letter | `pm-personal` | `pm-personal/cover-letter/agent.json` |
| Coverage Gap Analysis | `pm-insurance` | `pm-insurance/coverage-gap-analysis/agent.json` |
| Creator Brand Kit | `pm-creator` | `pm-creator/creator-brand-kit/agent.json` |
| Creator Deal Decoder | `pm-newgen` | `pm-newgen/creator-deal-decoder/agent.json` |
| Creator Media Kit | `pm-creator` | `pm-creator/creator-media-kit/agent.json` |
| Creator Weekly Review | `pm-creator` | `pm-creator/creator-weekly-review/agent.json` |
| Credential Recognition | `pm-newcomer` | `pm-newcomer/credential-recognition/agent.json` |
| Credit From Scratch | `pm-newcomer` | `pm-newcomer/credit-from-scratch/agent.json` |
| Credit Memo | `pm-banking` | `pm-banking/credit-memo/agent.json` |
| Crew Briefing Sheet | `pm-aviation` | `pm-aviation/crew-briefing-sheet/agent.json` |
| Crew Change Plan | `pm-maritime` | `pm-maritime/crew-change-plan/agent.json` |
| CRM Hygiene Sweep | `pm-duet` | `pm-duet/crm-hygiene-sweep/agent.json` |
| Crop Insurance Claim | `pm-insurance` | `pm-insurance/crop-insurance-claim/agent.json` |
| Crop Season Plan | `pm-agriculture` | `pm-agriculture/crop-season-plan/agent.json` |
| Cross-Border Listing | `pm-chuhai` | `pm-chuhai/cross-border-listing/agent.json` |
| Cross-Examine Me | `pm-thinking` | `pm-thinking/cross-examine-me/agent.json` |
| Cross-border Platform Playbook (跨境平台选择与入驻) | `pm-chuhai` | `pm-chuhai/crossborder-platform-playbook/agent.json` |
| Crypto Prices | `pm-live` | `pm-live/crypto-prices/agent.json` |
| Customer Escalation Brief | `pm-cs` | `pm-cs/cs-escalation-brief/agent.json` |
| Customer Health Scorecard | `pm-cs` | `pm-cs/cs-health-scorecard/agent.json` |
| CSAT / NPS Analysis | `pm-support` | `pm-support/csat-nps-analysis/agent.json` |
| Currency Rates | `pm-live` | `pm-live/currency-rates/agent.json` |
| Current Practice Check | `pm-fieldwork` | `pm-fieldwork/current-practice-check/agent.json` |
| Customer Advisory Board | `pm-pmm` | `pm-pmm/customer-advisory-board/agent.json` |
| Customer Incident Update | `pm-crisis` | `pm-crisis/customer-incident-update/agent.json` |
| Customer Journey Map | `pm-discovery` | `pm-discovery/customer-journey-map/agent.json` |
| Customer Kickoff Plan | `pm-cs` | `pm-cs/customer-kickoff-plan/agent.json` |
| Customer Outage Notice | `pm-crisis` | `pm-crisis/customer-outage-notice/agent.json` |
| Customer Success Plan | `pm-cs` | `pm-cs/customer-success-plan/agent.json` |
| CV Word Export | `pm-cv` | `pm-cv/cv-docx-export/agent.json` |
| CV Honesty Check | `pm-cv` | `pm-cv/cv-honesty-check/agent.json` |
| Daily Cash Book | `pm-sidehustle` | `pm-sidehustle/daily-cash-book/agent.json` |
| Dashboard Brief | `pm-data` | `pm-data/dashboard-brief/agent.json` |
| Data Analysis Standard | `pm-analytics` | `pm-analytics/data-analysis-standard/agent.json` |
| Data Breach Response | `pm-scam-defense` | `pm-scam-defense/data-breach-response/agent.json` |
| Data-Broker Removal | `pm-digital-safety` | `pm-digital-safety/data-broker-removal/agent.json` |
| Data Cleaning Pass | `pm-cowork` | `pm-cowork/data-cleaning-pass/agent.json` |
| Data Contract | `pm-dataeng` | `pm-dataeng/data-contract/agent.json` |
| Data Labelling Guideline | `pm-ml-engineering` | `pm-ml-engineering/data-labelling-guideline/agent.json` |
| Data Pipeline Spec | `pm-data` | `pm-data/data-pipeline-spec/agent.json` |
| Data Quality Audit | `pm-data` | `pm-data/data-quality-audit/agent.json` |
| Data Quality Checks | `pm-dataeng` | `pm-dataeng/data-quality-checks/agent.json` |
| Data Retention Policy | `pm-compliance` | `pm-compliance/data-retention-policy/agent.json` |
| Data Slide Design | `pm-cowork` | `pm-cowork/data-slide-design/agent.json` |
| Database Migration Plan | `pm-engineering` | `pm-engineering/database-migration-plan/agent.json` |
| Database Schema Design | `pm-engineering` | `pm-engineering/database-schema-design/agent.json` |
| Dataset Datasheet | `pm-ai` | `pm-ai/dataset-datasheet/agent.json` |
| Dating Profile Doctor | `pm-newgen` | `pm-newgen/dating-profile-doctor/agent.json` |
| Daycare vs Stay-Home | `pm-calculators` | `pm-calculators/daycare-vs-stay-home/agent.json` |
| dbt Model Spec | `pm-dataeng` | `pm-dataeng/dbt-model-spec/agent.json` |
| Arbeitszeugnis Decoder (Germany) | `pm-dach` | `pm-dach/de-arbeitszeugnis-decoder/agent.json` |
| Kündigungsfrist Check (Germany) | `pm-dach` | `pm-dach/de-kuendigungsfrist-check/agent.json` |
| Steuererklärung Prep (Germany) | `pm-dach` | `pm-dach/de-steuererklaerung-prep/agent.json` |
| Debt Collector Response | `pm-money` | `pm-money/debt-collector-response/agent.json` |
| Debt-Collector Scripts | `pm-hardship` | `pm-hardship/debt-collector-scripts/agent.json` |
| Debt Payoff | `pm-calculators` | `pm-calculators/debt-payoff/agent.json` |
| Debt Payoff Plan | `pm-money` | `pm-money/debt-payoff-plan/agent.json` |
| Debugging Log Analyser | `pm-engineering` | `pm-engineering/debugging-log-analyser/agent.json` |
| Decision Autopsy | `pm-warroom` | `pm-warroom/decision-autopsy/agent.json` |
| Decision Forensics | `pm-method` | `pm-method/decision-forensics/agent.json` |
| Decision Helper | `pm-personal` | `pm-personal/decision-helper/agent.json` |
| Decision Journal | `pm-essentials` | `pm-essentials/decision-journal/agent.json` |
| Decision Letter To Family | `pm-social-work` | `pm-social-work/decision-letter-to-family/agent.json` |
| Decision Log Setup | `pm-cowork` | `pm-cowork/decision-log-setup/agent.json` |
| Decision Meeting Format | `pm-cowork` | `pm-cowork/decision-meeting-format/agent.json` |
| Decision Memo | `pm-business` | `pm-business/decision-memo/agent.json` |
| Decision Panel | `pm-thinking` | `pm-thinking/decision-panel/agent.json` |
| Decision Tree Solver | `pm-calculators` | `pm-calculators/decision-tree-solver/agent.json` |
| Decision When Tired | `pm-focus` | `pm-focus/decision-when-tired/agent.json` |
| Deck Autopsy | `pm-vision` | `pm-vision/deck-autopsy/agent.json` |
| Deck from Doc (Live) | `pm-cowork-live` | `pm-cowork-live/deck-from-doc/agent.json` |
| Deck Narrative Arc | `pm-cowork` | `pm-cowork/deck-narrative-arc/agent.json` |
| Deck Outline First | `pm-cowork` | `pm-cowork/deck-outline-first/agent.json` |
| Deck Review Rubric | `pm-cowork` | `pm-cowork/deck-review-rubric/agent.json` |
| Declutter By Room | `pm-lifeadmin` | `pm-lifeadmin/declutter-by-room/agent.json` |
| Deep Link Map | `pm-mobile-dev` | `pm-mobile-dev/deep-link-map/agent.json` |
| Deep Work Blocking | `pm-cowork` | `pm-cowork/deep-work-blocking/agent.json` |
| Deepfake Drill | `pm-2027` | `pm-2027/deepfake-drill/agent.json` |
| Defamation Response | `pm-legal` | `pm-legal/defamation-response/agent.json` |
| Delay Claim Letter | `pm-construction` | `pm-construction/delay-claim-letter/agent.json` |
| Delegate to AI | `pm-ai-native` | `pm-ai-native/delegate-to-ai/agent.json` |
| Delegation Brief | `pm-cowork` | `pm-cowork/delegation-brief/agent.json` |
| Deliberate-Practice Plan | `pm-learning` | `pm-learning/deliberate-practice-plan/agent.json` |
| Delta Briefing | `pm-autopilot` | `pm-autopilot/delta-briefing/agent.json` |
| Demand Forecast Review | `pm-supplychain` | `pm-supplychain/demand-forecast-review/agent.json` |
| Demand Letter | `pm-legal` | `pm-legal/demand-letter/agent.json` |
| Demo Clip Storyboard | `pm-oss-launch` | `pm-oss-launch/demo-clip-storyboard/agent.json` |
| Demo Data Generator | `pm-oss-launch` | `pm-oss-launch/demo-data-generator/agent.json` |
| Demo Script | `pm-cowork` | `pm-cowork/demo-script/agent.json` |
| Demo Video Kit | `pm-fieldwork` | `pm-fieldwork/demo-video-kit/agent.json` |
| Dental Clinical Note | `pm-dentistry` | `pm-dentistry/dental-clinical-note/agent.json` |
| Dental Emergency Triage | `pm-dentistry` | `pm-dentistry/dental-emergency-triage/agent.json` |
| Dental Pre-Authorisation & Claim Narrative | `pm-dentistry` | `pm-dentistry/dental-insurance-preauth/agent.json` |
| Dental Recall & Reactivation | `pm-dentistry` | `pm-dentistry/dental-recall-reactivation/agent.json` |
| Dental Referral Letter | `pm-dentistry` | `pm-dentistry/dental-referral-letter/agent.json` |
| Dependency Audit | `pm-engineering` | `pm-engineering/dependency-audit/agent.json` |
| Dependency Check | `pm-focus` | `pm-focus/dependency-check/agent.json` |
| Dependency Conflict Resolver | `pm-engineering` | `pm-engineering/dependency-conflict-resolver/agent.json` |
| Deprecation Comms Plan | `pm-devrel` | `pm-devrel/deprecation-comms-plan/agent.json` |
| Design Critique | `pm-design` | `pm-design/design-critique/agent.json` |
| Design Doc Review | `pm-fieldwork` | `pm-fieldwork/design-doc-review/agent.json` |
| Design Fee Proposal | `pm-interior-design` | `pm-interior-design/design-fee-proposal/agent.json` |
| Design Handoff Brief | `pm-advanced` | `pm-advanced/design-handoff-brief/agent.json` |
| Design System Audit | `pm-design` | `pm-design/design-system-audit/agent.json` |
| Design System Generate | `pm-design` | `pm-design/design-system-generate/agent.json` |
| Desk Ergonomics Audit | `pm-wellbeing` | `pm-wellbeing/desk-ergonomics-audit/agent.json` |
| Desk Research Sprint | `pm-cowork` | `pm-cowork/desk-research-sprint/agent.json` |
| Desktop Access Scope | `pm-muse` | `pm-muse/desktop-access-scope/agent.json` |
| Desktop Zero | `pm-cowork` | `pm-cowork/desktop-zero/agent.json` |
| Developer Onboarding Document | `pm-engineering` | `pm-engineering/developer-onboarding-doc/agent.json` |
| Devil's Advocate On Demand | `pm-thinking` | `pm-thinking/devils-advocate-on-demand/agent.json` |
| Devil's Twin | `pm-warroom` | `pm-warroom/devils-twin/agent.json` |
| Diagnosis Limbo Kit | `pm-invisible-illness` | `pm-invisible-illness/diagnosis-limbo-kit/agent.json` |
| Dictionary Lookup | `pm-live` | `pm-live/dictionary-lookup/agent.json` |
| Difficult Conversation | `pm-comms` | `pm-comms/difficult-conversation/agent.json` |
| Digital Death Plan | `other` | `other/digital-death-plan/agent.json` |
| Digital Legacy Planner | `pm-estate` | `pm-estate/digital-legacy-planner/agent.json` |
| Digitisation Project Brief | `pm-libraries-museums` | `pm-libraries-museums/digitisation-project-brief/agent.json` |
| DingTalk Work Log (钉钉日志) | `pm-china-work` | `pm-china-work/dingtalk-work-log/agent.json` |
| Disability Benefit Appeal | `pm-accessibility` | `pm-accessibility/disability-benefit-appeal/agent.json` |
| Disability Disclosure Decision | `pm-accessibility` | `pm-accessibility/disability-disclosure-decision/agent.json` |
| Disability Insurance Decoder | `pm-decoders` | `pm-decoders/disability-insurance-decoder/agent.json` |
| Disagreeing Experts | `pm-thinking` | `pm-thinking/disagreeing-experts/agent.json` |
| Disaster Recovery Plan | `pm-engineering` | `pm-engineering/disaster-recovery-plan/agent.json` |
| Discharge Summary | `pm-health` | `pm-health/discharge-summary/agent.json` |
| Discovery Call Prep | `pm-sales` | `pm-sales/discovery-call-prep/agent.json` |
| Discovery Eyes | `pm-simulators` | `pm-simulators/discovery-eyes/agent.json` |
| Discovery Interview Guide | `pm-discovery` | `pm-discovery/discovery-interview-guide/agent.json` |
| Dispute Letter | `pm-lifeadmin` | `pm-lifeadmin/dispute-letter/agent.json` |
| Dk A Kasse Dagpenge Prep | `pm-nordics` | `pm-nordics/dk-a-kasse-dagpenge-prep/agent.json` |
| Dk Arsopgorelse Forskud Check | `pm-nordics` | `pm-nordics/dk-arsopgorelse-forskud-check/agent.json` |
| Tabletop Campaign Starter | `pm-hobbies` | `pm-hobbies/dnd-campaign-starter/agent.json` |
| DNS Lookup | `pm-live` | `pm-live/dns-lookup/agent.json` |
| Doc Restructure (Live) | `pm-cowork-live` | `pm-cowork-live/doc-restructure-live/agent.json` |
| Doc Versioning Discipline | `pm-cowork` | `pm-cowork/doc-versioning-discipline/agent.json` |
| Docs Quickstart | `pm-devrel` | `pm-devrel/docs-quickstart/agent.json` |
| Doctor Appraisal Reflection | `pm-doctors` | `pm-doctors/doctor-appraisal-reflection/agent.json` |
| Doctor On Call Handover | `pm-doctors` | `pm-doctors/doctor-on-call-handover/agent.json` |
| Doctor Visit Prep | `pm-lifeadmin` | `pm-lifeadmin/doctor-visit-prep/agent.json` |
| Document Retention Map | `pm-cowork` | `pm-cowork/document-retention-map/agent.json` |
| Documentary Interview Plan | `pm-photo-film` | `pm-photo-film/documentary-interview-plan/agent.json` |
| Word Doc Tracked Changes | `pm-essentials` | `pm-essentials/docx-tracked-changes/agent.json` |
| Donor Update | `pm-nonprofit` | `pm-nonprofit/donor-update/agent.json` |
| Double Opt-In Intro | `pm-cowork` | `pm-cowork/double-opt-in-intro/agent.json` |
| 抖音 Script | `pm-zh-content` | `pm-zh-content/douyin-script/agent.json` |
| Downloads Triage | `pm-cowork` | `pm-cowork/downloads-triage/agent.json` |
| Doxxing Response | `pm-digital-safety` | `pm-digital-safety/doxxing-response/agent.json` |
| DPA Review | `pm-legal` | `pm-legal/dpa-review/agent.json` |
| Driver Incident Investigation | `pm-fleet` | `pm-fleet/driver-incident-investigation/agent.json` |
| Driver Retention Plan | `pm-fleet` | `pm-fleet/driver-retention-plan/agent.json` |
| Clinical Intervention Record | `pm-pharmacy` | `pm-pharmacy/drug-interaction-intervention/agent.json` |
| Earnings Call Summary | `pm-investor` | `pm-investor/earnings-call-summary/agent.json` |
| Earthquake Watch | `pm-live` | `pm-live/earthquake-watch/agent.json` |
| Editorial Revision Plan | `pm-authors` | `pm-authors/editorial-revision-plan/agent.json` |
| Elder Scam Briefing | `pm-scam-defense` | `pm-scam-defense/elder-scam-briefing/agent.json` |
| Elected Rep Letter | `pm-civic` | `pm-civic/elected-rep-letter/agent.json` |
| Email Agent Preflight | `pm-seatbelt` | `pm-seatbelt/email-agent-preflight/agent.json` |
| Email Campaign | `pm-gtm` | `pm-gtm/email-campaign/agent.json` |
| Email Sequence | `pm-copy` | `pm-copy/email-sequence/agent.json` |
| Email To Tasks | `pm-cowork` | `pm-cowork/email-to-tasks/agent.json` |
| Email Triage | `pm-operations` | `pm-operations/email-triage/agent.json` |
| Email Triage System | `pm-cowork` | `pm-cowork/email-triage-system/agent.json` |
| Emergency Doc Kit | `pm-emergency` | `pm-emergency/emergency-doc-kit/agent.json` |
| Emergency Fund | `pm-calculators` | `pm-calculators/emergency-fund/agent.json` |
| Emergency Grant Application | `pm-emergency` | `pm-emergency/emergency-grant-application/agent.json` |
| Emil Design Eng (pointer) | `pm-design-taste` | `pm-design-taste/emil-design-eng-pointer/agent.json` |
| Employee Engagement Survey | `pm-hr` | `pm-hr/employee-engagement-survey/agent.json` |
| Empty State Writer | `pm-uxwriting` | `pm-uxwriting/empty-state-writer/agent.json` |
| End Of Day Report | `pm-duet` | `pm-duet/end-of-day-report/agent.json` |
| End-of-Life Wishes Conversation | `pm-caregiving` | `pm-caregiving/end-of-life-wishes-conversation/agent.json` |
| Energy Scheduling | `pm-cowork` | `pm-cowork/energy-scheduling/agent.json` |
| Engagement Retro | `pm-consulting` | `pm-consulting/engagement-retro/agent.json` |
| Engineering Hiring Rubric | `pm-engineering` | `pm-engineering/engineering-hiring-rubric/agent.json` |
| Engineering Weekly Report | `pm-engineering` | `pm-engineering/engineering-weekly-report/agent.json` |
| Entity-Relationship Diagram | `pm-visuals` | `pm-visuals/entity-relationship-diagram/agent.json` |
| Epic Progress Report | `pm-delivery` | `pm-delivery/epic-progress-report/agent.json` |
| Episode Retrospective | `pm-podcasters` | `pm-podcasters/episode-retrospective/agent.json` |
| Equipment Calibration Record | `pm-biotech-lab` | `pm-biotech-lab/equipment-calibration-record/agent.json` |
| Equity Research Note | `pm-investor` | `pm-investor/equity-research-note/agent.json` |
| Error Decoder | `pm-engineering` | `pm-engineering/error-decoder/agent.json` |
| Error Message Writer | `pm-uxwriting` | `pm-uxwriting/error-message-writer/agent.json` |
| Escalate or Hold | `pm-decisions` | `pm-decisions/escalate-or-hold/agent.json` |
| Escalation Email | `pm-cowork` | `pm-cowork/escalation-email/agent.json` |
| Escalation Tree | `pm-support` | `pm-support/escalation-tree/agent.json` |
| ESG Disclosure Draft | `pm-climate` | `pm-climate/esg-disclosure-draft/agent.json` |
| Essay Feedback Coach | `pm-students` | `pm-students/essay-feedback-coach/agent.json` |
| Estate Planning Kit | `pm-money` | `pm-money/estate-planning-kit/agent.json` |
| Estate Settlement Organizer | `pm-estate` | `pm-estate/estate-settlement-organizer/agent.json` |
| Ethical Notification Strategy | `pm-learning-product` | `pm-learning-product/ethical-notification-strategy/agent.json` |
| Eulogy & Obituary Writer | `pm-grief` | `pm-grief/eulogy-and-obituary-writer/agent.json` |
| Eulogy Writer | `pm-lifeadmin` | `pm-lifeadmin/eulogy-writer/agent.json` |
| Euthanasia Conversation | `pm-veterinary` | `pm-veterinary/euthanasia-conversation/agent.json` |
| EV vs Gas | `pm-calculators` | `pm-calculators/ev-vs-gas/agent.json` |
| Eval Rubric Designer | `pm-ai` | `pm-ai/eval-rubric-designer/agent.json` |
| Event Budget Plan | `pm-events` | `pm-events/event-budget-plan/agent.json` |
| Event Run of Show | `pm-events` | `pm-events/event-run-of-show/agent.json` |
| Event Safety Plan | `pm-events` | `pm-events/event-safety-plan/agent.json` |
| Event Vendor Brief | `pm-events` | `pm-events/event-vendor-brief/agent.json` |
| Evidence Grading | `pm-cowork` | `pm-cowork/evidence-grading/agent.json` |
| Evidence Lock | `pm-research` | `pm-research/evidence-lock/agent.json` |
| EVT/DVT/PVT Gate Review | `pm-hardware` | `pm-hardware/evt-dvt-pvt-gate-review/agent.json` |
| Exam Prep Planner | `pm-students` | `pm-students/exam-prep-planner/agent.json` |
| Exam Study Plan | `pm-students` | `pm-students/exam-study-plan/agent.json` |
| Excel Model | `pm-documents` | `pm-documents/excel-model/agent.json` |
| Exec Vs Working Deck | `pm-cowork` | `pm-cowork/exec-vs-working-deck/agent.json` |
| Executing Plans | `pm-method` | `pm-method/executing-plans/agent.json` |
| Executive CV | `pm-cv` | `pm-cv/executive-cv/agent.json` |
| Executive Presence | `pm-comms` | `pm-comms/executive-presence/agent.json` |
| Executive Summary | `pm-cross` | `pm-cross/executive-summary/agent.json` |
| Executive Update | `pm-strategy` | `pm-strategy/executive-update/agent.json` |
| Exercise Swap Guide | `pm-fitness` | `pm-fitness/exercise-swap-guide/agent.json` |
| Exhibition Label Writer | `pm-libraries-museums` | `pm-libraries-museums/exhibition-label-writer/agent.json` |
| Exit Interview Strategy | `pm-resignation` | `pm-resignation/exit-interview-strategy/agent.json` |
| Exit ticket triage | `other` | `other/exit-ticket-triage/agent.json` |
| Exit Waterfall | `pm-calculators` | `pm-calculators/exit-waterfall/agent.json` |
| Expense Audit | `pm-money` | `pm-money/expense-audit/agent.json` |
| Expense Discipline | `pm-cowork` | `pm-cowork/expense-discipline/agent.json` |
| Expense Filer | `pm-operator` | `pm-operator/expense-filer/agent.json` |
| Expense Policy | `pm-accounting` | `pm-accounting/expense-policy/agent.json` |
| Expense Sheet Design | `pm-cowork` | `pm-cowork/expense-sheet-design/agent.json` |
| Experiment Designer | `pm-advanced` | `pm-advanced/experiment-designer/agent.json` |
| Experiment Plan With Controls | `pm-biotech-lab` | `pm-biotech-lab/experiment-plan-with-controls/agent.json` |
| Experiment Readout | `pm-dataeng` | `pm-dataeng/experiment-readout/agent.json` |
| Expert Interview Prep | `pm-cowork` | `pm-cowork/expert-interview-prep/agent.json` |
| Explain My Decision To Me | `pm-thinking` | `pm-thinking/explain-my-decision-to-me/agent.json` |
| Explain Simply | `pm-comms` | `pm-comms/explain-simply/agent.json` |
| Exploratory Test Charter | `pm-qa` | `pm-qa/exploratory-test-charter/agent.json` |
| Explorer Interface Brief | `pm-3d-explorer` | `pm-3d-explorer/explorer-interface-brief/agent.json` |
| Explorer Pipeline | `pm-3d-explorer` | `pm-3d-explorer/explorer-pipeline/agent.json` |
| Explorer Viewer Builder | `pm-3d-explorer` | `pm-3d-explorer/explorer-viewer-builder/agent.json` |
| Expungement Navigator | `pm-reentry` | `pm-reentry/expungement-navigator/agent.json` |
| Fact-Check Pass | `pm-journalism` | `pm-journalism/fact-check-pass/agent.json` |
| Factory Acceptance Test | `pm-hardware` | `pm-hardware/factory-acceptance-test/agent.json` |
| Failure Pattern Library | `pm-fieldwork` | `pm-fieldwork/failure-pattern-library/agent.json` |
| Fair Split | `pm-calculators` | `pm-calculators/fair-split/agent.json` |
| Faith Transition Companion | `pm-identity` | `pm-identity/faith-transition-companion/agent.json` |
| Family Agent Rules | `pm-agent-apps` | `pm-agent-apps/family-agent-rules/agent.json` |
| Family Cookbook Archivist | `pm-family` | `pm-family/family-cookbook-archivist/agent.json` |
| Family Emergency Plan | `pm-family` | `pm-family/family-emergency-plan/agent.json` |
| Fantasy League Drafter | `pm-hobbies` | `pm-hobbies/fantasy-league-drafter/agent.json` |
| FAQ Builder | `pm-cowork` | `pm-cowork/faq-builder/agent.json` |
| Farm Buyer Contract Check | `pm-agriculture` | `pm-agriculture/farm-buyer-contract-check/agent.json` |
| Farm Records Book | `pm-agriculture` | `pm-agriculture/farm-records-book/agent.json` |
| Farm Subsidy Application | `pm-agriculture` | `pm-agriculture/farm-subsidy-application/agent.json` |
| Feature Definition Spec | `pm-ml-engineering` | `pm-ml-engineering/feature-definition-spec/agent.json` |
| Feature Flag Guide | `pm-engineering` | `pm-engineering/feature-flag-guide/agent.json` |
| Feature Prioritisation | `pm-planning` | `pm-planning/feature-prioritisation/agent.json` |
| Feature Sunset Plan | `pm-planning` | `pm-planning/feature-sunset-plan/agent.json` |
| Federal Resume | `pm-cv` | `pm-cv/federal-resume/agent.json` |
| Feishu Doc Writer (飞书文档) | `pm-china-work` | `pm-china-work/feishu-doc-writer/agent.json` |
| Feynman Explainer | `pm-learning` | `pm-learning/feynman-explainer/agent.json` |
| Ffe Schedule Builder | `pm-interior-design` | `pm-interior-design/ffe-schedule-builder/agent.json` |
| Fi Verokortti Kela Prep | `pm-nordics` | `pm-nordics/fi-verokortti-kela-prep/agent.json` |
| Field Engineer Job Pack | `pm-telecoms` | `pm-telecoms/field-engineer-job-pack/agent.json` |
| Figma Annotation Guide | `pm-figma` | `pm-figma/figma-annotation-guide/agent.json` |
| Figma Component Audit | `pm-figma` | `pm-figma/figma-component-audit/agent.json` |
| Figma Design Brief | `pm-figma` | `pm-figma/figma-design-brief/agent.json` |
| Figma Design Critique — PM Perspective | `pm-figma` | `pm-figma/figma-design-critique-pm/agent.json` |
| Figma Design QA | `pm-figma` | `pm-figma/figma-design-qa/agent.json` |
| Figma Design Review | `pm-figma` | `pm-figma/figma-design-review/agent.json` |
| Figma Prototype Plan | `pm-figma` | `pm-figma/figma-prototype-plan/agent.json` |
| Figma Spacing System | `pm-figma` | `pm-figma/figma-spacing-system/agent.json` |
| Figma User Flow Planner | `pm-figma` | `pm-figma/figma-user-flow-planner/agent.json` |
| Figma Variant Matrix | `pm-figma` | `pm-figma/figma-variant-matrix/agent.json` |
| File Access Preflight | `pm-seatbelt` | `pm-seatbelt/file-access-preflight/agent.json` |
| Filename Convention | `pm-cowork` | `pm-cowork/filename-convention/agent.json` |
| Financial Aid Appeal | `pm-students` | `pm-students/financial-aid-appeal/agent.json` |
| Financial Checkup | `pm-wealth` | `pm-wealth/financial-checkup/agent.json` |
| Financial Due Diligence | `pm-finance` | `pm-finance/financial-due-diligence/agent.json` |
| Financial-Independence Roadmap | `pm-wealth` | `pm-wealth/financial-independence-roadmap/agent.json` |
| Financial Model Narrative | `pm-finance` | `pm-finance/financial-model-narrative/agent.json` |
| Financial Statement Explainer | `pm-accounting` | `pm-accounting/financial-statement-explainer/agent.json` |
| Fine Appeal Letter | `pm-lifeadmin` | `pm-lifeadmin/fine-appeal-letter/agent.json` |
| Finishes Schedule | `pm-interior-design` | `pm-interior-design/finishes-schedule/agent.json` |
| FIRE Number | `pm-calculators` | `pm-calculators/fire-number/agent.json` |
| First 100k Plan | `pm-wealth` | `pm-wealth/first-100k-plan/agent.json` |
| First 90 Days Out | `pm-reentry` | `pm-reentry/first-90-days-out/agent.json` |
| First Article Inspection Summary | `pm-manufacturing` | `pm-manufacturing/first-article-inspection-summary/agent.json` |
| First Client Contract | `pm-sidehustle` | `pm-sidehustle/first-client-contract/agent.json` |
| First-Hire Plan | `pm-career` | `pm-career/first-hire-plan/agent.json` |
| First Issue Designer | `pm-oss-launch` | `pm-oss-launch/first-issue-designer/agent.json` |
| First Maintainer Month | `pm-maintainer` | `pm-maintainer/first-maintainer-month/agent.json` |
| Fit For Work Statement | `pm-doctors` | `pm-doctors/fit-for-work-statement/agent.json` |
| Fit Out Snag List | `pm-interior-design` | `pm-interior-design/fit-out-snag-list/agent.json` |
| Five Minds | `pm-thinking` | `pm-thinking/five-minds/agent.json` |
| Flare Day Planner | `pm-invisible-illness` | `pm-invisible-illness/flare-day-planner/agent.json` |
| Flashcard Deck Builder | `pm-students` | `pm-students/flashcard-deck-builder/agent.json` |
| Fleet Compliance Audit Preparation | `pm-fleet` | `pm-fleet/fleet-compliance-audit-prep/agent.json` |
| Fleet Maintenance Programme | `pm-fleet` | `pm-fleet/fleet-maintenance-programme/agent.json` |
| Flight-Delay Compensation | `pm-lifeadmin` | `pm-lifeadmin/flight-delay-compensation/agent.json` |
| Flight Disruption Passenger Notice | `pm-aviation` | `pm-aviation/flight-disruption-passenger-notice/agent.json` |
| Flight Tracker | `pm-live` | `pm-live/flight-tracker/agent.json` |
| Flow Metrics Interpreter | `pm-delivery` | `pm-delivery/flow-metrics-interpreter/agent.json` |
| Flowchart | `pm-visuals` | `pm-visuals/flowchart/agent.json` |
| FOIA / Public-Records Request | `pm-gov` | `pm-gov/foia-request/agent.json` |
| Folder Structure Designer | `pm-cowork` | `pm-cowork/folder-structure-designer/agent.json` |
| Follow-Up Chaser | `pm-cowork` | `pm-cowork/follow-up-chaser/agent.json` |
| Follow-Up Sequence | `pm-jobsearch` | `pm-jobsearch/follow-up-sequence/agent.json` |
| Follow-up Sweep (Live) | `pm-cowork-live` | `pm-cowork-live/followup-sweep/agent.json` |
| Form Explainer | `pm-decoders` | `pm-decoders/form-explainer/agent.json` |
| Form Filler Operator | `pm-operator` | `pm-operator/form-filler-operator/agent.json` |
| Formula Detangler | `pm-cowork` | `pm-cowork/formula-detangler/agent.json` |
| Fortnightly Release Planner | `pm-oss-launch` | `pm-oss-launch/fortnightly-release-planner/agent.json` |
| Founder-Market Fit | `pm-founders` | `pm-founders/founder-market-fit/agent.json` |
| Fr Bulletin De Paie Decoder | `pm-france` | `pm-france/fr-bulletin-de-paie-decoder/agent.json` |
| Fr Declaration Revenus Prep | `pm-france` | `pm-france/fr-declaration-revenus-prep/agent.json` |
| Fr Depot De Garantie Litige | `pm-france` | `pm-france/fr-depot-de-garantie-litige/agent.json` |
| Fr Dossier Caf Prep | `pm-france` | `pm-france/fr-dossier-caf-prep/agent.json` |
| Fr Dossier De Location | `pm-france` | `pm-france/fr-dossier-de-location/agent.json` |
| Fr Lettre De Motivation | `pm-france` | `pm-france/fr-lettre-de-motivation/agent.json` |
| Fr Lettre De Resiliation | `pm-france` | `pm-france/fr-lettre-de-resiliation/agent.json` |
| Fr Mise En Demeure | `pm-france` | `pm-france/fr-mise-en-demeure/agent.json` |
| Fr Rupture Conventionnelle Prep | `pm-france` | `pm-france/fr-rupture-conventionnelle-prep/agent.json` |
| Franchise Decoder | `pm-decoders` | `pm-decoders/franchise-decoder/agent.json` |
| Franklin Decision Ledger | `pm-dead-mentors` | `pm-dead-mentors/franklin-decision-ledger/agent.json` |
| Freelance Rate | `pm-calculators` | `pm-calculators/freelance-rate/agent.json` |
| Freight Rate Quote | `pm-fleet` | `pm-fleet/freight-rate-quote/agent.json` |
| From First Principles | `pm-thinking` | `pm-thinking/from-first-principles/agent.json` |
| Frontend Design | `pm-design` | `pm-design/frontend-design/agent.json` |
| Frontend Design (pointer) | `pm-design-taste` | `pm-design-taste/frontend-design-pointer/agent.json` |
| Functional Assessment Prep | `pm-accessibility` | `pm-accessibility/functional-assessment-prep/agent.json` |
| Fundraising FAQ | `pm-founders` | `pm-founders/fundraising-faq/agent.json` |
| Fundraising Memo | `pm-finance` | `pm-finance/fundraising-memo/agent.json` |
| Funeral Pricing Decoder | `pm-decoders` | `pm-decoders/funeral-pricing-decoder/agent.json` |
| Future Self Interview | `other` | `other/future-self-interview/agent.json` |
| Future Selves Council | `pm-thinking` | `pm-thinking/future-selves-council/agent.json` |
| Game Design One Pager | `pm-gamedev` | `pm-gamedev/game-design-one-pager/agent.json` |
| Game Economy Table | `pm-gamedev` | `pm-gamedev/game-economy-table/agent.json` |
| Game Night Planner | `pm-tabletop` | `pm-tabletop/game-night-planner/agent.json` |
| Gantt / Roadmap | `pm-visuals` | `pm-visuals/gantt-roadmap/agent.json` |
| GDPR Compliance | `pm-compliance` | `pm-compliance/gdpr-compliance/agent.json` |
| Gemba Walk To Actions | `pm-manufacturing` | `pm-manufacturing/gemba-walk-to-actions/agent.json` |
| Generate, Then Execute | `pm-thinking` | `pm-thinking/generate-then-execute/agent.json` |
| Get More From AI | `pm-ai-native` | `pm-ai-native/get-more-from-ai/agent.json` |
| Gift-Card Recovery | `pm-money` | `pm-money/gift-card-recovery/agent.json` |
| Gift Finder | `pm-personal` | `pm-personal/gift-finder/agent.json` |
| Git Troubleshooter | `pm-engineering` | `pm-engineering/git-troubleshooter/agent.json` |
| GitHub Repo Vitals | `pm-live` | `pm-live/github-repo-vitals/agent.json` |
| Give Hard Feedback Kindly | `other` | `other/give-hard-feedback-kindly/agent.json` |
| Giving Feedback | `pm-comms` | `pm-comms/giving-feedback/agent.json` |
| Global Talent Evidence Map | `pm-personal` | `pm-personal/global-talent-evidence-map/agent.json` |
| Glossary Builder | `pm-localization` | `pm-localization/glossary-builder/agent.json` |
| Go-Bag Builder | `pm-emergency` | `pm-emergency/go-bag-builder/agent.json` |
| Go-To-Market | `pm-gtm` | `pm-gtm/go-to-market/agent.json` |
| Go-to-Market Planner | `pm-delivery` | `pm-delivery/go-to-market-planner/agent.json` |
| Good-Enough Detector | `pm-focus` | `pm-focus/good-enough-detector/agent.json` |
| Gp Specialist Referral Letter | `pm-doctors` | `pm-doctors/gp-specialist-referral-letter/agent.json` |
| Graduate CV | `pm-cv` | `pm-cv/graduate-cv/agent.json` |
| Grant Proposal | `pm-cross` | `pm-cross/grant-proposal/agent.json` |
| Gratitude Practice | `pm-wellbeing` | `pm-wellbeing/gratitude-practice/agent.json` |
| Greenwashing Self-Audit | `pm-climate` | `pm-climate/greenwashing-self-audit/agent.json` |
| Grid Connection Application Summary | `pm-energy-utilities` | `pm-energy-utilities/grid-connection-application-summary/agent.json` |
| Grief Admin | `other` | `other/grief-admin/agent.json` |
| Grieving at Work | `pm-grief` | `pm-grief/grieving-at-work/agent.json` |
| Grocery Budget Audit | `pm-kitchen` | `pm-kitchen/grocery-budget-audit/agent.json` |
| Group Trip Negotiator | `other` | `other/group-trip-negotiator/agent.json` |
| Growth Experiment Backlog | `pm-growth` | `pm-growth/growth-experiment-backlog/agent.json` |
| Guardrail Metric Picker | `pm-learning-growth` | `pm-learning-growth/guardrail-metric-picker/agent.json` |
| Guest Incident Log | `pm-hospitality` | `pm-hospitality/guest-incident-log/agent.json` |
| Gulf Job Offer Check | `pm-mena` | `pm-mena/gulf-job-offer-check/agent.json` |
| Gulf Residence Visa Admin | `pm-mena` | `pm-mena/gulf-residence-visa-admin/agent.json` |
| Gym Incident Report | `pm-fitness` | `pm-fitness/gym-incident-report/agent.json` |
| Habit Builder | `pm-wellbeing` | `pm-wellbeing/habit-builder/agent.json` |
| Hall Hire Booking Reply | `pm-faith-community` | `pm-faith-community/hall-hire-booking-reply/agent.json` |
| Handbook Page | `pm-cowork` | `pm-cowork/handbook-page/agent.json` |
| Hardware PRD | `pm-hardware` | `pm-hardware/hardware-prd/agent.json` |
| Hazard Risk Map | `pm-emergency` | `pm-emergency/hazard-risk-map/agent.json` |
| Headline Options | `pm-copy` | `pm-copy/headline-options/agent.json` |
| Health Inspection Prep | `pm-hospitality` | `pm-hospitality/health-inspection-prep/agent.json` |
| Healthcare System Primer | `pm-newcomer` | `pm-newcomer/healthcare-system-primer/agent.json` |
| Help Center Article | `pm-support` | `pm-support/help-center-article/agent.json` |
| Hidden-Fee Auditor | `pm-money` | `pm-money/hidden-fee-auditor/agent.json` |
| HIPAA Safeguards | `pm-compliance` | `pm-compliance/hipaa-safeguards/agent.json` |
| Hire or Pass | `pm-decisions` | `pm-decisions/hire-or-pass/agent.json` |
| Hiring Rubric | `pm-people` | `pm-people/hiring-rubric/agent.json` |
| Hong Kong Cantonese Copy (香港粵語文案) | `pm-hk-tw` | `pm-hk-tw/hk-cantonese-copy/agent.json` |
| 香港僱傭合約解讀 (Hong Kong Employment Contract Decoder) | `pm-greater-china` | `pm-greater-china/hk-employment-contract-decoder/agent.json` |
| Hong Kong MPF Explainer (強積金) | `pm-hk-tw` | `pm-hk-tw/hk-mpf-explainer/agent.json` |
| 香港報稅表準備 (Hong Kong Tax Return Prep) | `pm-greater-china` | `pm-greater-china/hk-salaries-tax-return-prep/agent.json` |
| 香港租約解讀 (Hong Kong Tenancy Agreement Decoder) | `pm-greater-china` | `pm-greater-china/hk-tenancy-agreement-decoder/agent.json` |
| HN Digest | `pm-live` | `pm-live/hn-digest/agent.json` |
| HOA Decoder | `pm-decoders` | `pm-decoders/hoa-decoder/agent.json` |
| HOA Violation Response | `pm-legal` | `pm-legal/hoa-violation-response/agent.json` |
| Hobby Starter Kit | `pm-hobbies` | `pm-hobbies/hobby-starter-kit/agent.json` |
| Home Contractor Quote Decoder | `pm-decoders` | `pm-decoders/home-contractor-quote-decoder/agent.json` |
| Home Energy Savings | `pm-lifeadmin` | `pm-lifeadmin/home-energy-savings/agent.json` |
| Home-Inspection Decoder | `pm-lifeadmin` | `pm-lifeadmin/home-inspection-decoder/agent.json` |
| Home-Maintenance Calendar | `pm-lifeadmin` | `pm-lifeadmin/home-maintenance-calendar/agent.json` |
| Home Workout Builder | `pm-wellbeing` | `pm-wellbeing/home-workout-builder/agent.json` |
| Hook Writer | `pm-creator` | `pm-creator/hook-writer/agent.json` |
| Hospital-Stay Plan | `pm-caregiving` | `pm-caregiving/hospital-stay-plan/agent.json` |
| Driver Hours Compliance Check | `pm-fleet` | `pm-fleet/hours-of-service-check/agent.json` |
| House Style Enforcer | `pm-cowork` | `pm-cowork/house-style-enforcer/agent.json` |
| Household Constitution | `pm-family` | `pm-family/household-constitution/agent.json` |
| Houseplant Care | `pm-hobbies` | `pm-hobbies/houseplant-care/agent.json` |
| Housing With a Record | `pm-reentry` | `pm-reentry/housing-with-a-record/agent.json` |
| 新马华文商务写作 (Singapore and Malaysia Chinese business writing) | `pm-sea` | `pm-sea/huawen-business-writing/agent.json` |
| Human In Loop Disclosure Check | `pm-agent-product` | `pm-agent-product/human-in-loop-disclosure-check/agent.json` |
| Human-in-the-Loop Design | `pm-agentnative` | `pm-agentnative/human-in-the-loop-design/agent.json` |
| Hydration & Energy Plan | `pm-wellbeing` | `pm-wellbeing/hydration-and-energy-plan/agent.json` |
| Hyperfocus Exit | `pm-focus` | `pm-focus/hyperfocus-exit/agent.json` |
| i18n Readiness Review | `pm-localization` | `pm-localization/i18n-readiness-review/agent.json` |
| Idea Storm | `pm-thinking` | `pm-thinking/idea-storm/agent.json` |
| Identity Theft Recovery | `pm-digital-safety` | `pm-digital-safety/identity-theft-recovery/agent.json` |
| IEP 504 Meeting Kit | `pm-parents` | `pm-parents/iep-504-meeting-kit/agent.json` |
| IEP Goal Support | `pm-education` | `pm-education/iep-goal-support/agent.json` |
| IEP Goal Writer | `pm-teaching` | `pm-teaching/iep-goal-writer/agent.json` |
| Image Delivery Notes | `pm-photo-film` | `pm-photo-film/image-delivery-notes/agent.json` |
| Immigration Document Checklist | `pm-personal` | `pm-personal/immigration-document-checklist/agent.json` |
| Impact Report | `pm-nonprofit` | `pm-nonprofit/impact-report/agent.json` |
| Impeccable (pointer) | `pm-design-taste` | `pm-design-taste/impeccable-pointer/agent.json` |
| Importer Scaffolder | `pm-oss-launch` | `pm-oss-launch/importer-scaffolder/agent.json` |
| EPF Withdrawal Guide (India) | `pm-india` | `pm-india/in-epf-withdrawal-guide/agent.json` |
| Gratuity Calculator (India) | `pm-india` | `pm-india/in-gratuity-calculator/agent.json` |
| GST Return Explainer (India) | `pm-india` | `pm-india/in-gst-return-explainer/agent.json` |
| Income Tax Regime Chooser (India) | `pm-india` | `pm-india/in-income-tax-regime-chooser/agent.json` |
| Labour Codes Decoder (India) | `pm-india` | `pm-india/in-labour-codes-decoder/agent.json` |
| In-Law Boundary Scripts | `pm-family` | `pm-family/in-law-boundary-scripts/agent.json` |
| Notice Period and Full and Final Settlement (India) | `pm-india` | `pm-india/in-notice-period-fnf-settlement/agent.json` |
| Inbox Triage (Live) | `pm-cowork-live` | `pm-cowork-live/inbox-triage-live/agent.json` |
| Inbox Unsubscribe Purge | `pm-cowork` | `pm-cowork/inbox-unsubscribe-purge/agent.json` |
| Inbox Zero Operator | `pm-operator` | `pm-operator/inbox-zero-operator/agent.json` |
| Incident Postmortem | `pm-engineering` | `pm-engineering/incident-postmortem/agent.json` |
| Incident Public Statement | `pm-crisis` | `pm-crisis/incident-public-statement/agent.json` |
| Incremental Implementation | `pm-method` | `pm-method/incremental-implementation/agent.json` |
| Index-Fund Starter | `pm-wealth` | `pm-wealth/index-fund-starter/agent.json` |
| Influencer Brief | `pm-social` | `pm-social/influencer-brief/agent.json` |
| Informational-Interview Prep | `pm-career` | `pm-career/informational-interview-prep/agent.json` |
| Infrastructure-as-Code Review | `pm-engineering` | `pm-engineering/infra-as-code-review/agent.json` |
| Injection Spotter | `pm-seatbelt` | `pm-seatbelt/injection-spotter/agent.json` |
| Inspection Deficiency Response | `pm-maritime` | `pm-maritime/inspection-deficiency-response/agent.json` |
| Inspection Report Decoder | `pm-decoders` | `pm-decoders/inspection-report-decoder/agent.json` |
| Instagram Insights Verifier | `pm-creator` | `pm-creator/instagram-insights-verifier/agent.json` |
| Instagram Post Downloader | `pm-writers` | `pm-writers/instagram-post-downloader/agent.json` |
| Insurance Claim | `pm-lifeadmin` | `pm-lifeadmin/insurance-claim/agent.json` |
| Insurance Claim Appeal | `pm-insurance` | `pm-insurance/insurance-claim-appeal/agent.json` |
| Insurance Policy Decoder | `pm-decoders` | `pm-decoders/insurance-policy-decoder/agent.json` |
| Interconnect Agreement Decoder | `pm-telecoms` | `pm-telecoms/interconnect-agreement-decoder/agent.json` |
| Interior Concept Statement | `pm-interior-design` | `pm-interior-design/interior-concept-statement/agent.json` |
| Interior Design Brief | `pm-interior-design` | `pm-interior-design/interior-design-brief/agent.json` |
| Interrupt Rules | `pm-duet` | `pm-duet/interrupt-rules/agent.json` |
| Interview Me | `pm-method` | `pm-method/interview-me/agent.json` |
| Interview Prep | `pm-jobsearch` | `pm-jobsearch/interview-prep/agent.json` |
| Interview Question Bank | `pm-recruiting` | `pm-recruiting/interview-question-bank/agent.json` |
| Interview Synthesis | `pm-cowork` | `pm-cowork/interview-synthesis/agent.json` |
| Inventory Policy | `pm-supplychain` | `pm-supplychain/inventory-policy/agent.json` |
| Inversion Thinking | `pm-thinking` | `pm-thinking/inversion-thinking/agent.json` |
| Investing for Beginners | `pm-wealth` | `pm-wealth/investing-for-beginners/agent.json` |
| Investing Policy Statement | `pm-money` | `pm-money/investing-policy-statement/agent.json` |
| Investing Vocabulary Explainer | `pm-investing-literacy` | `pm-investing-literacy/investing-vocabulary-explainer/agent.json` |
| Investment-Account Picker | `pm-wealth` | `pm-wealth/investment-account-picker/agent.json` |
| Investor Cold Email | `pm-founders` | `pm-founders/investor-cold-email/agent.json` |
| Investor Pitch Deck | `pm-finance` | `pm-finance/investor-pitch-deck/agent.json` |
| Investor Update | `pm-business` | `pm-business/investor-update/agent.json` |
| Invoice Generator | `pm-accounting` | `pm-accounting/invoice-generator/agent.json` |
| IP Lookup | `pm-live` | `pm-live/ip-lookup/agent.json` |
| Irregular Ops Recovery Brief | `pm-aviation` | `pm-aviation/irregular-ops-recovery-brief/agent.json` |
| Is This Actually Good | `pm-thinking` | `pm-thinking/is-this-actually-good/agent.json` |
| ISO 27001 ISMS | `pm-compliance` | `pm-compliance/iso-27001-isms/agent.json` |
| ISS Tracker | `pm-live` | `pm-live/iss-tracker/agent.json` |
| Issue Triage (Live) | `pm-cowork-live` | `pm-cowork-live/issue-triage-live/agent.json` |
| JD Decoder | `pm-jobsearch` | `pm-jobsearch/jd-decoder/agent.json` |
| JD Gap Score | `pm-cv` | `pm-cv/jd-gap-score/agent.json` |
| Job Application | `pm-business` | `pm-business/job-application/agent.json` |
| Job Completion Report | `pm-local-services` | `pm-local-services/job-completion-report/agent.json` |
| Job Costing Review | `pm-local-services` | `pm-local-services/job-costing-review/agent.json` |
| Job Description Writer | `pm-hr` | `pm-hr/job-description-writer/agent.json` |
| Job Search With a Record | `pm-reentry` | `pm-reentry/job-search-with-a-record/agent.json` |
| Job Story Mapper | `pm-discovery` | `pm-discovery/job-story-mapper/agent.json` |
| Journaling Prompts | `pm-wellbeing` | `pm-wellbeing/journaling-prompts/agent.json` |
| Japan Resignation Procedures (退職の手続き) | `pm-japan` | `pm-japan/jp-resignation-procedures/agent.json` |
| Japanese Approval Request (稟議書) | `pm-japan` | `pm-japan/jp-ringisho/agent.json` |
| Japan Tax Return (確定申告) | `pm-japan` | `pm-japan/jp-tax-return/agent.json` |
| Japan Year-End Tax Adjustment (年末調整) | `pm-japan` | `pm-japan/jp-year-end-adjustment/agent.json` |
| Jury Duty Guide | `pm-legal` | `pm-legal/jury-duty-guide/agent.json` |
| Jury Duty Navigator | `pm-civic` | `pm-civic/jury-duty-navigator/agent.json` |
| Kaizen Event Charter | `pm-manufacturing` | `pm-manufacturing/kaizen-event-charter/agent.json` |
| Karaoke Song Picker | `pm-hobbies` | `pm-hobbies/karaoke-song-picker/agent.json` |
| Knowledge Base Audit | `pm-support` | `pm-support/kb-audit/agent.json` |
| M-Pesa Reversal and Dispute (Kenya) | `pm-africa` | `pm-africa/ke-mpesa-reversal-dispute/agent.json` |
| Kenyan Payslip Decoder | `pm-africa` | `pm-africa/ke-payslip-decoder/agent.json` |
| Keyword Cluster Map | `pm-seo` | `pm-seo/keyword-cluster-map/agent.json` |
| Kids' Online-Safety Plan | `pm-digital-safety` | `pm-digital-safety/kids-online-safety-plan/agent.json` |
| Knowledge-Gap Map | `pm-learning` | `pm-learning/knowledge-gap-map/agent.json` |
| Knowledge Gardening | `pm-cowork` | `pm-cowork/knowledge-gardening/agent.json` |
| KPI Tracker Design | `pm-cowork` | `pm-cowork/kpi-tracker-design/agent.json` |
| KPI Tree Builder | `pm-data` | `pm-data/kpi-tree-builder/agent.json` |
| Korean Job Application Essay (자기소개서) | `pm-korea` | `pm-korea/kr-cover-letter/agent.json` |
| Korea Severance Pay (퇴직금) | `pm-korea` | `pm-korea/kr-severance-pay/agent.json` |
| Korean Business Report (보고서 and 주간보고) | `pm-korea` | `pm-korea/kr-work-report/agent.json` |
| Korea Year-End Tax Settlement (연말정산) | `pm-korea` | `pm-korea/kr-year-end-tax-settlement/agent.json` |
| KSA Labour Contract Decoder | `pm-mena` | `pm-mena/ksa-labour-contract-decoder/agent.json` |
| KYC Escalation | `pm-banking` | `pm-banking/kyc-escalation/agent.json` |
| Lab Deviation Record | `pm-biotech-lab` | `pm-biotech-lab/lab-deviation-record/agent.json` |
| Lab Meeting Data Update | `pm-biotech-lab` | `pm-biotech-lab/lab-meeting-data-update/agent.json` |
| Lab Notebook Entry | `pm-biotech-lab` | `pm-biotech-lab/lab-notebook-entry/agent.json` |
| Lab Sop From Practice | `pm-biotech-lab` | `pm-biotech-lab/lab-sop-from-practice/agent.json` |
| Landing Page Copy | `pm-copy` | `pm-copy/landing-page-copy/agent.json` |
| Language-Learning Plan | `pm-students` | `pm-students/language-learning-plan/agent.json` |
| Last 30 Days Research | `pm-cross` | `pm-cross/last-30-days-research/agent.json` |
| Last Two Weeks Handoff | `pm-resignation` | `pm-resignation/last-two-weeks-handoff/agent.json` |
| Late-Invoice Chaser | `pm-freelance` | `pm-freelance/late-invoice-chaser/agent.json` |
| Late Invoice Escalation | `pm-freelance` | `pm-freelance/late-invoice-escalation/agent.json` |
| Launch Post | `pm-devrel` | `pm-devrel/launch-post/agent.json` |
| Launch Readiness | `pm-delivery` | `pm-delivery/launch-readiness/agent.json` |
| Launch Tiering Framework | `pm-pmm` | `pm-pmm/launch-tiering-framework/agent.json` |
| Arbitral Institution Comparison Sheet (仲裁机构对比表) | `pm-law-arbitration` | `pm-law-arbitration/law-arbitral-institution-comparison/agent.json` |
| Arbitration Clause Check (仲裁条款检查) | `pm-law-arbitration` | `pm-law-arbitration/law-arbitration-clause-check/agent.json` |
| Bilingual Clause Aligner (中英文条款对照) | `pm-law-bilingual` | `pm-law-bilingual/law-bilingual-clause-aligner/agent.json` |
| Board Risk Memo in Chinese (董事会风险提示备忘录) | `pm-law-chinese-clients` | `pm-law-chinese-clients/law-board-risk-memo-zh/agent.json` |
| Bond and Guarantee Call Response (保函索赔应对) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-bond-call-response/agent.json` |
| Chinese Document Summary for Non-Readers (中文文件英文摘要) | `pm-law-bilingual` | `pm-law-bilingual/law-chinese-document-summary/agent.json` |
| Claim Notice Drafter (索赔通知起草) | `pm-law-construction` | `pm-law-construction/law-claim-notice-drafter/agent.json` |
| Bilingual Client Alert Drafter (中英文客户简报) | `pm-law-practice` | `pm-law-practice/law-client-alert-drafter/agent.json` |
| Plain Chinese Client Explainer (给中方客户的白话说明) | `pm-law-bilingual` | `pm-law-bilingual/law-client-explainer-zh/agent.json` |
| Concession and Offtake Agreement First Read (特许经营与购电协议初审) | `pm-law-investment` | `pm-law-investment/law-concession-offtake-review/agent.json` |
| Contract Notice Tracker (合同通知义务清单) | `pm-law-construction` | `pm-law-construction/law-contract-notice-tracker/agent.json` |
| Cross-Border Data Transfer Questions (数据出境问题清单) | `pm-law-outbound` | `pm-law-outbound/law-data-transfer-questions/agent.json` |
| Due Diligence Red Flag Report (尽调重大问题报告) | `pm-law-investment` | `pm-law-investment/law-dd-red-flag-report/agent.json` |
| Due Diligence Request List (尽职调查清单) | `pm-law-investment` | `pm-law-investment/law-dd-request-list/agent.json` |
| Delay Event Chronology (延误事件时间线) | `pm-law-construction` | `pm-law-construction/law-delay-chronology/agent.json` |
| Dispute Board Referral Outline (争议委员会提交大纲) | `pm-law-construction-disputes` | `pm-law-construction-disputes/law-dispute-board-referral-outline/agent.json` |
| Bilingual Document Review Protocol (双语文件审阅规则) | `pm-law-arbitration` | `pm-law-arbitration/law-document-review-protocol/agent.json` |
| Award Enforcement Question List (裁决执行问题清单) | `pm-law-arbitration` | `pm-law-arbitration/law-enforcement-question-list/agent.json` |
| Extension of Time Claim Narrative (工期延长索赔陈述) | `pm-law-construction-disputes` | `pm-law-construction-disputes/law-eot-claim-narrative/agent.json` |
| EPC Contract Red Flag Review (EPC 合同风险初审) | `pm-law-construction` | `pm-law-construction/law-epc-red-flag-review/agent.json` |
| Financing and Bankability Questions (融资可行性问题清单) | `pm-law-investment` | `pm-law-investment/law-financing-bankability-questions/agent.json` |
| Force Majeure and Change in Law Notice Drafter (不可抗力与法律变更通知) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-force-majeure-notice-drafter/agent.json` |
| Governing Language Check (合同语言效力条款检查) | `pm-law-bilingual` | `pm-law-bilingual/law-governing-language-check/agent.json` |
| Interface Risk Matrix (多合同界面风险矩阵) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-interface-risk-matrix/agent.json` |
| Joint Venture and Consortium Agreement Review (联合体与合资协议审查) | `pm-law-investment` | `pm-law-investment/law-jv-consortium-review/agent.json` |
| Listed Company Disclosure Questions (上市公司披露问题清单) | `pm-law-chinese-clients` | `pm-law-chinese-clients/law-listed-disclosure-questions/agent.json` |
| Local Counsel Instruction Letter (境外律师委托函) | `pm-law-outbound` | `pm-law-outbound/law-local-counsel-instruction/agent.json` |
| Matter Glossary (案件术语表) | `pm-law-bilingual` | `pm-law-bilingual/law-matter-glossary/agent.json` |
| Matter Opening and Conflict Summary (立案与利益冲突核查摘要) | `pm-law-practice` | `pm-law-practice/law-matter-opening-checklist/agent.json` |
| Multi-Jurisdiction Question Matrix (多法域问题对照表) | `pm-law-outbound` | `pm-law-outbound/law-multi-jurisdiction-matrix/agent.json` |
| Outbound Investment Approval Questions (境外投资审批问题清单) | `pm-law-outbound` | `pm-law-outbound/law-outbound-approval-questions/agent.json` |
| Overseas Project Bid Risk Questions (海外项目投标风险问题清单) | `pm-law-construction` | `pm-law-construction/law-overseas-bid-risk-questions/agent.json` |
| Particular Conditions Comparison (专用条款对照) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-particular-conditions-comparison/agent.json` |
| Payment Certificate and Retention Tracker (付款证书与保留金台账) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-payment-certificate-tracker/agent.json` |
| Pitch and Credentials Tailoring (投标与业绩材料定制) | `pm-law-practice` | `pm-law-practice/law-pitch-tailoring/agent.json` |
| Procedural Timetable Builder (程序时间表) | `pm-law-arbitration` | `pm-law-arbitration/law-procedural-timetable-builder/agent.json` |
| Quantum Claim Schedule (索赔金额明细表) | `pm-law-construction-disputes` | `pm-law-construction-disputes/law-quantum-claim-schedule/agent.json` |
| Regional Counsel Question Pack (分区域境外律师问题包) | `pm-law-chinese-clients` | `pm-law-chinese-clients/law-regional-counsel-question-pack/agent.json` |
| Legal Research Memo for Trainees (法律研究备忘录) | `pm-law-practice` | `pm-law-practice/law-research-memo/agent.json` |
| Sanctions and Export Control Screening Questions (制裁与出口管制筛查问题) | `pm-law-outbound` | `pm-law-outbound/law-sanctions-screening-questions/agent.json` |
| Settlement Options Paper (和解方案分析) | `pm-law-construction-disputes` | `pm-law-construction-disputes/law-settlement-options-paper/agent.json` |
| Internal Approval Paper for a State-Owned Client (国企内部决策汇报材料) | `pm-law-chinese-clients` | `pm-law-chinese-clients/law-soe-approval-paper/agent.json` |
| Share Purchase and Shareholders' Agreement Issues List (股权收购与股东协议问题清单) | `pm-law-investment` | `pm-law-investment/law-spa-sha-issues-list/agent.json` |
| Subcontract Back-to-Back Check (分包合同背靠背检查) | `pm-law-construction-advisory` | `pm-law-construction-advisory/law-subcontract-back-to-back-check/agent.json` |
| Termination Notice Check (解除合同通知核查) | `pm-law-construction-disputes` | `pm-law-construction-disputes/law-termination-notice-check/agent.json` |
| Time Narrative Cleaner (工时记录整理) | `pm-law-practice` | `pm-law-practice/law-time-narrative-cleaner/agent.json` |
| Legal Translation Review (法律翻译审校) | `pm-law-bilingual` | `pm-law-bilingual/law-translation-review/agent.json` |
| Variation and Change Order Log (变更指令台账) | `pm-law-construction` | `pm-law-construction/law-variation-log/agent.json` |
| Bilingual Witness Interview Guide (证人访谈提纲) | `pm-law-arbitration` | `pm-law-arbitration/law-witness-interview-guide/agent.json` |
| Layoff Announcement | `pm-layoff` | `pm-layoff/layoff-announcement/agent.json` |
| Layoff Communication | `pm-crisis` | `pm-crisis/layoff-communication/agent.json` |
| Layoff Financial Triage | `pm-layoff` | `pm-layoff/layoff-financial-triage/agent.json` |
| Layoff: First 72 Hours | `pm-career` | `pm-career/layoff-first-72-hours/agent.json` |
| Laytime Statement Check | `pm-maritime` | `pm-maritime/laytime-statement-check/agent.json` |
| Learn-Anything Roadmap | `pm-learning` | `pm-learning/learn-anything-roadmap/agent.json` |
| Learn From a Project | `pm-learning` | `pm-learning/learn-from-a-project/agent.json` |
| Learner Re-engagement Plan | `pm-learning-growth` | `pm-learning-growth/learner-reengagement-plan/agent.json` |
| Learning Outcome Spec | `pm-learning-product` | `pm-learning-product/learning-outcome-spec/agent.json` |
| Lease Decoder | `pm-decoders` | `pm-decoders/lease-decoder/agent.json` |
| Legacy Letter | `other` | `other/legacy-letter/agent.json` |
| Legal Brief | `pm-legal` | `pm-legal/legal-brief/agent.json` |
| Lemon Law Check | `pm-legal` | `pm-legal/lemon-law-check/agent.json` |
| Lending Risk Brief | `pm-banking` | `pm-banking/lending-risk-brief/agent.json` |
| Lesson Difficulty Calibration | `pm-learning-product` | `pm-learning-product/lesson-difficulty-calibration/agent.json` |
| Lesson Plan | `pm-education` | `pm-education/lesson-plan/agent.json` |
| Lesson Plan Builder | `pm-teaching` | `pm-teaching/lesson-plan-builder/agent.json` |
| Level Design Brief | `pm-gamedev` | `pm-gamedev/level-design-brief/agent.json` |
| Licence and Notice Auditor | `pm-oss-launch` | `pm-oss-launch/licence-notice-auditor/agent.json` |
| Life Premortem | `other` | `other/life-premortem/agent.json` |
| Lifecycle / CRM Plan | `pm-growth` | `pm-growth/lifecycle-crm-plan/agent.json` |
| LinkedIn Profile | `pm-personal` | `pm-personal/linkedin-profile/agent.json` |
| Listener Survey And Sponsor Package | `pm-podcasters` | `pm-podcasters/listener-survey-and-sponsor-package/agent.json` |
| Literature Review | `pm-research` | `pm-research/literature-review/agent.json` |
| Literature Review Builder | `pm-students` | `pm-students/literature-review-builder/agent.json` |
| Live Competitor Capture | `pm-fieldwork` | `pm-fieldwork/live-competitor-capture/agent.json` |
| Live Page Teardown | `pm-muse` | `pm-muse/live-page-teardown/agent.json` |
| Live Translate Brief | `pm-agent-apps` | `pm-agent-apps/live-translate-brief/agent.json` |
| Livestream Sales Script (直播带货) | `pm-zh-content` | `pm-zh-content/livestream-sales-script/agent.json` |
| LLM Cost & Latency Budget | `pm-ai` | `pm-ai/llm-cost-latency-budget/agent.json` |
| LLM Guardrails Spec | `pm-ai` | `pm-ai/llm-guardrails-spec/agent.json` |
| Load Testing Plan | `pm-engineering` | `pm-engineering/load-testing-plan/agent.json` |
| Loan Agreement Checklist | `pm-libraries-museums` | `pm-libraries-museums/loan-agreement-checklist/agent.json` |
| Loan Covenant Review | `pm-banking` | `pm-banking/loan-covenant-review/agent.json` |
| Loan Decoder | `pm-decoders` | `pm-decoders/loan-decoder/agent.json` |
| Local Dev Setup | `pm-engineering` | `pm-engineering/local-dev-setup/agent.json` |
| Local Listing Profile Copy | `pm-local-services` | `pm-local-services/local-listing-profile-copy/agent.json` |
| Localization Brief | `pm-localization` | `pm-localization/localization-brief/agent.json` |
| Location Recce Report | `pm-photo-film` | `pm-photo-film/location-recce-report/agent.json` |
| Logistics Incident Report | `pm-supplychain` | `pm-supplychain/logistics-incident-report/agent.json` |
| Long-Distance Relationship Plan | `pm-family` | `pm-family/long-distance-relationship-plan/agent.json` |
| Long-Running Task Plan | `pm-method` | `pm-method/long-running-task-plan/agent.json` |
| Long Task Handoff | `pm-agent-apps` | `pm-agent-apps/long-task-handoff/agent.json` |
| Long-Term Care Options | `pm-caregiving` | `pm-caregiving/long-term-care-options/agent.json` |
| Lost Documents Replacement | `pm-emergency` | `pm-emergency/lost-documents-replacement/agent.json` |
| Love-Letter Helper | `pm-family` | `pm-family/love-letter-helper/agent.json` |
| Lower My Bill | `pm-money` | `pm-money/lower-my-bill/agent.json` |
| Machiavelli Counsel | `pm-dead-mentors` | `pm-dead-mentors/machiavelli-counsel/agent.json` |
| Maintainer Triage | `pm-maintainer` | `pm-maintainer/maintainer-triage/agent.json` |
| Make Friends as an Adult | `other` | `other/make-friends-as-an-adult/agent.json` |
| Make Me a | `pm-focus` | `pm-focus/make-me-a-skill/agent.json` |
| Malaysia EPF Explainer (KWSP) | `pm-sea` | `pm-sea/malaysia-epf-explainer/agent.json` |
| Manager First 90 Days | `pm-people` | `pm-people/manager-first-90-days/agent.json` |
| Managing Up | `pm-comms` | `pm-comms/managing-up/agent.json` |
| Marine Incident Report | `pm-maritime` | `pm-maritime/marine-incident-report/agent.json` |
| Market Rollout Gate | `pm-agent-product` | `pm-agent-product/market-rollout-gate/agent.json` |
| Market Stall Pricing | `pm-sidehustle` | `pm-sidehustle/market-stall-pricing/agent.json` |
| Marketing Funnel Plan | `pm-growth` | `pm-growth/marketing-funnel-plan/agent.json` |
| Marketing Psychology | `pm-growth` | `pm-growth/marketing-psychology/agent.json` |
| Marketplace Listing Optimizer | `pm-ecommerce` | `pm-ecommerce/marketplace-listing-optimizer/agent.json` |
| Masking Budget | `pm-neurodivergent` | `pm-neurodivergent/masking-budget/agent.json` |
| Match Review | `pm-sports-coaching` | `pm-sports-coaching/match-review/agent.json` |
| MCP Server Spec | `pm-agentnative` | `pm-agentnative/mcp-server-spec/agent.json` |
| Meal Prep OS | `pm-kitchen` | `pm-kitchen/meal-prep-os/agent.json` |
| Mechanic Quote Decoder | `other` | `other/mechanic-quote-decoder/agent.json` |
| Media Pitch | `pm-gtm` | `pm-gtm/media-pitch/agent.json` |
| Medical-Appointment Advocate | `pm-caregiving` | `pm-caregiving/medical-appointment-advocate/agent.json` |
| Medical Bill Decoder | `pm-decoders` | `pm-decoders/medical-bill-decoder/agent.json` |
| Medical Records Request | `pm-lifeadmin` | `pm-lifeadmin/medical-records-request/agent.json` |
| Medication-Management System | `pm-caregiving` | `pm-caregiving/medication-management-system/agent.json` |
| Medication Therapy Review | `pm-pharmacy` | `pm-pharmacy/medication-therapy-review/agent.json` |
| Meeting Action Extractor | `pm-essentials` | `pm-essentials/meeting-action-extractor/agent.json` |
| Meeting Cost Meter | `pm-cowork` | `pm-cowork/meeting-cost-meter/agent.json` |
| Meeting Notes | `pm-essentials` | `pm-essentials/meeting-notes/agent.json` |
| Meeting Prep (Live) | `pm-cowork-live` | `pm-cowork-live/meeting-prep-live/agent.json` |
| Meeting Prep Pack | `pm-cowork` | `pm-cowork/meeting-prep-pack/agent.json` |
| Meeting Room Etiquette | `pm-cowork` | `pm-cowork/meeting-room-etiquette/agent.json` |
| Meltdown Map | `pm-neurodivergent` | `pm-neurodivergent/meltdown-map/agent.json` |
| Member Retention Plan | `pm-fitness` | `pm-fitness/member-retention-plan/agent.json` |
| Memoir Story Capture | `pm-writers` | `pm-writers/memoir-story-capture/agent.json` |
| Memory-File Maintenance | `pm-ai-native` | `pm-ai-native/memory-file-maintenance/agent.json` |
| Menu Cost Engineer | `pm-hospitality` | `pm-hospitality/menu-cost-engineer/agent.json` |
| Message for the Moment | `pm-comms` | `pm-comms/message-for-the-moment/agent.json` |
| Messaging Framework | `pm-growth` | `pm-growth/messaging-framework/agent.json` |
| Metric Gaslighting Detector | `pm-warroom` | `pm-warroom/metric-gaslighting-detector/agent.json` |
| Metric Semantic Layer | `pm-dataeng` | `pm-dataeng/metric-semantic-layer/agent.json` |
| Metric Tree Builder | `pm-data` | `pm-data/metric-tree-builder/agent.json` |
| Metrics Framework | `pm-data` | `pm-data/metrics-framework/agent.json` |
| Micro Retirement Planner | `pm-newgen` | `pm-newgen/micro-retirement-planner/agent.json` |
| Microcopy Writer | `pm-uxwriting` | `pm-uxwriting/microcopy-writer/agent.json` |
| Microloan Comparison | `pm-money` | `pm-money/microloan-comparison/agent.json` |
| Microservices Decomposition | `pm-engineering` | `pm-engineering/microservices-decomposition/agent.json` |
| Migration Day Runbook | `pm-cowork` | `pm-cowork/migration-day-runbook/agent.json` |
| Mind Map | `pm-visuals` | `pm-visuals/mind-map/agent.json` |
| Ml Experiment Writeup | `pm-ml-engineering` | `pm-ml-engineering/ml-experiment-writeup/agent.json` |
| Ml Reproducibility Checklist | `pm-ml-engineering` | `pm-ml-engineering/ml-reproducibility-checklist/agent.json` |
| 澳門新來人士事務清單 (Macau Newcomer Admin Questions) | `pm-greater-china` | `pm-greater-china/mo-newcomer-admin-questions/agent.json` |
| Mobile Crash Triage | `pm-mobile-dev` | `pm-mobile-dev/mobile-crash-triage/agent.json` |
| Model Card | `pm-ai` | `pm-ai/model-card/agent.json` |
| Model Migration Plan | `pm-agentops` | `pm-agentops/model-migration-plan/agent.json` |
| Model Prompt Pack | `pm-3d-explorer` | `pm-3d-explorer/model-prompt-pack/agent.json` |
| Model Selection Advisor | `pm-ai` | `pm-ai/model-selection-advisor/agent.json` |
| Momentum Map | `pm-focus` | `pm-focus/momentum-map/agent.json` |
| Money Mindset Reset | `pm-wealth` | `pm-wealth/money-mindset-reset/agent.json` |
| Money Priorities Order | `pm-money` | `pm-money/money-priorities-order/agent.json` |
| Monitoring Setup Guide | `pm-engineering` | `pm-engineering/monitoring-setup-guide/agent.json` |
| Morning Brief Designer | `pm-duet` | `pm-duet/morning-brief-designer/agent.json` |
| Morning Intelligence | `pm-operations` | `pm-operations/morning-intelligence/agent.json` |
| Moving Company Estimate Decoder | `pm-decoders` | `pm-decoders/moving-company-estimate-decoder/agent.json` |
| Moving House Checklist | `pm-lifeadmin` | `pm-lifeadmin/moving-house-checklist/agent.json` |
| Moving-Quote Decoder | `pm-lifeadmin` | `pm-lifeadmin/moving-quote-decoder/agent.json` |
| Multi Agency Meeting Minutes | `pm-social-work` | `pm-social-work/multi-agency-meeting-minutes/agent.json` |
| Multi-Source Signal Synthesiser | `pm-advanced` | `pm-advanced/multi-source-signal-synthesiser/agent.json` |
| Muse Connector Brief | `pm-muse` | `pm-muse/muse-connector-brief/agent.json` |
| Declaración Anual Prep (Mexico) | `pm-latam` | `pm-latam/mx-declaracion-anual-prep/agent.json` |
| Finiquito y Liquidación (Mexico) | `pm-latam` | `pm-latam/mx-finiquito-liquidacion/agent.json` |
| My Energy Map | `pm-focus` | `pm-focus/my-energy-map/agent.json` |
| My Failure Museum | `pm-focus` | `pm-focus/my-failure-museum/agent.json` |
| Name Change Navigator | `pm-identity` | `pm-identity/name-change-navigator/agent.json` |
| Name What I'm Feeling | `pm-focus` | `pm-focus/name-what-im-feeling/agent.json` |
| NDA Analyser | `pm-legal` | `pm-legal/nda-analyser/agent.json` |
| Neighbor-Dispute Resolver | `pm-lifeadmin` | `pm-lifeadmin/neighbor-dispute-resolver/agent.json` |
| Net Worth Statement | `pm-money` | `pm-money/net-worth-statement/agent.json` |
| Network Maintenance Change Request | `pm-telecoms` | `pm-telecoms/network-maintenance-change-request/agent.json` |
| Networking for Introverts | `other` | `other/networking-for-introverts/agent.json` |
| Networking Outreach | `pm-career` | `pm-career/networking-outreach/agent.json` |
| New-Baby Logistics | `pm-family` | `pm-family/new-baby-logistics/agent.json` |
| New Manager: First 90 Days | `pm-career` | `pm-career/new-manager-first-90-days/agent.json` |
| New Parent Logistics | `pm-lifeadmin` | `pm-lifeadmin/new-parent-logistics/agent.json` |
| Newcomer School Enrolment | `pm-newcomer` | `pm-newcomer/newcomer-school-enrolment/agent.json` |
| Newcomer Welcome Pack | `pm-faith-community` | `pm-faith-community/newcomer-welcome-pack/agent.json` |
| Newsletter Digest Brief | `pm-cowork` | `pm-cowork/newsletter-digest-brief/agent.json` |
| Newsletter Writer | `pm-creator` | `pm-creator/newsletter-writer/agent.json` |
| Next-day recheck | `other` | `other/next-day-recheck/agent.json` |
| Nigerian Payslip Decoder | `pm-africa` | `pm-africa/ng-payslip-decoder/agent.json` |
| Nigerian Pension RSA Guide | `pm-africa` | `pm-africa/ng-pension-rsa-guide/agent.json` |
| No Nav Soknad Prep | `pm-nordics` | `pm-nordics/no-nav-soknad-prep/agent.json` |
| No Skattemelding Check | `pm-nordics` | `pm-nordics/no-skattemelding-check/agent.json` |
| Non Conformance Report Draft | `pm-manufacturing` | `pm-manufacturing/non-conformance-report-draft/agent.json` |
| Nonfiction Book Proposal | `pm-authors` | `pm-authors/nonfiction-book-proposal/agent.json` |
| Nordic Move In Registration Checklist | `pm-nordics` | `pm-nordics/nordic-move-in-registration-checklist/agent.json` |
| Note-Taking System | `pm-learning` | `pm-learning/note-taking-system/agent.json` |
| NotebookLM Connector | `pm-cross` | `pm-cross/notebooklm-connector/agent.json` |
| Notes Humanizer | `pm-writers` | `pm-writers/notes-humanizer/agent.json` |
| Notify Everyone of a Death | `pm-grief` | `pm-grief/notify-everyone-of-a-death/agent.json` |
| Notion DB Hygiene (Live) | `pm-cowork-live` | `pm-cowork-live/notion-db-hygiene/agent.json` |
| Novel Synopsis Writer | `pm-authors` | `pm-authors/novel-synopsis-writer/agent.json` |
| NT Translator | `pm-neurodivergent` | `pm-neurodivergent/nt-translator/agent.json` |
| Number Porting Dispute Response | `pm-telecoms` | `pm-telecoms/number-porting-dispute-response/agent.json` |
| Nursing Care Plan | `pm-nursing` | `pm-nursing/nursing-care-plan/agent.json` |
| Nursing Family Update | `pm-nursing` | `pm-nursing/nursing-family-update/agent.json` |
| Nursing Incident Report | `pm-nursing` | `pm-nursing/nursing-incident-report/agent.json` |
| Nursing Shift Handover | `pm-nursing` | `pm-nursing/nursing-shift-handover/agent.json` |
| Nz Ird Income Tax Check | `pm-anz` | `pm-anz/nz-ird-income-tax-check/agent.json` |
| Nz Personal Grievance Prep | `pm-anz` | `pm-anz/nz-personal-grievance-prep/agent.json` |
| Nz Tenancy Tribunal Prep | `pm-anz` | `pm-anz/nz-tenancy-tribunal-prep/agent.json` |
| Object Condition Report | `pm-libraries-museums` | `pm-libraries-museums/object-condition-report/agent.json` |
| Oee Loss Breakdown | `pm-manufacturing` | `pm-manufacturing/oee-loss-breakdown/agent.json` |
| Offer Comparison | `pm-calculators` | `pm-calculators/offer-comparison/agent.json` |
| Offer Letter | `pm-recruiting` | `pm-recruiting/offer-letter/agent.json` |
| Office Hours Design | `pm-cowork` | `pm-cowork/office-hours-design/agent.json` |
| Office Move Runbook | `pm-cowork` | `pm-cowork/office-move-runbook/agent.json` |
| Offline Online Gap Investigation | `pm-ml-engineering` | `pm-ml-engineering/offline-online-gap-investigation/agent.json` |
| Offline Sync Behaviour Spec | `pm-mobile-dev` | `pm-mobile-dev/offline-sync-behaviour-spec/agent.json` |
| Offsite Planner | `pm-cowork` | `pm-cowork/offsite-planner/agent.json` |
| OKR Builder | `pm-planning` | `pm-planning/okr-builder/agent.json` |
| Onboarding Buddy Plan | `pm-cowork` | `pm-cowork/onboarding-buddy-plan/agent.json` |
| Onboarding Copy | `pm-uxwriting` | `pm-uxwriting/onboarding-copy/agent.json` |
| Onboarding Experiment Plan | `pm-learning-growth` | `pm-learning-growth/onboarding-experiment-plan/agent.json` |
| Onboarding Plan | `pm-hr` | `pm-hr/onboarding-plan/agent.json` |
| On-Call Handoff | `pm-engineering` | `pm-engineering/oncall-handoff/agent.json` |
| On-Call Runbook | `pm-engineering` | `pm-engineering/oncall-runbook/agent.json` |
| One Hard Truth | `pm-focus` | `pm-focus/one-hard-truth/agent.json` |
| One-on-One Prep | `pm-career` | `pm-career/one-on-one-prep/agent.json` |
| One-Pager | `pm-personal` | `pm-personal/one-pager/agent.json` |
| Open House Plan | `pm-realestate` | `pm-realestate/open-house-plan/agent.json` |
| Opposing Counsel | `pm-simulators` | `pm-simulators/opposing-counsel/agent.json` |
| Oral History Kit | `pm-family` | `pm-family/oral-history-kit/agent.json` |
| Org Chart | `pm-visuals` | `pm-visuals/org-chart/agent.json` |
| Os Version Support Decision | `pm-mobile-dev` | `pm-mobile-dev/os-version-support-decision/agent.json` |
| Out Of Office Designer | `pm-cowork` | `pm-cowork/out-of-office-designer/agent.json` |
| Outcome Tracker | `pm-autopilot` | `pm-autopilot/outcome-tracker/agent.json` |
| Outline Before Prose | `pm-cowork` | `pm-cowork/outline-before-prose/agent.json` |
| Outpatient Clinic Letter | `pm-doctors` | `pm-doctors/outpatient-clinic-letter/agent.json` |
| Outreach Message | `pm-jobsearch` | `pm-jobsearch/outreach-message/agent.json` |
| Oversharing Audit | `pm-digital-safety` | `pm-digital-safety/oversharing-audit/agent.json` |
| Overwhelm Triage | `pm-focus` | `pm-focus/overwhelm-triage/agent.json` |
| Package Health | `pm-live` | `pm-live/package-health/agent.json` |
| Paid Acquisition Plan | `pm-growth` | `pm-growth/paid-acquisition-plan/agent.json` |
| Panel of Experts | `pm-thinking` | `pm-thinking/panel-of-experts/agent.json` |
| Parallel Agent Brief | `pm-agent-apps` | `pm-agent-apps/parallel-agent-brief/agent.json` |
| Parallel quiz forms | `other` | `other/parallel-quiz-forms/agent.json` |
| Parent Communication | `pm-education` | `pm-education/parent-communication/agent.json` |
| Parent Conference Prep | `pm-teaching` | `pm-teaching/parent-conference-prep/agent.json` |
| Parent Teacher Conference Prep | `pm-parents` | `pm-parents/parent-teacher-conference-prep/agent.json` |
| Partnership Proposal | `pm-sales` | `pm-sales/partnership-proposal/agent.json` |
| Passive-Income Reality Check | `pm-wealth` | `pm-wealth/passive-income-reality-check/agent.json` |
| Password & 2FA Setup | `pm-digital-safety` | `pm-digital-safety/password-and-2fa-setup/agent.json` |
| Past Paper Marker | `pm-students` | `pm-students/past-paper-marker/agent.json` |
| Pastoral Visit Notes | `pm-faith-community` | `pm-faith-community/pastoral-visit-notes/agent.json` |
| Patient Communication | `pm-research` | `pm-research/patient-communication/agent.json` |
| Patient Education Explainer | `pm-physio` | `pm-physio/patient-education-explainer/agent.json` |
| Patient Results Letter | `pm-doctors` | `pm-doctors/patient-results-letter/agent.json` |
| Pay Stub Decoder | `pm-decoders` | `pm-decoders/pay-stub-decoder/agent.json` |
| Payroll Eve Check | `pm-duet` | `pm-duet/payroll-eve-check/agent.json` |
| Paywall Optimization | `pm-growth` | `pm-growth/paywall-optimization/agent.json` |
| Penetration Test Report | `pm-security` | `pm-security/pentest-report/agent.json` |
| Performance Budget | `pm-engineering` | `pm-engineering/performance-budget/agent.json` |
| Performance Regression Writeup | `pm-mobile-dev` | `pm-mobile-dev/performance-regression-writeup/agent.json` |
| Performance Review | `pm-people` | `pm-people/performance-review/agent.json` |
| Perimenopause Navigator | `pm-invisible-illness` | `pm-invisible-illness/perimenopause-navigator/agent.json` |
| Permission Request Rationale | `pm-mobile-dev` | `pm-mobile-dev/permission-request-rationale/agent.json` |
| Permit Navigator | `pm-civic` | `pm-civic/permit-navigator/agent.json` |
| Personal Bio | `pm-personal` | `pm-personal/personal-bio/agent.json` |
| Personal Board of Directors | `pm-personal` | `pm-personal/personal-board-of-directors/agent.json` |
| Personal Operating Manual | `pm-focus` | `pm-focus/personal-operating-manual/agent.json` |
| Personal Statement | `pm-students` | `pm-students/personal-statement/agent.json` |
| Personal WIP Limits | `pm-cowork` | `pm-cowork/personal-wip-limits/agent.json` |
| Persuasion Brief | `pm-comms` | `pm-comms/persuasion-brief/agent.json` |
| Pharmacy Counselling Script | `pm-pharmacy` | `pm-pharmacy/pharmacy-counselling-script/agent.json` |
| Phased Rollout Plan | `pm-mobile-dev` | `pm-mobile-dev/phased-rollout-plan/agent.json` |
| PhD Supervisor Update | `pm-phd` | `pm-phd/phd-supervisor-update/agent.json` |
| Phishing Triage | `pm-digital-safety` | `pm-digital-safety/phishing-triage/agent.json` |
| Photo Library Rescue | `pm-cowork` | `pm-cowork/photo-library-rescue/agent.json` |
| Photo Shot List | `pm-photo-film` | `pm-photo-film/photo-shot-list/agent.json` |
| Photography Quote And Licence | `pm-photo-film` | `pm-photo-film/photography-quote-and-licence/agent.json` |
| Physiotherapy Discharge Summary | `pm-physio` | `pm-physio/physio-discharge-summary/agent.json` |
| Physiotherapy Initial Assessment | `pm-physio` | `pm-physio/physio-initial-assessment/agent.json` |
| Physiotherapy Progress Note | `pm-physio` | `pm-physio/physio-progress-note/agent.json` |
| PIP Responder | `pm-career` | `pm-career/pip-responder/agent.json` |
| PIP Writer | `pm-people` | `pm-people/pip-writer/agent.json` |
| PIPL and GDPR Crosswalk | `pm-chuhai` | `pm-chuhai/pipl-gdpr-crosswalk/agent.json` |
| Pitch Vs Teach | `pm-cowork` | `pm-cowork/pitch-vs-teach/agent.json` |
| Pivot Analysis Planner | `pm-cowork` | `pm-cowork/pivot-analysis-planner/agent.json` |
| Pixel GIF Maker | `pm-top-50` | `pm-top-50/pixel-gif-maker/agent.json` |
| Placement Test Design | `pm-learning-product` | `pm-learning-product/placement-test-design/agent.json` |
| Plain Language Care Plan | `pm-social-work` | `pm-social-work/plain-language-care-plan/agent.json` |
| Plain Language Rewrite | `pm-cowork` | `pm-cowork/plain-language-rewrite/agent.json` |
| Plan Change Notification | `pm-telecoms` | `pm-telecoms/plan-change-notification/agent.json` |
| Plan My Day | `pm-rituals` | `pm-rituals/plan-my-day/agent.json` |
| Planned Works Notification | `pm-energy-utilities` | `pm-energy-utilities/planned-works-notification/agent.json` |
| Planning Application Statement | `pm-architecture` | `pm-architecture/planning-application-statement/agent.json` |
| Player Patch Notes | `pm-gamedev` | `pm-gamedev/player-patch-notes/agent.json` |
| Playtest Findings Synthesis | `pm-gamedev` | `pm-gamedev/playtest-findings-synthesis/agent.json` |
| Playtest Plan | `pm-gamedev` | `pm-gamedev/playtest-plan/agent.json` |
| Playwright CLI (pointer) | `pm-design-taste` | `pm-design-taste/playwright-cli-pointer/agent.json` |
| PM Weekly Review | `pm-rituals` | `pm-rituals/pm-weekly-review/agent.json` |
| Podcast Edit Notes | `pm-podcasters` | `pm-podcasters/podcast-edit-notes/agent.json` |
| Podcast Episode Outline | `pm-podcasters` | `pm-podcasters/podcast-episode-outline/agent.json` |
| Podcast Guest Pitch | `pm-podcasters` | `pm-podcasters/podcast-guest-pitch/agent.json` |
| Podcast Guest Prep Brief | `pm-podcasters` | `pm-podcasters/podcast-guest-prep-brief/agent.json` |
| Podcast Season Plan | `pm-podcasters` | `pm-podcasters/podcast-season-plan/agent.json` |
| Podcast Show Concept | `pm-podcasters` | `pm-podcasters/podcast-show-concept/agent.json` |
| Podcast Show Notes | `pm-video` | `pm-video/podcast-show-notes/agent.json` |
| Podcast Trailer Script | `pm-podcasters` | `pm-podcasters/podcast-trailer-script/agent.json` |
| Poke Holes In This | `pm-thinking` | `pm-thinking/poke-holes-in-this/agent.json` |
| Policy Drafter | `pm-cowork` | `pm-cowork/policy-drafter/agent.json` |
| Policy Memo | `pm-gov` | `pm-gov/policy-memo/agent.json` |
| Policy Renewal Review | `pm-insurance` | `pm-insurance/policy-renewal-review/agent.json` |
| Port Call Brief | `pm-maritime` | `pm-maritime/port-call-brief/agent.json` |
| Portfolio Page | `pm-personal` | `pm-personal/portfolio-page/agent.json` |
| Portfolio Review | `pm-investor` | `pm-investor/portfolio-review/agent.json` |
| Post-Event Debrief | `pm-events` | `pm-events/post-event-debrief/agent.json` |
| Post Production Handover | `pm-photo-film` | `pm-photo-film/post-production-handover/agent.json` |
| Posture Reset Plan | `pm-wellbeing` | `pm-wellbeing/posture-reset-plan/agent.json` |
| Power of Attorney Explainer | `pm-legal` | `pm-legal/power-of-attorney-explainer/agent.json` |
| Power Outage Plan | `pm-emergency` | `pm-emergency/power-outage-plan/agent.json` |
| Power Purchase Agreement Decoder | `pm-energy-utilities` | `pm-energy-utilities/power-purchase-agreement-decoder/agent.json` |
| PPTX Slide Auditor | `pm-delivery` | `pm-delivery/pptx-slide-auditor/agent.json` |
| PR Crisis Response | `pm-crisis` | `pm-crisis/pr-crisis-response/agent.json` |
| PR Description | `pm-craft` | `pm-craft/pr-description/agent.json` |
| PR Description (Live) | `pm-cowork-live` | `pm-cowork-live/pr-description-live/agent.json` |
| PR Description Writer | `pm-engineering` | `pm-engineering/pr-description-writer/agent.json` |
| PRD Template | `pm-essentials` | `pm-essentials/prd-template/agent.json` |
| Pre-Mortem Panel | `pm-thinking` | `pm-thinking/pre-mortem-panel/agent.json` |
| Premortem Assassin | `pm-warroom` | `pm-warroom/premortem-assassin/agent.json` |
| Prepare For Duet | `pm-duet` | `pm-duet/prepare-for-duet/agent.json` |
| Prepare For Muse | `pm-muse` | `pm-muse/prepare-for-muse/agent.json` |
| Prescription Cost Navigator | `pm-lifeadmin` | `pm-lifeadmin/prescription-cost-navigator/agent.json` |
| Declining to Dispense | `pm-pharmacy` | `pm-pharmacy/prescription-refusal-to-fill/agent.json` |
| Presenter Notes | `pm-cowork` | `pm-cowork/presenter-notes/agent.json` |
| Press Kit EPK | `pm-musician` | `pm-musician/press-kit-epk/agent.json` |
| Press Release | `pm-cross` | `pm-cross/press-release/agent.json` |
| Price Increase Announcement | `pm-pmm` | `pm-pmm/price-increase-announcement/agent.json` |
| Price-Match Request | `pm-money` | `pm-money/price-match-request/agent.json` |
| Pricing Calculator | `pm-calculators` | `pm-calculators/pricing-calculator/agent.json` |
| Pricing Page Copy | `pm-pmm` | `pm-pmm/pricing-page-copy/agent.json` |
| Pricing Sensitivity Model (Van Westendorp) | `pm-calculators` | `pm-calculators/pricing-sensitivity-model/agent.json` |
| Pricing Strategy | `pm-planning` | `pm-planning/pricing-strategy/agent.json` |
| Pricing Your Services | `pm-freelance` | `pm-freelance/pricing-your-services/agent.json` |
| Prior Authorization Letter | `pm-health` | `pm-health/prior-authorization-letter/agent.json` |
| Privacy Policy Drafter | `pm-legal` | `pm-legal/privacy-policy-drafter/agent.json` |
| Process Documentation | `pm-operations` | `pm-operations/process-documentation/agent.json` |
| Procurement Tracker | `pm-interior-design` | `pm-interior-design/procurement-tracker/agent.json` |
| Product Description | `pm-ecommerce` | `pm-ecommerce/product-description/agent.json` |
| Product Health Analysis | `pm-analytics` | `pm-analytics/product-health-analysis/agent.json` |
| Product Knowledge Graph | `pm-fieldwork` | `pm-fieldwork/product-knowledge-graph/agent.json` |
| Product Launch Checklist | `pm-delivery` | `pm-delivery/product-launch-checklist/agent.json` |
| Product Naming | `pm-uxwriting` | `pm-uxwriting/product-naming/agent.json` |
| Product Positioning Doc | `pm-gtm` | `pm-gtm/product-positioning-doc/agent.json` |
| Product-Recall Check | `pm-lifeadmin` | `pm-lifeadmin/product-recall-check/agent.json` |
| Production Budget Top Sheet | `pm-photo-film` | `pm-photo-film/production-budget-top-sheet/agent.json` |
| Production Shift Handover | `pm-manufacturing` | `pm-manufacturing/production-shift-handover/agent.json` |
| Professional Brain | `pm-cross` | `pm-cross/professional-brain/agent.json` |
| Professional Translator | `pm-localization` | `pm-localization/professional-translator/agent.json` |
| Profit to Cash Walk | `pm-investing-literacy` | `pm-investing-literacy/profit-to-cash-walk/agent.json` |
| Programmatic SEO | `pm-growth` | `pm-growth/programmatic-seo/agent.json` |
| Project Status Report | `pm-operations` | `pm-operations/project-status-report/agent.json` |
| Promoter Draft | `pm-skill-promoter` | `pm-skill-promoter/promoter-draft/agent.json` |
| Promoter Publish | `pm-skill-promoter` | `pm-skill-promoter/promoter-publish/agent.json` |
| Promoter Scan | `pm-skill-promoter` | `pm-skill-promoter/promoter-scan/agent.json` |
| Promoter Test | `pm-skill-promoter` | `pm-skill-promoter/promoter-test/agent.json` |
| Promotion Packet | `pm-career` | `pm-career/promotion-packet/agent.json` |
| Promotion Plan | `pm-ecommerce` | `pm-ecommerce/promotion-plan/agent.json` |
| Prompt Debugging | `pm-ai-native` | `pm-ai-native/prompt-debugging/agent.json` |
| Prompt-Library Builder | `pm-ai-native` | `pm-ai-native/prompt-library-builder/agent.json` |
| Prompt Optimizer | `pm-ai` | `pm-ai/prompt-optimizer/agent.json` |
| Prompt Regression Suite | `pm-agentops` | `pm-agentops/prompt-regression-suite/agent.json` |
| Property Investment Analysis | `pm-realestate` | `pm-realestate/property-investment-analysis/agent.json` |
| Property Listing | `pm-realestate` | `pm-realestate/property-listing/agent.json` |
| Property Offer Letter | `pm-realestate` | `pm-realestate/property-offer-letter/agent.json` |
| Property Tax Appeal | `pm-legal` | `pm-legal/property-tax-appeal/agent.json` |
| Proposal Skeleton | `pm-cowork` | `pm-cowork/proposal-skeleton/agent.json` |
| Proposal Writer | `pm-sales` | `pm-sales/proposal-writer/agent.json` |
| Pt Client Intake Summary | `pm-fitness` | `pm-fitness/pt-client-intake-summary/agent.json` |
| Pt Pricing And Packages | `pm-fitness` | `pm-fitness/pt-pricing-and-packages/agent.json` |
| Pt Session Plan | `pm-fitness` | `pm-fitness/pt-session-plan/agent.json` |
| Public Comment | `pm-gov` | `pm-gov/public-comment/agent.json` |
| Public Holidays | `pm-live` | `pm-live/public-holidays/agent.json` |
| Public Programme Plan | `pm-libraries-museums` | `pm-libraries-museums/public-programme-plan/agent.json` |
| Public-Speaking Prep | `pm-comms` | `pm-comms/public-speaking-prep/agent.json` |
| Punch List Builder | `pm-construction` | `pm-construction/punch-list-builder/agent.json` |
| Purchase Approval Check | `pm-muse` | `pm-muse/purchase-approval-check/agent.json` |
| Purchase Justification | `pm-cowork` | `pm-cowork/purchase-justification/agent.json` |
| Push Notification Strategy | `pm-mobile-dev` | `pm-mobile-dev/push-notification-strategy/agent.json` |
| QA Handoff Package | `pm-qa` | `pm-qa/qa-handoff-package/agent.json` |
| QA Release Sign-off | `pm-qa` | `pm-qa/qa-release-signoff/agent.json` |
| QBR Deck | `pm-cs` | `pm-cs/qbr-deck/agent.json` |
| Quarterly Tax Rhythm | `pm-sidehustle` | `pm-sidehustle/quarterly-tax-rhythm/agent.json` |
| Quiz Generator | `pm-education` | `pm-education/quiz-generator/agent.json` |
| Quote Card | `pm-visuals` | `pm-visuals/quote-card/agent.json` |
| Rabbit Hole Rescue | `other` | `other/rabbit-hole-rescue/agent.json` |
| RACI Matrix | `pm-operations` | `pm-operations/raci-matrix/agent.json` |
| RAG Architecture Review | `pm-ai` | `pm-ai/rag-architecture-review/agent.json` |
| RAG Design Doc | `pm-ai` | `pm-ai/rag-design-doc/agent.json` |
| Raise vs Jump | `pm-calculators` | `pm-calculators/raise-vs-jump/agent.json` |
| Ranked Climb Coach | `pm-newgen` | `pm-newgen/ranked-climb-coach/agent.json` |
| Ransomware First Response | `pm-digital-safety` | `pm-digital-safety/ransomware-first-response/agent.json` |
| Rate Card | `pm-consulting` | `pm-consulting/rate-card/agent.json` |
| Read the Room | `other` | `other/read-the-room/agent.json` |
| Reading Retention System | `pm-learning` | `pm-learning/reading-retention-system/agent.json` |
| README Benefit Writer | `pm-oss-launch` | `pm-oss-launch/readme-benefit-writer/agent.json` |
| README Writer | `pm-devrel` | `pm-devrel/readme-writer/agent.json` |
| Read-only MCP Wrapper | `pm-oss-launch` | `pm-oss-launch/readonly-mcp-wrapper/agent.json` |
| Receipts Audit | `pm-method` | `pm-method/receipts-audit/agent.json` |
| Reconnect After Time Away | `pm-reentry` | `pm-reentry/reconnect-after-time-away/agent.json` |
| Reconnect With Someone | `other` | `other/reconnect-with-someone/agent.json` |
| Recovery Day Planner | `pm-wellbeing` | `pm-wellbeing/recovery-day-planner/agent.json` |
| Recruiter Outreach | `pm-recruiting` | `pm-recruiting/recruiter-outreach/agent.json` |
| Recruiter Scan Simulator | `pm-cv` | `pm-cv/recruiter-scan-simulator/agent.json` |
| Recurring Meeting Pruner | `pm-cowork` | `pm-cowork/recurring-meeting-pruner/agent.json` |
| Recurring Service Plan Offer | `pm-local-services` | `pm-local-services/recurring-service-plan-offer/agent.json` |
| Red-Team My Plan | `pm-thinking` | `pm-thinking/red-team-my-plan/agent.json` |
| Red-Team Review | `pm-cross` | `pm-cross/red-team-review/agent.json` |
| Redundancy Consultation | `pm-hr` | `pm-hr/redundancy-consultation/agent.json` |
| Refactoring Plan | `pm-craft` | `pm-craft/refactoring-plan/agent.json` |
| Reference Check Script | `pm-recruiting` | `pm-recruiting/reference-check-script/agent.json` |
| Reference Enquiry Reply | `pm-libraries-museums` | `pm-libraries-museums/reference-enquiry-reply/agent.json` |
| Reference Letter | `pm-lifeadmin` | `pm-lifeadmin/reference-letter/agent.json` |
| Reference Request Kit | `pm-layoff` | `pm-layoff/reference-request-kit/agent.json` |
| Referral Program | `pm-growth` | `pm-growth/referral-program/agent.json` |
| Referral Program Design | `pm-growth` | `pm-growth/referral-program-design/agent.json` |
| Referral Request | `pm-cv` | `pm-cv/referral-request/agent.json` |
| Refinance Breakeven | `pm-calculators` | `pm-calculators/refinance-breakeven/agent.json` |
| Regex Builder & Explainer | `pm-engineering` | `pm-engineering/regex-builder/agent.json` |
| Regression Test Plan | `pm-qa` | `pm-qa/regression-test-plan/agent.json` |
| Regret Minimizer | `pm-focus` | `pm-focus/regret-minimizer/agent.json` |
| Regulator Eyes | `pm-simulators` | `pm-simulators/regulator-eyes/agent.json` |
| Regulatory Impact Analysis | `pm-gov` | `pm-gov/regulatory-impact-analysis/agent.json` |
| Regulatory Submission Narrative | `pm-energy-utilities` | `pm-energy-utilities/regulatory-submission-narrative/agent.json` |
| Rehabilitation Programme Design | `pm-physio` | `pm-physio/rehab-programme-design/agent.json` |
| Rejection-Sensitivity Reframe | `pm-focus` | `pm-focus/rejection-sensitivity-reframe/agent.json` |
| Relationship Check-In | `pm-family` | `pm-family/relationship-check-in/agent.json` |
| Release Day Countdown | `pm-musician` | `pm-musician/release-day-countdown/agent.json` |
| Release Form Checklist | `pm-photo-film` | `pm-photo-film/release-form-checklist/agent.json` |
| Relocation Planner | `pm-lifeadmin` | `pm-lifeadmin/relocation-planner/agent.json` |
| Renew or Churn Call | `pm-decisions` | `pm-decisions/renew-or-churn-call/agent.json` |
| Renewal Playbook | `pm-cs` | `pm-cs/renewal-playbook/agent.json` |
| Renovation Scope & Budget | `pm-lifeadmin` | `pm-lifeadmin/renovation-scope-and-budget/agent.json` |
| Rent Increase Response | `pm-renters` | `pm-renters/rent-increase-response/agent.json` |
| Rent vs Buy | `pm-calculators` | `pm-calculators/rent-vs-buy/agent.json` |
| Rental Application | `pm-lifeadmin` | `pm-lifeadmin/rental-application/agent.json` |
| Renting After Disaster Damage | `pm-renters` | `pm-renters/renting-after-disaster-damage/agent.json` |
| Repair After a Fight | `other` | `other/repair-after-a-fight/agent.json` |
| Repair Request Escalation | `pm-renters` | `pm-renters/repair-request-escalation/agent.json` |
| Reply In Their Tone | `pm-cowork` | `pm-cowork/reply-in-their-tone/agent.json` |
| Repo Map | `pm-tokens` | `pm-tokens/repo-map/agent.json` |
| Report A Hazard | `pm-civic` | `pm-civic/report-a-hazard/agent.json` |
| Resale Flip Kit | `pm-newgen` | `pm-newgen/resale-flip-kit/agent.json` |
| Research Protocol | `pm-research` | `pm-research/research-protocol/agent.json` |
| Research Repo Setup | `pm-cowork` | `pm-cowork/research-repo-setup/agent.json` |
| Resignation Letter | `pm-resignation` | `pm-resignation/resignation-letter/agent.json` |
| Respite-Care Plan | `pm-caregiving` | `pm-caregiving/respite-care-plan/agent.json` |
| Resume | `pm-personal` | `pm-personal/resume/agent.json` |
| Retail Shift Handover | `pm-retail-shopfloor` | `pm-retail-shopfloor/retail-shift-handover/agent.json` |
| Retention Analysis | `pm-analytics` | `pm-analytics/retention-analysis/agent.json` |
| Retention Loop Design | `pm-growth` | `pm-growth/retention-loop-design/agent.json` |
| Retention Offer Rules | `pm-telecoms` | `pm-telecoms/retention-offer-rules/agent.json` |
| Retraining And Rollback Policy | `pm-ml-engineering` | `pm-ml-engineering/retraining-and-rollback-policy/agent.json` |
| Retrospective Analysis | `pm-delivery` | `pm-delivery/retro-analysis/agent.json` |
| Return & Refund Policy | `pm-ecommerce` | `pm-ecommerce/return-refund-policy/agent.json` |
| Return-to-Activity Criteria | `pm-physio` | `pm-physio/return-to-activity-criteria/agent.json` |
| Returner CV | `pm-cv` | `pm-cv/returner-cv/agent.json` |
| Review Comments Resolver | `pm-cowork` | `pm-cowork/review-comments-resolver/agent.json` |
| Review Response | `pm-ecommerce` | `pm-ecommerce/review-response/agent.json` |
| Reviewer Rebuttal Letter | `pm-phd` | `pm-phd/reviewer-rebuttal-letter/agent.json` |
| Rewards Optimizer | `pm-money` | `pm-money/rewards-optimizer/agent.json` |
| RFC Writer | `pm-engineering` | `pm-engineering/rfc-writer/agent.json` |
| RFP Response | `pm-procurement` | `pm-procurement/rfp-response/agent.json` |
| RFP Scoring Matrix | `pm-supplychain` | `pm-supplychain/rfp-scoring-matrix/agent.json` |
| RFP Writer | `pm-procurement` | `pm-procurement/rfp-writer/agent.json` |
| RICE + Strategic Alignment | `pm-planning` | `pm-planning/rice-impact-matrix/agent.json` |
| RICE Prioritisation | `pm-planning` | `pm-planning/rice-prioritisation/agent.json` |
| Risk Register | `pm-operations` | `pm-operations/risk-register/agent.json` |
| RMA Failure Analysis | `pm-hardware` | `pm-hardware/rma-failure-analysis/agent.json` |
| Roadmap Narrative | `pm-planning` | `pm-planning/roadmap-narrative/agent.json` |
| Roadmap Presentation | `pm-planning` | `pm-planning/roadmap-presentation/agent.json` |
| ROI Estimator | `pm-calculators` | `pm-calculators/roi-estimator/agent.json` |
| Role Redesign For AI | `pm-aiwork` | `pm-aiwork/role-redesign-for-ai/agent.json` |
| Rollback Plan | `pm-engineering` | `pm-engineering/rollback-plan/agent.json` |
| Room Lighting Brief | `pm-interior-design` | `pm-interior-design/room-lighting-brief/agent.json` |
| Roommate Agreement | `pm-newgen` | `pm-newgen/roommate-agreement/agent.json` |
| RSS Digest | `pm-live` | `pm-live/rss-digest/agent.json` |
| Rubric Builder | `pm-education` | `pm-education/rubric-builder/agent.json` |
| Rules Lawyer | `pm-tabletop` | `pm-tabletop/rules-lawyer/agent.json` |
| Run an Agent Team | `pm-ai-native` | `pm-ai-native/run-an-agent-team/agent.json` |
| Runbook Writer | `pm-engineering` | `pm-engineering/runbook-writer/agent.json` |
| Runway Calculator | `pm-calculators` | `pm-calculators/runway-calculator/agent.json` |
| Runway Monte Carlo | `pm-calculators` | `pm-calculators/runway-monte-carlo/agent.json` |
| Runway Planner | `pm-founders` | `pm-founders/runway-planner/agent.json` |
| SaaS Metrics | `pm-calculators` | `pm-calculators/saas-metrics/agent.json` |
| Safe Online Shopping | `pm-digital-safety` | `pm-digital-safety/safe-online-shopping/agent.json` |
| Safeguarding Role And Record | `pm-faith-community` | `pm-faith-community/safeguarding-role-and-record/agent.json` |
| Safety Netting Advice | `pm-doctors` | `pm-doctors/safety-netting-advice/agent.json` |
| Salary Benchmarking | `pm-career` | `pm-career/salary-benchmarking/agent.json` |
| Salary Negotiation | `pm-career` | `pm-career/salary-negotiation/agent.json` |
| Sales Battlecard | `pm-sales` | `pm-sales/sales-battlecard/agent.json` |
| Sales Demo Script | `pm-pmm` | `pm-pmm/sales-demo-script/agent.json` |
| Sales Enablement Kit | `pm-pmm` | `pm-pmm/sales-enablement-kit/agent.json` |
| Sales Forecasting Model | `pm-sales` | `pm-sales/sales-forecasting-model/agent.json` |
| Sales Page | `pm-copy` | `pm-copy/sales-page/agent.json` |
| Sample Inventory Map | `pm-biotech-lab` | `pm-biotech-lab/sample-inventory-map/agent.json` |
| Save Worthiness Scorer | `pm-creator` | `pm-creator/save-worthiness-scorer/agent.json` |
| Savings Goal Plan | `pm-money` | `pm-money/savings-goal-plan/agent.json` |
| Saying No | `pm-comms` | `pm-comms/saying-no/agent.json` |
| Saying No Kindly | `pm-cowork` | `pm-cowork/saying-no-kindly/agent.json` |
| Scam Message Decoder | `pm-scam-defense` | `pm-scam-defense/scam-message-decoder/agent.json` |
| Schedule Monte Carlo | `pm-calculators` | `pm-calculators/schedule-monte-carlo/agent.json` |
| Schedule Recipe | `pm-autopilot` | `pm-autopilot/schedule-recipe/agent.json` |
| Schema Markup | `pm-growth` | `pm-growth/schema-markup/agent.json` |
| Scholarship Essay | `pm-students` | `pm-students/scholarship-essay/agent.json` |
| School Choice Decision | `pm-family` | `pm-family/school-choice-decision/agent.json` |
| Scope Creep Response | `pm-freelance` | `pm-freelance/scope-creep-response/agent.json` |
| Scope Cutter | `pm-fieldwork` | `pm-fieldwork/scope-cutter/agent.json` |
| Screen-Time Detox | `pm-wellbeing` | `pm-wellbeing/screen-time-detox/agent.json` |
| Screenshot Teardown | `pm-vision` | `pm-vision/screenshot-teardown/agent.json` |
| Se Andrahand Uthyrning Check | `pm-nordics` | `pm-nordics/se-andrahand-uthyrning-check/agent.json` |
| Se Foraldrapenning Plan | `pm-nordics` | `pm-nordics/se-foraldrapenning-plan/agent.json` |
| Se Inkomstdeklaration Check | `pm-nordics` | `pm-nordics/se-inkomstdeklaration-check/agent.json` |
| Second Opinion Request | `pm-lifeadmin` | `pm-lifeadmin/second-opinion-request/agent.json` |
| Secure a Lost Phone | `pm-digital-safety` | `pm-digital-safety/secure-a-lost-phone/agent.json` |
| Security Deposit Recovery | `pm-renters` | `pm-renters/security-deposit-recovery/agent.json` |
| Security Incident Response | `pm-security` | `pm-security/security-incident-response/agent.json` |
| Security Questionnaire Autofill | `pm-compliance` | `pm-compliance/security-questionnaire-autofill/agent.json` |
| Security Review | `pm-security` | `pm-security/security-review/agent.json` |
| Security Threat Model | `pm-engineering` | `pm-engineering/security-threat-model/agent.json` |
| Self-Host Packager | `pm-oss-launch` | `pm-oss-launch/self-host-packager/agent.json` |
| Self Publishing Launch Plan | `pm-authors` | `pm-authors/self-publishing-launch-plan/agent.json` |
| Self-Review | `pm-career` | `pm-career/self-review/agent.json` |
| Send Approval Check | `pm-duet` | `pm-duet/send-approval-check/agent.json` |
| Sensory Audit | `pm-neurodivergent` | `pm-neurodivergent/sensory-audit/agent.json` |
| SEO Content Brief | `pm-gtm` | `pm-gtm/seo-content-brief/agent.json` |
| Sequence Diagram | `pm-visuals` | `pm-visuals/sequence-diagram/agent.json` |
| Series Bible Builder | `pm-authors` | `pm-authors/series-bible-builder/agent.json` |
| Server Training Guide | `pm-hospitality` | `pm-hospitality/server-training-guide/agent.json` |
| Service Catalog Entry | `pm-engineering` | `pm-engineering/service-catalog-entry/agent.json` |
| Service Complaint Recovery | `pm-local-services` | `pm-local-services/service-complaint-recovery/agent.json` |
| Service Enquiry Reply | `pm-local-services` | `pm-local-services/service-enquiry-reply/agent.json` |
| Service Round Schedule | `pm-local-services` | `pm-local-services/service-round-schedule/agent.json` |
| Session Handoff | `pm-tokens` | `pm-tokens/session-handoff/agent.json` |
| Severance Agreement Decoder | `pm-layoff` | `pm-layoff/severance-agreement-decoder/agent.json` |
| Shared Agent Charter | `pm-duet` | `pm-duet/shared-agent-charter/agent.json` |
| Shared Drive Cleanup | `pm-cowork` | `pm-cowork/shared-drive-cleanup/agent.json` |
| Shared Household Agent Rules | `pm-agent-apps` | `pm-agent-apps/shared-household-agent-rules/agent.json` |
| Shift Schedule Builder | `pm-retail-shopfloor` | `pm-retail-shopfloor/shift-schedule-builder/agent.json` |
| Ship or Slip | `pm-decisions` | `pm-decisions/ship-or-slip/agent.json` |
| 视频号脚本 | `pm-zh-content` | `pm-zh-content/shipinhao-script/agent.json` |
| Shoot Call Sheet | `pm-photo-film` | `pm-photo-film/shoot-call-sheet/agent.json` |
| Short-Form Script | `pm-creator` | `pm-creator/short-form-script/agent.json` |
| Should I Quit or Push | `pm-focus` | `pm-focus/should-i-quit-or-push/agent.json` |
| Should I Send This | `pm-focus` | `pm-focus/should-i-send-this/agent.json` |
| Shrink Report | `pm-retail-shopfloor` | `pm-retail-shopfloor/shrink-report/agent.json` |
| Shutdown Ritual | `pm-cowork` | `pm-cowork/shutdown-ritual/agent.json` |
| Sibling Care Summit | `pm-aging-parents` | `pm-aging-parents/sibling-care-summit/agent.json` |
| Side Business Setup | `pm-sidehustle` | `pm-sidehustle/side-business-setup/agent.json` |
| Signature Pipeline Watch | `pm-duet` | `pm-duet/signature-pipeline-watch/agent.json` |
| Significant Event Analysis | `pm-doctors` | `pm-doctors/significant-event-analysis/agent.json` |
| Singapore CPF Explainer | `pm-sea` | `pm-sea/singapore-cpf-explainer/agent.json` |
| Singapore Employment Act Guide | `pm-sea` | `pm-sea/singapore-employment-act/agent.json` |
| Site Analysis Report | `pm-architecture` | `pm-architecture/site-analysis-report/agent.json` |
| Site Check | `pm-live` | `pm-live/site-check/agent.json` |
| Site Daily Record | `pm-contract-manager` | `pm-contract-manager/site-daily-record/agent.json` |
| Early Warning Notice | `pm-contract-manager` | `pm-contract-manager/site-early-warning-notice/agent.json` |
| Confirmation of Verbal Instruction | `pm-contract-manager` | `pm-contract-manager/site-instruction-confirmation/agent.json` |
| Monthly Site Record Pack | `pm-contract-manager` | `pm-contract-manager/site-monthly-record-pack/agent.json` |
| Site Notices Register | `pm-contract-manager` | `pm-contract-manager/site-notices-register/agent.json` |
| Payment Application Check | `pm-contract-manager` | `pm-contract-manager/site-payment-application-check/agent.json` |
| Site Safety Briefing | `pm-construction` | `pm-construction/site-safety-briefing/agent.json` |
| Site Survey Job Scope | `pm-local-services` | `pm-local-services/site-survey-job-scope/agent.json` |
| Skill Fusion | `pm-advanced` | `pm-advanced/skill-fusion/agent.json` |
| Skill-Plateau Breaker | `pm-learning` | `pm-learning/skill-plateau-breaker/agent.json` |
| Skill Security Auditor | `pm-engineering` | `pm-engineering/skill-security-auditor/agent.json` |
| Skill Vetting | `pm-security` | `pm-security/skill-vetting/agent.json` |
| Sleep Reset Plan | `pm-wellbeing` | `pm-wellbeing/sleep-reset-plan/agent.json` |
| Slice Error Analysis | `pm-ml-engineering` | `pm-ml-engineering/slice-error-analysis/agent.json` |
| Slide Deck | `pm-documents` | `pm-documents/slide-deck/agent.json` |
| Slide Density Rules | `pm-cowork` | `pm-cowork/slide-density-rules/agent.json` |
| SLO and Error Budget | `pm-engineering` | `pm-engineering/slo-error-budget/agent.json` |
| Small-Claims Prep | `pm-legal` | `pm-legal/small-claims-prep/agent.json` |
| Small-Talk Survival | `other` | `other/small-talk-survival/agent.json` |
| SOAP Note | `pm-health` | `pm-health/soap-note/agent.json` |
| SOC 2 Readiness | `pm-compliance` | `pm-compliance/soc2-readiness/agent.json` |
| Social Ad Campaign | `pm-social` | `pm-social/social-ad-campaign/agent.json` |
| Social Media Audit | `pm-social` | `pm-social/social-media-audit/agent.json` |
| Social Media Strategy | `pm-gtm` | `pm-gtm/social-media-strategy/agent.json` |
| Social Work Assessment Writeup | `pm-social-work` | `pm-social-work/social-work-assessment-writeup/agent.json` |
| Social Work Case Note | `pm-social-work` | `pm-social-work/social-work-case-note/agent.json` |
| Social Work Supervision Prep | `pm-social-work` | `pm-social-work/social-work-supervision-prep/agent.json` |
| Solar Breakeven | `pm-calculators` | `pm-calculators/solar-breakeven/agent.json` |
| S&OP Meeting Prep | `pm-supplychain` | `pm-supplychain/sop-meeting-prep/agent.json` |
| SOP Writer | `pm-operations` | `pm-operations/sop-writer/agent.json` |
| Source Interview Prep | `pm-journalism` | `pm-journalism/source-interview-prep/agent.json` |
| Source Protection Plan | `pm-journalism` | `pm-journalism/source-protection-plan/agent.json` |
| Source Triangulation | `pm-cowork` | `pm-cowork/source-triangulation/agent.json` |
| Sourcing Strategy | `pm-recruiting` | `pm-recruiting/sourcing-strategy/agent.json` |
| Sourdough Troubleshooter | `pm-hobbies` | `pm-hobbies/sourdough-troubleshooter/agent.json` |
| Spaced-Repetition Setup | `pm-learning` | `pm-learning/spaced-repetition-setup/agent.json` |
| Spaced Review Schedule Spec | `pm-learning-product` | `pm-learning-product/spaced-review-schedule-spec/agent.json` |
| Speak At The Council | `pm-committee` | `pm-committee/speak-at-the-council/agent.json` |
| Speaking Practice Coach | `pm-students` | `pm-students/speaking-practice-coach/agent.json` |
| Split And Leakage Review | `pm-ml-engineering` | `pm-ml-engineering/split-and-leakage-review/agent.json` |
| Spoken Brief | `pm-muse` | `pm-muse/spoken-brief/agent.json` |
| Sponsor Read Script | `pm-video` | `pm-video/sponsor-read-script/agent.json` |
| Spoon Planner | `pm-invisible-illness` | `pm-invisible-illness/spoon-planner/agent.json` |
| Sports Parent Comms | `pm-sports-coaching` | `pm-sports-coaching/sports-parent-comms/agent.json` |
| Sports Scores | `pm-live` | `pm-live/sports-scores/agent.json` |
| Spot AI Mistakes | `pm-ai-native` | `pm-ai-native/spot-ai-mistakes/agent.json` |
| Spreadsheet Audit | `pm-cowork` | `pm-cowork/spreadsheet-audit/agent.json` |
| Spreadsheet Audit (Live) | `pm-cowork-live` | `pm-cowork-live/spreadsheet-audit-live/agent.json` |
| Spreadsheet Handover | `pm-cowork` | `pm-cowork/spreadsheet-handover/agent.json` |
| Spreadsheet Or Database | `pm-cowork` | `pm-cowork/spreadsheet-or-database/agent.json` |
| Sprint Brief | `pm-delivery` | `pm-delivery/sprint-brief/agent.json` |
| Sprint Planning | `pm-delivery` | `pm-delivery/sprint-planning/agent.json` |
| Sprint Retro Facilitator | `pm-delivery` | `pm-delivery/sprint-retro-facilitator/agent.json` |
| Sprint Velocity Analysis | `pm-engineering` | `pm-engineering/sprint-velocity-analysis/agent.json` |
| SQL Optimizer | `pm-dataeng` | `pm-dataeng/sql-optimizer/agent.json` |
| SQL Query Explainer | `pm-data` | `pm-data/sql-query-explainer/agent.json` |
| Stage Payment Shield | `pm-trades` | `pm-trades/stage-payment-shield/agent.json` |
| Stakeholder Influence Mapper | `pm-strategy` | `pm-strategy/stakeholder-influence-mapper/agent.json` |
| Stakeholder Update | `pm-essentials` | `pm-essentials/stakeholder-update/agent.json` |
| Stand And Gate Change Comms | `pm-aviation` | `pm-aviation/stand-and-gate-change-comms/agent.json` |
| Standard Work Instruction | `pm-manufacturing` | `pm-manufacturing/standard-work-instruction/agent.json` |
| Standing Meeting Audit | `pm-cowork` | `pm-cowork/standing-meeting-audit/agent.json` |
| Standing Orders | `pm-duet` | `pm-duet/standing-orders/agent.json` |
| Stargazing Tonight | `pm-hobbies` | `pm-hobbies/stargazing-tonight/agent.json` |
| Startup Idea Validator | `pm-founders` | `pm-founders/startup-idea-validator/agent.json` |
| Statement Coach | `pm-students` | `pm-students/statement-coach/agent.json` |
| Statement of Work | `pm-consulting` | `pm-consulting/statement-of-work/agent.json` |
| Status Report Pipeline | `pm-cowork` | `pm-cowork/status-report-pipeline/agent.json` |
| Steelman the Weird Option | `pm-thinking` | `pm-thinking/steelman-the-weird-option/agent.json` |
| Stitch Design Handoff | `pm-fieldwork` | `pm-fieldwork/stitch-design-handoff/agent.json` |
| Stock Snapshot | `pm-live` | `pm-live/stock-snapshot/agent.json` |
| Stock Take Plan | `pm-retail-shopfloor` | `pm-retail-shopfloor/stock-take-plan/agent.json` |
| Stoic Setback Debrief | `pm-dead-mentors` | `pm-dead-mentors/stoic-setback-debrief/agent.json` |
| Stop Overthinking This | `pm-focus` | `pm-focus/stop-overthinking-this/agent.json` |
| Stop-the-Bleed Triage | `pm-hardship` | `pm-hardship/stop-the-bleed-triage/agent.json` |
| Store Watch | `pm-duet` | `pm-duet/store-watch/agent.json` |
| Storm Readiness Briefing | `pm-energy-utilities` | `pm-energy-utilities/storm-readiness-briefing/agent.json` |
| Story Pitch | `pm-journalism` | `pm-journalism/story-pitch/agent.json` |
| Strategic Narrative Generator | `pm-strategy` | `pm-strategy/strategic-narrative-generator/agent.json` |
| Strategy Memo | `pm-business` | `pm-business/strategy-memo/agent.json` |
| Streak Mechanic Design | `pm-learning-growth` | `pm-learning-growth/streak-mechanic-design/agent.json` |
| Stretching Routine | `pm-wellbeing` | `pm-wellbeing/stretching-routine/agent.json` |
| Student Feedback | `pm-education` | `pm-education/student-feedback/agent.json` |
| Student Loan Strategy | `pm-calculators` | `pm-calculators/student-loan-strategy/agent.json` |
| Studio Class Timetable | `pm-fitness` | `pm-fitness/studio-class-timetable/agent.json` |
| Study Notes Synthesizer | `pm-students` | `pm-students/study-notes-synthesizer/agent.json` |
| Style Fingerprint | `pm-essentials` | `pm-essentials/style-fingerprint/agent.json` |
| Subagent Orchestration | `pm-method` | `pm-method/subagent-orchestration/agent.json` |
| Subcontractor Scorecard | `pm-construction` | `pm-construction/subcontractor-scorecard/agent.json` |
| Subscription Audit | `pm-calculators` | `pm-calculators/subscription-audit/agent.json` |
| Subscription Auditor | `pm-operator` | `pm-operator/subscription-auditor/agent.json` |
| Substack Notes Scraper | `pm-writers` | `pm-writers/substack-notes-scraper/agent.json` |
| Subtitle & Caption | `pm-localization` | `pm-localization/subtitle-caption/agent.json` |
| Summarize Anything | `pm-comms` | `pm-comms/summarize-anything/agent.json` |
| Sun and Moon | `pm-live` | `pm-live/sun-and-moon/agent.json` |
| Sun Tzu Strategy Brief | `pm-dead-mentors` | `pm-dead-mentors/sun-tzu-strategy-brief/agent.json` |
| Supplier Scorecard | `pm-supplychain` | `pm-supplychain/supplier-scorecard/agent.json` |
| Support a Friend in Crisis | `other` | `other/support-a-friend-in-crisis/agent.json` |
| Support Macro | `pm-support` | `pm-support/support-macro/agent.json` |
| Support Runbook | `pm-support` | `pm-support/support-runbook/agent.json` |
| Support Staffing Model | `pm-calculators` | `pm-calculators/support-staffing-model/agent.json` |
| Support the Bereaved | `pm-grief` | `pm-grief/support-the-bereaved/agent.json` |
| Survey Design Basics | `pm-cowork` | `pm-cowork/survey-design-basics/agent.json` |
| SVG Diagram Studio | `pm-fieldwork` | `pm-fieldwork/svg-diagram-studio/agent.json` |
| Switching Programme Review | `pm-energy-utilities` | `pm-energy-utilities/switching-programme-review/agent.json` |
| Sycophancy Challenger | `pm-cross` | `pm-cross/sycophancy-challenger/agent.json` |
| Synthetic User Research | `pm-research` | `pm-research/synthetic-user-research/agent.json` |
| System Design Interview | `pm-engineering` | `pm-engineering/system-design-interview/agent.json` |
| Tabletop Negotiator | `pm-tabletop` | `pm-tabletop/tabletop-negotiator/agent.json` |
| Task to First Step | `pm-focus` | `pm-focus/task-to-first-step/agent.json` |
| Task Triage Matrix | `pm-cowork` | `pm-cowork/task-triage-matrix/agent.json` |
| Tax Deduction Finder | `pm-money` | `pm-money/tax-deduction-finder/agent.json` |
| Tax Planning Checklist | `pm-finance` | `pm-finance/tax-planning-checklist/agent.json` |
| Tax Residency Primer | `pm-newcomer` | `pm-newcomer/tax-residency-primer/agent.json` |
| TDD Workflow | `pm-craft` | `pm-craft/tdd-workflow/agent.json` |
| Teach Me in Layers | `pm-learning` | `pm-learning/teach-me-in-layers/agent.json` |
| Teach The Game | `pm-tabletop` | `pm-tabletop/teach-the-game/agent.json` |
| Teaching Lesson Plan | `pm-cross` | `pm-cross/teaching-lesson-plan/agent.json` |
| Team AI Rollout Plan | `pm-team-setup` | `pm-team-setup/team-ai-rollout-plan/agent.json` |
| Team Budget Tracker | `pm-cowork` | `pm-cowork/team-budget-tracker/agent.json` |
| Team Context Interview | `pm-team-setup` | `pm-team-setup/team-context-interview/agent.json` |
| Team Health Check | `pm-people` | `pm-people/team-health-check/agent.json` |
| Team Offsite Planner | `pm-people` | `pm-people/team-offsite-planner/agent.json` |
| Tech Radar | `pm-engineering` | `pm-engineering/tech-radar/agent.json` |
| Technical Debt Register | `pm-engineering` | `pm-engineering/technical-debt-register/agent.json` |
| Technical SEO Audit | `pm-seo` | `pm-seo/technical-seo-audit/agent.json` |
| Technical Spec Template | `pm-delivery` | `pm-delivery/technical-spec-template/agent.json` |
| Telecom Major Incident Report | `pm-telecoms` | `pm-telecoms/telecom-major-incident-report/agent.json` |
| Template Designer | `pm-cowork` | `pm-cowork/template-designer/agent.json` |
| Template to Skill | `pm-team-setup` | `pm-team-setup/template-to-skill/agent.json` |
| Tenant Rights Explainer | `pm-legal` | `pm-legal/tenant-rights-explainer/agent.json` |
| Tenant Screening Guide | `pm-realestate` | `pm-realestate/tenant-screening-guide/agent.json` |
| Test Case Writer | `pm-qa` | `pm-qa/test-case-writer/agent.json` |
| Test Strategy Document | `pm-engineering` | `pm-engineering/test-strategy-doc/agent.json` |
| Testimonial Request | `pm-freelance` | `pm-freelance/testimonial-request/agent.json` |
| Text Agent Setup | `pm-agent-apps` | `pm-agent-apps/text-agent-setup/agent.json` |
| The 2-Minute Launch | `pm-focus` | `pm-focus/the-2-minute-launch/agent.json` |
| The Boring Answer Detector | `pm-thinking` | `pm-thinking/the-boring-answer-detector/agent.json` |
| The Car Dealership | `pm-simulators` | `pm-simulators/the-car-dealership/agent.json` |
| The Churning Customer | `pm-simulators` | `pm-simulators/the-churning-customer/agent.json` |
| The Due Diligence Call | `pm-simulators` | `pm-simulators/the-due-diligence-call/agent.json` |
| The Ethics Board | `pm-simulators` | `pm-simulators/the-ethics-board/agent.json` |
| The Ick Decoder | `other` | `other/the-ick-decoder/agent.json` |
| The Insurance Adjuster | `pm-simulators` | `pm-simulators/the-insurance-adjuster/agent.json` |
| The Journalist Call | `pm-simulators` | `pm-simulators/the-journalist-call/agent.json` |
| The Loan Officer | `pm-simulators` | `pm-simulators/the-loan-officer/agent.json` |
| The Maintainer's No | `pm-maintainer` | `pm-maintainer/the-maintainers-no/agent.json` |
| The One Thing | `pm-focus` | `pm-focus/the-one-thing/agent.json` |
| The Open House | `pm-simulators` | `pm-simulators/the-open-house/agent.json` |
| The Org Simulator | `pm-2027` | `pm-2027/the-org-simulator/agent.json` |
| The Planning Committee | `pm-simulators` | `pm-simulators/the-planning-committee/agent.json` |
| The Price Pushback | `pm-simulators` | `pm-simulators/the-price-pushback/agent.json` |
| The Procurement Gauntlet | `pm-simulators` | `pm-simulators/the-procurement-gauntlet/agent.json` |
| The Promotion Committee | `pm-simulators` | `pm-simulators/the-promotion-committee/agent.json` |
| The Ruthless Editor | `pm-craft` | `pm-craft/the-ruthless-editor/agent.json` |
| The School Appeal | `pm-simulators` | `pm-simulators/the-school-appeal/agent.json` |
| The Second Opinion | `pm-thinking` | `pm-thinking/the-second-opinion/agent.json` |
| The Skeptic and the Believer | `pm-thinking` | `pm-thinking/the-skeptic-and-the-believer/agent.json` |
| The Strong No | `pm-thinking` | `pm-thinking/the-strong-no/agent.json` |
| The Thesis Defense | `pm-students` | `pm-students/the-thesis-defense/agent.json` |
| The Third Answer | `pm-thinking` | `pm-thinking/the-third-answer/agent.json` |
| The Time Capsule | `pm-2027` | `pm-2027/the-time-capsule/agent.json` |
| The Understudy | `pm-2027` | `pm-2027/the-understudy/agent.json` |
| The Union Table | `pm-simulators` | `pm-simulators/the-union-table/agent.json` |
| The Vibe Check | `pm-newgen` | `pm-newgen/the-vibe-check/agent.json` |
| The Visa Interview | `pm-simulators` | `pm-simulators/the-visa-interview/agent.json` |
| The Worry Decompiler | `pm-focus` | `pm-focus/the-worry-decompiler/agent.json` |
| The Year of Firsts | `pm-grief` | `pm-grief/the-year-of-firsts/agent.json` |
| Therapy Ending Summary | `pm-therapists` | `pm-therapists/therapy-ending-summary/agent.json` |
| Therapy Enquiry Replies | `pm-therapists` | `pm-therapists/therapy-enquiry-replies/agent.json` |
| Therapy Intake Summary | `pm-therapists` | `pm-therapists/therapy-intake-summary/agent.json` |
| Therapy Practice Policies | `pm-therapists` | `pm-therapists/therapy-practice-policies/agent.json` |
| Therapy Referrer Letter | `pm-therapists` | `pm-therapists/therapy-referrer-letter/agent.json` |
| Therapy Safety Plan Record | `pm-therapists` | `pm-therapists/therapy-safety-plan-record/agent.json` |
| Therapy Session Note | `pm-therapists` | `pm-therapists/therapy-session-note/agent.json` |
| Therapy Treatment Plan | `pm-therapists` | `pm-therapists/therapy-treatment-plan/agent.json` |
| Thesis Chapter Plan | `pm-phd` | `pm-phd/thesis-chapter-plan/agent.json` |
| Thesis Outline | `pm-students` | `pm-students/thesis-outline/agent.json` |
| Think From Another Angle | `pm-thinking` | `pm-thinking/think-from-another-angle/agent.json` |
| Third Party Consent Check | `pm-muse` | `pm-muse/third-party-consent-check/agent.json` |
| Thread To Decision | `pm-cowork` | `pm-cowork/thread-to-decision/agent.json` |
| Thread to Decision (Live) | `pm-cowork-live` | `pm-cowork-live/thread-to-decision-live/agent.json` |
| Threat Model | `pm-security` | `pm-security/threat-model/agent.json` |
| Thumbnail Creator Skill (via Gemini) | `pm-writers` | `pm-writers/thumbnail-creator/agent.json` |
| Timeshare Contract Decoder | `pm-decoders` | `pm-decoders/timeshare-contract-decoder/agent.json` |
| Token Cost | `pm-tokens` | `pm-tokens/token-cost/agent.json` |
| Token Diet | `pm-tokens` | `pm-tokens/token-diet/agent.json` |
| Tone Fixer | `pm-comms` | `pm-comms/tone-fixer/agent.json` |
| Tool Permission Review | `pm-seatbelt` | `pm-seatbelt/tool-permission-review/agent.json` |
| Tool Procurement Eval | `pm-cowork` | `pm-cowork/tool-procurement-eval/agent.json` |
| Tooling Risk Assessment | `pm-hardware` | `pm-hardware/tooling-risk-assessment/agent.json` |
| Tornado Sensitivity | `pm-calculators` | `pm-calculators/tornado-sensitivity/agent.json` |
| ToS Decoder | `pm-decoders` | `pm-decoders/tos-decoder/agent.json` |
| Trade Quote Builder | `pm-trades` | `pm-trades/trade-quote-builder/agent.json` |
| Training Block Plan | `pm-fitness` | `pm-fitness/training-block-plan/agent.json` |
| Transcreation | `pm-localization` | `pm-localization/transcreation/agent.json` |
| Travel Brief | `pm-cowork` | `pm-cowork/travel-brief/agent.json` |
| Treatment Plan Estimate | `pm-veterinary` | `pm-veterinary/treatment-plan-estimate/agent.json` |
| Dental Treatment Plan Presentation | `pm-dentistry` | `pm-dentistry/treatment-plan-presentation/agent.json` |
| Trial Monitoring Visit Report | `pm-biotech-lab` | `pm-biotech-lab/trial-monitoring-visit-report/agent.json` |
| Trip Planner | `pm-personal` | `pm-personal/trip-planner/agent.json` |
| TTRPG Session Forge | `pm-newgen` | `pm-newgen/ttrpg-session-forge/agent.json` |
| Turnaround Debrief | `pm-aviation` | `pm-aviation/turnaround-debrief/agent.json` |
| 台灣綜合所得稅申報準備 (Taiwan Income Tax Filing Prep) | `pm-greater-china` | `pm-greater-china/tw-income-tax-filing-prep/agent.json` |
| Taiwan Labour Standards (勞動基準法) | `pm-hk-tw` | `pm-hk-tw/tw-labour-standards/agent.json` |
| 台灣租賃契約解讀 (Taiwan Rental Contract Decoder) | `pm-greater-china` | `pm-greater-china/tw-rental-contract-decoder/agent.json` |
| Two Worlds Translator | `pm-identity` | `pm-identity/two-worlds-translator/agent.json` |
| UAE Gratuity Calculator | `pm-mena` | `pm-mena/uae-gratuity-calculator/agent.json` |
| UI Design Pipeline | `pm-design-taste` | `pm-design-taste/ui-design-pipeline/agent.json` |
| UI UX Pro Max (pointer) | `pm-design-taste` | `pm-design-taste/ui-ux-pro-max-pointer/agent.json` |
| Uk Council Tax Query Letter | `pm-uk` | `pm-uk/uk-council-tax-query-letter/agent.json` |
| Uk Flexible Working Request | `pm-uk` | `pm-uk/uk-flexible-working-request/agent.json` |
| Uk Letter Before Claim | `pm-uk` | `pm-uk/uk-letter-before-claim/agent.json` |
| Uk Nhs Complaint Letter | `pm-uk` | `pm-uk/uk-nhs-complaint-letter/agent.json` |
| Uk Payslip Tax Code Decoder | `pm-uk` | `pm-uk/uk-payslip-tax-code-decoder/agent.json` |
| Uk School Admission Appeal | `pm-uk` | `pm-uk/uk-school-admission-appeal/agent.json` |
| Uk Self Assessment Records Prep | `pm-uk` | `pm-uk/uk-self-assessment-records-prep/agent.json` |
| Uk Subject Access Request | `pm-uk` | `pm-uk/uk-subject-access-request/agent.json` |
| Uk Tenancy Deposit Dispute Prep | `pm-uk` | `pm-uk/uk-tenancy-deposit-dispute-prep/agent.json` |
| Unblock Protocol | `pm-cowork` | `pm-cowork/unblock-protocol/agent.json` |
| Unclaimed-Money Tracer | `pm-money` | `pm-money/unclaimed-money-tracer/agent.json` |
| Underwriting Narrative | `pm-insurance` | `pm-insurance/underwriting-narrative/agent.json` |
| Unit Economics | `pm-calculators` | `pm-calculators/unit-economics/agent.json` |
| Usage-Based Pricing Model | `other` | `other/usage-based-pricing-model/agent.json` |
| Usage Meter Design | `pm-agent-product` | `pm-agent-product/usage-meter-design/agent.json` |
| Used Car Decoder | `other` | `other/used-car-decoder/agent.json` |
| User Interview Synthesis | `pm-discovery` | `pm-discovery/user-interview-synthesis/agent.json` |
| User Journey Map | `pm-visuals` | `pm-visuals/user-journey-map/agent.json` |
| User Research Synthesis | `pm-essentials` | `pm-essentials/user-research-synthesis/agent.json` |
| User Story Writer | `pm-delivery` | `pm-delivery/user-story-writer/agent.json` |
| Utility Switch Advisor | `pm-money` | `pm-money/utility-switch-advisor/agent.json` |
| UX Research Plan | `pm-design` | `pm-design/ux-research-plan/agent.json` |
| Value Proposition | `pm-copy` | `pm-copy/value-proposition/agent.json` |
| Values-Mapped CV | `pm-cv` | `pm-cv/values-mapped-cv/agent.json` |
| Variation And Handover Pack | `pm-interior-design` | `pm-interior-design/variation-and-handover-pack/agent.json` |
| VC Partner Meeting | `pm-simulators` | `pm-simulators/vc-partner-meeting/agent.json` |
| Vehicle-Maintenance Schedule | `pm-lifeadmin` | `pm-lifeadmin/vehicle-maintenance-schedule/agent.json` |
| Vendor Breakup Email | `pm-cowork` | `pm-cowork/vendor-breakup-email/agent.json` |
| Vendor Comparison Matrix | `pm-cowork` | `pm-cowork/vendor-comparison-matrix/agent.json` |
| Vendor Contract Checklist | `pm-operations` | `pm-operations/vendor-contract-checklist/agent.json` |
| Vendor Evaluation | `pm-operations` | `pm-operations/vendor-evaluation/agent.json` |
| Vendor Security Review | `pm-compliance` | `pm-compliance/vendor-security-review/agent.json` |
| Venue Access Check | `pm-accessibility` | `pm-accessibility/venue-access-check/agent.json` |
| Venue Contract Review | `pm-events` | `pm-events/venue-contract-review/agent.json` |
| Verification Before Completion | `pm-method` | `pm-method/verification-before-completion/agent.json` |
| Verified Security Audit | `pm-fieldwork` | `pm-fieldwork/verified-security-audit/agent.json` |
| Version Chaos Untangler | `pm-cowork` | `pm-cowork/version-chaos-untangler/agent.json` |
| Vertical Slice Definition | `pm-gamedev` | `pm-gamedev/vertical-slice-definition/agent.json` |
| Vet Estimate Decoder | `pm-decoders` | `pm-decoders/vet-estimate-decoder/agent.json` |
| Vibe App Launch Audit | `pm-agent-apps` | `pm-agent-apps/vibe-app-launch-audit/agent.json` |
| Vibe App Prd | `pm-agent-apps` | `pm-agent-apps/vibe-app-prd/agent.json` |
| Video Release Plan | `pm-video` | `pm-video/video-release-plan/agent.json` |
| Viral Content Framework | `pm-social` | `pm-social/viral-content-framework/agent.json` |
| Viva Prep Pack | `pm-phd` | `pm-phd/viva-prep-pack/agent.json` |
| Voice Agent Design | `pm-agentnative` | `pm-agentnative/voice-agent-design/agent.json` |
| Voice Note to Document | `pm-essentials` | `pm-essentials/voice-note-to-document/agent.json` |
| Voice of Customer Program | `pm-pmm` | `pm-pmm/voice-of-customer-program/agent.json` |
| Volunteer Rota And Role | `pm-faith-community` | `pm-faith-community/volunteer-rota-and-role/agent.json` |
| Volunteer Treasurer Basics | `pm-committee` | `pm-committee/volunteer-treasurer-basics/agent.json` |
| Voting Navigator | `pm-civic` | `pm-civic/voting-navigator/agent.json` |
| Voyage Report Digest | `pm-maritime` | `pm-maritime/voyage-report-digest/agent.json` |
| Vulnerability Triage | `pm-security` | `pm-security/vuln-triage/agent.json` |
| Vulnerable Customer Contact Plan | `pm-energy-utilities` | `pm-energy-utilities/vulnerable-customer-contact-plan/agent.json` |
| Wage-Garnishment Response | `pm-hardship` | `pm-hardship/wage-garnishment-response/agent.json` |
| Warranty Claim | `pm-money` | `pm-money/warranty-claim/agent.json` |
| Wayleave Request Letter | `pm-telecoms` | `pm-telecoms/wayleave-request-letter/agent.json` |
| Weather Now | `pm-live` | `pm-live/weather-now/agent.json` |
| WeChat Official Account Article (公众号文章) | `pm-zh-content` | `pm-zh-content/wechat-article/agent.json` |
| WeCom Announcement (企业微信公告) | `pm-china-work` | `pm-china-work/wecom-announcement/agent.json` |
| Wedding Budget | `pm-wedding` | `pm-wedding/wedding-budget/agent.json` |
| Wedding Logistics Planner | `pm-wedding` | `pm-wedding/wedding-logistics-planner/agent.json` |
| Wedding Speech | `pm-lifeadmin` | `pm-lifeadmin/wedding-speech/agent.json` |
| Wedding Vendor Contract Decoder | `pm-wedding` | `pm-wedding/wedding-vendor-contract-decoder/agent.json` |
| Wedding Vows Writer | `pm-family` | `pm-family/wedding-vows-writer/agent.json` |
| Weekly Notice Sheet | `pm-faith-community` | `pm-faith-community/weekly-notice-sheet/agent.json` |
| Weekly Review Ritual | `pm-cowork` | `pm-cowork/weekly-review-ritual/agent.json` |
| Weekly Rollup | `pm-duet` | `pm-duet/weekly-rollup/agent.json` |
| Weekly Unstuck | `pm-focus` | `pm-focus/weekly-unstuck/agent.json` |
| Wellness Plan | `pm-veterinary` | `pm-veterinary/wellness-plan/agent.json` |
| What Am I Not Seeing | `pm-thinking` | `pm-thinking/what-am-i-not-seeing/agent.json` |
| What To Ask | `pm-decoders` | `pm-decoders/what-to-ask/agent.json` |
| What's for Dinner | `pm-kitchen` | `pm-kitchen/whats-for-dinner/agent.json` |
| When Someone Dies | `pm-estate` | `pm-estate/when-someone-dies/agent.json` |
| Where Do I Start | `pm-focus` | `pm-focus/where-do-i-start/agent.json` |
| Which Skill Router | `pm-essentials` | `pm-essentials/which-skill/agent.json` |
| Whiteboard To Spec | `pm-vision` | `pm-vision/whiteboard-to-spec/agent.json` |
| Widget Brief | `pm-widgets` | `pm-widgets/widget-brief/agent.json` |
| Widget Fix | `pm-widgets` | `pm-widgets/widget-fix/agent.json` |
| Widget Review | `pm-widgets` | `pm-widgets/widget-review/agent.json` |
| Wiki Summary | `pm-live` | `pm-live/wiki-summary/agent.json` |
| Win/Loss Analysis | `pm-pmm` | `pm-pmm/win-loss-analysis/agent.json` |
| Win-back Playbook | `pm-cs` | `pm-cs/winback-playbook/agent.json` |
| Windfall Plan | `pm-money` | `pm-money/windfall-plan/agent.json` |
| Wine Pairing | `pm-hobbies` | `pm-hobbies/wine-pairing/agent.json` |
| Witness Statement Writer | `pm-legal` | `pm-legal/witness-statement-writer/agent.json` |
| Word Document | `pm-documents` | `pm-documents/word-document/agent.json` |
| Working Agreements | `pm-cowork` | `pm-cowork/working-agreements/agent.json` |
| Workshop Designer | `pm-cowork` | `pm-cowork/workshop-designer/agent.json` |
| Workshop Facilitation Guide | `pm-operations` | `pm-operations/workshop-facilitation-guide/agent.json` |
| World Clock | `pm-live` | `pm-live/world-clock/agent.json` |
| Writing Great Skills | `pm-engineering` | `pm-engineering/writing-great-skills/agent.json` |
| Writing Plans | `pm-method` | `pm-method/writing-plans/agent.json` |
| 小红书 Note | `pm-zh-content` | `pm-zh-content/xiaohongshu-note/agent.json` |
| 小宇宙播客提纲 | `pm-zh-content` | `pm-zh-content/xiaoyuzhou-podcast-outline/agent.json` |
| Year in Review | `pm-career` | `pm-career/year-in-review/agent.json` |
| YouTube Script | `pm-creator` | `pm-creator/youtube-script/agent.json` |
| YouTube Script Writer | `pm-writers` | `pm-writers/youtube-script-writer/agent.json` |
| YouTube Title and Description | `pm-video` | `pm-video/youtube-title-and-description/agent.json` |
| Retrenchment Package Check (South Africa) | `pm-africa` | `pm-africa/za-retrenchment-package-check/agent.json` |
| UIF Claim Guide (South Africa) | `pm-africa` | `pm-africa/za-uif-claim-guide/agent.json` |
| 知乎回答 | `pm-zh-content` | `pm-zh-content/zhihu-answer/agent.json` |

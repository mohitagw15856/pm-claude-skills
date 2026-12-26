# 🧭 Disambiguation — you want *this* one, not that one

> **Generated — do not edit.** Run `node scripts/build-disambiguation.mjs`.
> 1877 live skills across 234 bundles, plus 16 retired names that still resolve.

At this size the hard part is not finding *a* skill — it is telling two similar ones apart, and
knowing whether the thing you are about to write already exists under a different noun.
This page answers both. It is assembled from decisions recorded elsewhere in the repo, so it
cannot drift from them.

**Writing a new skill?** Check here first, then run `node scripts/skill-dupes.mjs` — CI runs it
on every PR that touches `skills/`, and a new near-duplicate fails the build.

## Pairs that look alike and both stay

Each of these scored as a near-duplicate and was reviewed and kept. The reason is the rule for
choosing between them.

| These two get confused | | | How to choose |
|---|---|---|---|
| Acquirer Red Team / Red-Team My Plan | `acquirer-red-team` | `red-team-my-plan` | Modelling how an acquirer will attack your numbers in diligence vs general plan stress-testing. |
| Agent Design Review / Agent Output Review | `agent-design-review` | `agent-output-review` | Reviewing how an agent is designed (tools, permissions, autonomy) before it runs, vs checking the work one agent actually produced after it ran. |
| Agent Design Review / Design Doc Review | `agent-design-review` | `design-doc-review` | Reviewing the design of an AI agent (tools, permissions, autonomy) vs reviewing any engineering design document or RFC. |
| Agent Fleet Cost Review / Agent Output Review | `agent-fleet-cost-review` | `agent-output-review` | A company-level review of what each agent costs and returns, vs checking the correctness of one piece of work an agent produced. |
| Agent Incident Postmortem / Incident Postmortem | `agent-incident-postmortem` | `incident-postmortem` | Agent incidents have failure modes (runaway tool use, shipped hallucinations) that a general postmortem does not prompt for. |
| Agent Kill Switch Plan / Agent Switch Plan | `agent-kill-switch-plan` | `agent-switch-plan` | Name overlap only: a runbook for stopping an agent quickly when it misbehaves, vs a plan for moving from one agent app to another. |
| Agent Negotiation Brief / Agent To Agent Brief | `agent-negotiation-brief` | `agent-to-agent-brief` | A brief for bargaining over price or terms with another party's agent, vs a brief for a routine exchange (booking, rescheduling, a support request) where nothing is negotiated and the risk is oversharing. |
| Agent Observability Spec / Agent Spec | `agent-observability-spec` | `agent-spec` | Specifying an agent's behaviour before building vs specifying its tracing and alerting in production. |
| Agent Scheduled Task Spec / Agent Spec | `agent-scheduled-task-spec` | `agent-spec` | Name overlap only: agent-spec specifies a whole agent for builders, while this one writes a single recurring task for a consumer agent's built-in scheduler, with a silence rule and an end date. |
| Agent Subscription Audit / Subscription Audit | `agent-subscription-audit` | `subscription-audit` | An audit of AI assistant and agent plans only, judged by what each was used for last month and where two plans do the same job, vs an audit of every recurring payment a person has. |
| Agent To Agent Brief / Briefing an AI Assistant for an Errand (让 AI 助理办事的交代清单) | `agent-to-agent-brief` | `cn-agent-errand-brief` | A brief for an exchange with another party's agent, vs a brief for errands on mainland China platforms where verification codes, real-name checks and payment stay with the person. |
| Agent To Agent Brief / Parallel Agent Brief | `agent-to-agent-brief` | `parallel-agent-brief` | A brief for one's own agent dealing with someone else's agent, vs a brief for running one job across several of one's own agents at once. |
| AI-Assisted Performance Review / Performance Review | `ai-assisted-performance-review` | `performance-review` | Judging performance when output is AI-assisted raises attribution questions a standard review does not. |
| AI Code Review / Code Review Guide | `ai-code-review` | `code-review-guide` | AI-authored code has its own failure modes (hallucinated APIs, plausible-but-wrong logic) that a general review guide does not cover. |
| Anz Arrival Setup Checklist / Arrival Setup | `anz-arrival-setup-checklist` | `arrival-setup` | The general order of setup after moving to any country, vs the Australia and New Zealand chain with the named agencies (tax file or IRD number, super or KiwiSaver, Medicare). |
| App Review Rejection Response / Review Response | `app-review-rejection-response` | `review-response` | Name overlap only: replying to an app store reviewer who rejected a build, vs replying to a customer's public review of a business. |
| Async Decision Memo / Decision Memo | `async-decision-memo` | `decision-memo` | Running a decision asynchronously (read window, comment protocol, deadline) vs writing the memo itself. |
| Build My Memory File / Memory-File Maintenance | `build-my-memory-file` | `memory-file-maintenance` | Creating a memory file from scratch vs pruning and maintaining one that has drifted. |
| Car Lease Decoder / Lease Decoder | `car-lease-decoder` | `lease-decoder` | Name collision only: a car lease's money factor and cap cost vs a residential tenancy agreement. |
| Car Lease Decoder / Used Car Decoder | `car-lease-decoder` | `used-car-decoder` | Leasing terms vs reading a used-car listing before viewing it. |
| Care-Decision Family Meeting / Decision Meeting Format | `care-decision-family-meeting` | `decision-meeting-format` | A family care decision with its own emotional dynamics vs a general decision-meeting format. |
| 出海首批招聘计划 (First Overseas Hires Plan) / First-Hire Plan | `cn-chuhai-first-hires-plan` | `first-hire-plan` | A Chinese company's first employees in an overseas market (employer of record or entity, local lead or expatriate), vs a small business deciding whether and how to make its first hire at all. |
| 跨境单件利润核算 (Cross-Border Unit Economics) / Unit Economics | `cn-cross-border-unit-economics` | `unit-economics` | Profit per order for a cross-border seller (landed cost, platform fees, freight, returns, exchange rate), vs CAC, LTV and payback for a business model. |
| 押金退还函 (Deposit Dispute Letter) / Dispute Letter | `cn-deposit-dispute-letter` | `dispute-letter` | A demand to a mainland China landlord or agency for a rental deposit, with the 12345 and mediation route, vs a letter disputing a charge, bill or credit-record error. |
| Offer 对比 (Graduate Offer Comparison) / Offer Comparison | `cn-graduate-offer-comparison` | `offer-comparison` | A fresh graduate's offers in mainland China (hukou, five insurances and housing fund, probation, the tripartite agreement), vs a four-year total-compensation model with equity vesting and 401(k). |
| Medical Insurance Claims (医保报销) / Insurance Claim | `cn-medical-insurance-claim` | `insurance-claim` | China's public basic medical insurance (医保): scheme, local deductible and cap, cross-region registration and manual reimbursement, vs filing and escalating a claim with a private insurer. |
| 公众号内容日历 (Official Account Content Calendar) / Official Document (公文) | `cn-official-account-content-calendar` | `cn-official-document` | Name overlap on the word official only: a WeChat official account topic schedule, vs a formal government-style document (公文) laid out to GB/T 9704. |
| 公众号内容日历 (Official Account Content Calendar) / Content Calendar | `cn-official-account-content-calendar` | `content-calendar` | A topic schedule for one WeChat official account (push slots, headline and secondary articles, menu and keyword replies), vs a multi-channel content calendar for any brand. |
| Official Document (公文) / 机关会议纪要 (Official Meeting Minutes) | `cn-official-document` | `cn-official-meeting-minutes` | Laying out any formal document (通知, 请示, 报告, 函) to the format standard, vs turning a meeting's discussion into minutes that state decisions, owners and deadlines. |
| 第二诊疗意见准备 (Second Opinion Brief) / The Second Opinion | `cn-second-opinion-brief` | `the-second-opinion` | Name collision only: a brief for a second doctor's opinion at a Chinese hospital, vs a debate partner that argues against your own leaning. |
| Work Instruction (作业指导书 / SOP) / SOP Writer | `cn-sop-writer` | `sop-writer` | A one-station shop-floor work instruction (作业指导书) for a Chinese factory, with key points and reasons, control-plan checks and photo placeholders, vs a formal business or office SOP. |
| 小红书笔记数据复盘 (Xiaohongshu Note Data Review) / 小红书 Note | `cn-xhs-note-data-review` | `xiaohongshu-note` | Reviewing how published Xiaohongshu notes performed and what to change, vs writing a new note. |
| Chinese Year-End Review (述职报告 / 年终总结) / Year in Review | `cn-year-end-review` | `year-in-review` | A Chinese employer's formal annual self-review (述职报告 / 年终总结) scored against OKR or KPI, vs a personal reflection on the year. |
| Code Review Checklist / Code Review Guide | `code-review-checklist` | `code-review-guide` | Generating a checklist tailored to a change vs conducting the review with senior judgment. |
| Code Review Guide / Infrastructure-as-Code Review | `code-review-guide` | `infra-as-code-review` | Terraform/CloudFormation review is a different risk surface from application-code review. |
| Cold Email / Investor Cold Email | `cold-email` | `investor-cold-email` | Investor outreach is traction-forward with a different ask structure from B2B sales outreach. |
| Complaint Letter / Uk Nhs Complaint Letter | `complaint-letter` | `uk-nhs-complaint-letter` | A complaint to a company about a product or service, vs a complaint about NHS care with a clinical timeline, numbered questions and the route for each UK nation. |
| Context Budget / Context Switch Budget | `context-budget` | `context-switch-budget` | Name collision only: an LLM context window vs human attention fragmentation across a week. |
| Contract Red Flags / EPC Contract Red Flag Review (EPC 合同风险初审) | `contract-red-flags` | `law-epc-red-flag-review` | An everyday contract a person is about to sign, vs a lawyer's first-pass risk read of an EPC or design-and-build contract (ground risk, liquidated damages, performance guarantees, caps). |
| Contract Review / EPC Contract Red Flag Review (EPC 合同风险初审) | `contract-review` | `law-epc-red-flag-review` | A general commercial contract review, vs the risk allocation points particular to EPC and design-and-build contracts. |
| Contract Review / Venue Contract Review | `contract-review` | `venue-contract-review` | General contract review vs the venue-specific commercial exposure — minimum spend, attrition, cancellation ladder — that a general review does not look for. |
| Crop Insurance Claim / Insurance Claim | `crop-insurance-claim` | `insurance-claim` | Crop and livestock policies work differently from household and personal claims: index or area-based payouts on weather or yield triggers, field evidence before replanting, and enrolment through banks or cooperatives. |
| Design Critique / Figma Design Critique — PM Perspective | `design-critique` | `figma-design-critique-pm` | General UX critique frameworks vs a PM-lens critique run against a Figma file. |
| Design Doc Review / Figma Design Review | `design-doc-review` | `figma-design-review` | Reviewing a written technical design document or RFC for irreversible decisions and failure cases, vs reviewing visual designs in a Figma file. |
| Discharge Summary / Physiotherapy Discharge Summary | `discharge-summary` | `physio-discharge-summary` | A hospital inpatient discharge summary vs closing an outpatient physiotherapy episode against the goals set at assessment. |
| Email Triage / Email Triage System | `email-triage` | `email-triage-system` | Triaging a live Gmail inbox down to what needs you vs installing a durable four-verb habit. |
| Engineering Hiring Rubric / Hiring Rubric | `engineering-hiring-rubric` | `hiring-rubric` | Domain specialisation — technical interview scorecards vs a rubric for any role. |
| Expert Interview Prep / Interview Prep | `expert-interview-prep` | `interview-prep` | Extracting knowledge from an expert vs being evaluated as a candidate. |
| Figma Design Brief / Figma Design QA | `figma-design-brief` | `figma-design-qa` | Briefing a design before it exists vs QA-ing one that does. |
| Figma Design Critique — PM Perspective / Figma Design QA | `figma-design-critique-pm` | `figma-design-qa` | Product-outcome critique vs implementation-fidelity QA. |
| Figma Design QA / Figma Design Review | `figma-design-qa` | `figma-design-review` | Spec-conformance QA vs holistic design review. |
| Fit For Work Statement / Statement of Work | `fit-for-work-statement` | `statement-of-work` | Name collision only: wording a clinician's fit note about what a patient can do at work, vs a commercial statement of work that defines a project's scope and deliverables. |
| Frontend Design / Frontend Design (pointer) | `frontend-design` | `frontend-design-pointer` | This library's own UI-building skill vs a pointer to Anthropic's separate upstream skill of the same name: install command, fit and attribution only, no design guidance. |
| Go-To-Market / Go-to-Market Planner | `go-to-market` | `go-to-market-planner` | Assets vs plan: one writes the launch collateral, the other sequences the launch itself. |
| Informational-Interview Prep / Interview Prep | `informational-interview-prep` | `interview-prep` | A career-advice chat you requested vs a job interview you are being assessed in. |
| Insurance Claim / Insurance Claim Appeal | `insurance-claim` | `insurance-claim-appeal` | Adjacent stages: filing the claim vs fighting a denial, which needs the denial reason and different evidence. |
| Interview Prep / Source Interview Prep | `interview-prep` | `source-interview-prep` | Journalistic source interviews, including hostile ones, are a different craft from job interviews. |
| Interview Synthesis / User Interview Synthesis | `interview-synthesis` | `user-interview-synthesis` | General interview note synthesis vs the product-discovery research pipeline; overlapping but separately maintained for their own audiences. |
| Literature Review / Literature Review Builder | `literature-review` | `literature-review-builder` | Academic researcher writing for publication vs a student building an argued review from a reading list. |
| Meeting Prep (Live) / Meeting Prep Pack | `meeting-prep-live` | `meeting-prep-pack` | Connector-backed twin — one reads the real Calendar event and linked docs, the other builds the pack from what you paste. |
| Meeting Prep (Live) / S&OP Meeting Prep | `meeting-prep-live` | `sop-meeting-prep` | Name collision only: S&OP is supply-chain sales-and-operations planning, unrelated to general meeting prep. |
| Offer Letter / Property Offer Letter | `offer-letter` | `property-offer-letter` | Name collision only: a job offer to a candidate vs a buyer's cover letter to a property seller. |
| Open House Plan / The Open House | `open-house-plan` | `the-open-house` | Opposite sides of the same event: planning an open house as the seller's agent vs simulating one as the buyer being read by that agent. |
| Parent Conference Prep / Parent Teacher Conference Prep | `parent-conference-prep` | `parent-teacher-conference-prep` | Opposite sides of the same meeting — the teacher preparing to run it vs the parent preparing to get information out of it. |
| PM Weekly Review / Weekly Review Ritual | `pm-weekly-review` | `weekly-review-ritual` | A PM's weekly product review vs a personal GTD-style weekly ritual. |
| Policy Drafter / Privacy Policy Drafter | `policy-drafter` | `privacy-policy-drafter` | An internal policy people follow vs an external, legally-shaped privacy notice. |
| PR Description (Live) / PR Description Writer | `pr-description-live` | `pr-description-writer` | Both are variants of pr-description; the -live twin reads the real diff via the GitHub connector. |
| README Benefit Writer / README Writer | `readme-benefit-writer` | `readme-writer` | Rewriting an existing README so each feature reads as a user benefit, with a Your data section, vs writing a complete README from scratch with badges, usage and install sections. |
| Red-Team My Plan / Red-Team Review | `red-team-my-plan` | `red-team-review` | Stress-testing your own plan vs running a structured red-team review of someone else's. |
| Second Opinion Request / The Second Opinion | `second-opinion-request` | `the-second-opinion` | Name collision only: requesting a second medical opinion vs a thinking tool that argues against your own position. |
| Security Review / Vendor Security Review | `security-review` | `vendor-security-review` | Reviewing your own design vs assessing a third party and assigning a risk tier. |
| Site Check / Payment Application Check | `site-check` | `site-payment-application-check` | Name overlap on the words site and check only: diagnosing whether a website is down, vs checking a construction payment application before it is submitted. |
| The School Appeal / Uk School Admission Appeal | `the-school-appeal` | `uk-school-admission-appeal` | Rehearsing against a simulated appeal panel, vs preparing the written case, evidence table and hearing script for a UK admission appeal. |

## Retired names that still work

These resolve for `add`, `run`, and the MCP server — they are hidden from the catalogue and
point at their successor. See [docs/DEPRECATION.md](docs/DEPRECATION.md).

| Retired | Use instead | Retired on |
|---|---|---|
| `board-game-night-planner` | `game-night-planner` — Game Night Planner | 2026-08-21 |
| `debt-payoff-plan` | `debt-payoff` — Debt Payoff | 2026-08-21 |
| `demo-script` | `sales-demo-script` — Sales Demo Script | 2026-08-25 |
| `eulogy-writer` | `eulogy-and-obituary-writer` — Eulogy & Obituary Writer | 2026-08-25 |
| `experiment-designer` | `ab-test-planner` — A/B Test Planner | 2026-12-18 |
| `iep-goal-writer` | `iep-goal-support` — IEP Goal Support | 2026-12-18 |
| `jury-duty-guide` | `jury-duty-navigator` — Jury Duty Navigator | 2026-08-21 |
| `late-invoice-escalation` | `late-invoice-chaser` — Late-Invoice Chaser | 2026-12-18 |
| `lesson-plan-builder` | `lesson-plan` — Lesson Plan | 2026-12-18 |
| `new-manager-first-90-days` | `manager-first-90-days` — Manager First 90 Days | 2026-08-21 |
| `offsite-planner` | `team-offsite-planner` — Team Offsite Planner | 2026-08-25 |
| `pr-description-writer` | `pr-description` — PR Description | 2026-08-21 |
| `referral-program` | `referral-program-design` — Referral Program Design | 2026-08-21 |
| `saying-no` | `saying-no-kindly` — Saying No Kindly | 2026-08-25 |
| `security-threat-model` | `threat-model` — Threat Model | 2026-08-21 |
| `youtube-script` | `youtube-script-writer` — YouTube Script Writer | 2026-08-25 |

## Name families

Groups sharing a first word — where a guessed name usually lands. Skim the family before
assuming the skill you want is missing.

**`law-*`** (49)

- `law-arbitral-institution-comparison` · pm-law-arbitration — Prepare a comparison sheet of arbitral institutions for a deal or dispute: for each institution the points a client asks about (rules edition, how the tribunal is appointed, emergency and expedited procedures, language defaults, fees basis, scrutiny of awards, typical users), set out as a table of questions with the official source to check for each, and filled only from material supplied.
- `law-arbitration-clause-check` · pm-law-arbitration — Read an arbitration clause and report what it fixes and what it leaves open: institution and rules, seat, language, number and appointment of arbitrators, governing law of the contract and of the clause, pre-arbitration steps, interim relief, confidentiality, joinder and multi-contract issues, with the wording quoted.
- `law-bilingual-clause-aligner` · pm-law-bilingual — Set the English and Chinese versions of a contract side by side, clause by clause, and flag every place where the two say different things: an obligation in one and not the other, a different party, number, date, condition or degree of duty.
- `law-board-risk-memo-zh` · pm-law-chinese-clients — Write a one-page risk memo in Chinese for a client's directors or senior managers who are not lawyers: the matter in two lines, the three to five risks that matter with the likely consequence and the amount at stake as advised, what management must decide or do and by when, and what is still uncertain, drawn from the legal advice supplied.
- `law-bond-call-response` · pm-law-construction-advisory — Organise the response when a performance bond, advance payment guarantee or retention bond is called or a call is threatened: read the instrument's own terms, set out the facts and dates, list immediate practical steps, the questions for counsel in the place of the bank and the governing law, the communications to prepare and the evidence to secure.
- `law-chinese-document-summary` · pm-law-bilingual — Summarise a Chinese document in English for a colleague or client who cannot read it: what the document is, who issued it and when, what it says point by point, what it requires and by when, with uncertain passages, seals, handwriting and formulaic phrases marked.
- `law-claim-notice-drafter` · pm-law-construction — Draft a first notice of claim under a construction or engineering contract from the site facts: the event, when the party became aware, the clause relied on, what is claimed in time and money so far as known, the records being kept and the reservation of rights, in the form the contract requires.
- `law-client-alert-drafter` · pm-law-practice — Draft a client alert on a new law, regulation, case or policy document in English and Chinese from the source text supplied: what changed, who is affected, what to do and by when, with every statement tied to an article or paragraph of the source and anything the source does not say marked as open.
- `law-client-explainer-zh` · pm-law-bilingual — Turn an English advice note, term sheet or contract summary into a plain Chinese explanation that a Chinese client's business team can act on: what it means for them, what they must do and by when, what they must decide, and what is still open, with the legal terms kept alongside in both languages.
- `law-concession-offtake-review` · pm-law-investment — Give a concession, power purchase or offtake agreement a first read for an investor or contractor: term and conditions to effectiveness, tariff or payment and adjustment, availability and performance, take-or-pay, change in law and political events, termination and compensation on termination, government support and step-in, and how it lines up with the construction contract.
- `law-contract-notice-tracker` · pm-law-construction — Pull every notice obligation out of a construction or engineering contract into one table: who must notify whom, of what, in what form, within what period as the contract words it, and what the contract says happens if the notice is late.
- `law-data-transfer-questions` · pm-law-outbound — Prepare the fact-finding questions and the questions for PRC counsel on a transfer of data out of mainland China in a deal, dispute, investigation or group project: what data, whose, how much, where it goes and why, who can access it, what route may be needed, and what this means for disclosure, due diligence or document review.
- `law-dd-red-flag-report` · pm-law-investment — Turn due diligence findings into a red-flag report for a client's decision-makers: each issue with what was found and where, why it matters to value or risk, how it can be dealt with in the deal (price, condition, indemnity, warranty, walk away), and what remains unreviewed.
- `law-dd-request-list` · pm-law-investment — Draft a legal due diligence request list for an overseas energy or infrastructure target, tailored to the asset: corporate and title, the project agreements (concession, offtake, construction, operation, land), permits, financing and security, disputes, employment, environmental and social matters, each as a numbered request with why it is asked and its priority.
- `law-delay-chronology` · pm-law-construction — Build a dated chronology of a delay or disruption on a project from emails, letters, site diaries, minutes and programmes, in English or Chinese: one row per event with the source document beside it, the party acting, and gaps or contradictions between sources marked.
- `law-dispute-board-referral-outline` · pm-law-construction-disputes — Outline a referral to a dispute adjudication or avoidance board, or a response to one, from the contract and the facts: the dispute as it has crystallised, the board's jurisdiction under the clause, the decision sought, the facts with documents, the contractual argument by issue, the relief, and the procedural steps and periods as the contract words them.
- `law-document-review-protocol` · pm-law-arbitration — Write a first-pass review protocol for a bilingual document set in a dispute or investigation: the issues, the tags and what each means, how to handle Chinese-language items, chat messages, mixed-language threads and scanned documents, privilege and confidentiality flags, escalation, and quality checks.
- `law-enforcement-question-list` · pm-law-arbitration — Prepare the questions to put to local counsel about recognising and enforcing an arbitral award or judgment in a given place: the regime that applies, the procedure and court, documents and translations needed, time limits, grounds on which enforcement is resisted in practice, interim measures over assets, costs and likely duration, and what is known about the debtor's assets.
- `law-eot-claim-narrative` · pm-law-construction-disputes — Draft the narrative of an extension of time claim from a chronology and the contract: each delay event with what happened, the contractual ground relied on, the notices given, the effect on the works as the programme records show it, and the documents in support, leaving the delay analysis and the number of days to the delay expert.
- `law-epc-red-flag-review` · pm-law-construction — Give an EPC or design-and-build contract a first-pass risk read for one party: scope and employer's requirements, ground and design risk, time and liquidated damages, performance guarantees, caps and exclusions, payment and security, variations, termination, and disputes, each with the clause, the wording and why it needs attention.
- `law-financing-bankability-questions` · pm-law-investment — Prepare the questions lenders and export credit providers are likely to ask about a project's contracts, and check the documents supplied against them: completion risk and contractor credit, caps and securities, relief and compensation events, direct agreements and step-in, assignment by way of security, insurance, and termination payments.
- `law-force-majeure-notice-drafter` · pm-law-construction-advisory — Draft a notice of force majeure, exceptional event or change in law under a project contract from the facts: the event, the obligations affected, the contract's own definition and notice requirements, the relief claimed, mitigation steps and the evidence, in the form the contract requires.
- `law-governing-language-check` · pm-law-bilingual — Find and test the governing-language clause in a bilingual contract: which version prevails, whether the two versions agree about that, whether schedules, notices and amendments are covered, and where the contract is silent.
- `law-interface-risk-matrix` · pm-law-construction-advisory — Map the interfaces across a project's contracts (civil works, equipment supply, installation, grid or utility connection, operation and maintenance, fuel or feedstock) and show for each interface who carries the risk when one party's delay or defect affects another, what each contract says, and where nobody carries it.
- `law-jv-consortium-review` · pm-law-investment — Review a joint venture or bidding consortium agreement for a project from one member's side: scope split and interfaces, joint and several liability to the employer, how liability is shared inside, bonds and guarantees, decision-making, cash and profit sharing, default and step-in, exit, and consistency with the main contract.
- `law-listed-disclosure-questions` · pm-law-chinese-clients — Prepare the fact sheet and the questions for securities counsel when a listed client signs, varies, disputes or loses an overseas contract or investment: the facts that drive disclosure, timing against the counterparty's announcements, conflicting confidentiality clauses, and consistency with positions in the dispute.
- `law-local-counsel-instruction` · pm-law-outbound — Draft an instruction letter to local counsel in another jurisdiction: background, the client and the conflict check requested, the exact questions, assumptions, documents enclosed, the form of answer wanted, deadline, fee basis and cap requested, reporting line and confidentiality.
- `law-matter-glossary` · pm-law-bilingual — Build and maintain an English and Chinese term list for one matter: defined terms, party names, project and technical terms and recurring legal phrases, each with the chosen rendering, where it came from and what not to use.
- `law-matter-opening-checklist` · pm-law-practice — Prepare the papers to open a new matter: a party list for the conflict search with names in English and Chinese as officially written, corporate group and counterparties, a summary of what the search returned for the partner to decide, engagement scope, client identification items outstanding and the fee arrangement to record.
- `law-multi-jurisdiction-matrix` · pm-law-outbound — Set one set of legal questions across several jurisdictions in a single comparable table: the questions framed so each can be answered briefly, a column per jurisdiction filled only from local counsel's answers supplied, sources and confidence recorded, and differences that affect the deal drawn out.
- `law-outbound-approval-questions` · pm-law-outbound — Prepare the questions a Chinese company's team and its PRC counsel need to settle on approvals and filings for an outbound investment or overseas project: which authorities may be involved, what triggers each, sequence against signing and closing, foreign exchange steps, state-owned asset procedures where relevant, and how these become conditions in the deal documents.
- `law-overseas-bid-risk-questions` · pm-law-construction — Prepare the question list a Chinese contractor or investor should work through before bidding for an infrastructure or energy project abroad: the contract and its risk allocation, payment security, the employer and funding, local law and licensing, tax, labour and visas, currency, security and insurance, disputes and enforcement, each framed as a question with who can answer it.
- `law-particular-conditions-comparison` · pm-law-construction-advisory — Compare a contract's particular conditions against the standard form general conditions you supply, clause by clause: what was deleted, added or reworded, which party each change favours, and which changes touch time, money, risk or notices.
- `law-payment-certificate-tracker` · pm-law-construction-advisory — Build a tracker of applications, certificates and payments on a construction contract from the documents: each application with date and amount, what was certified and when, what was paid and when, deductions and the reason given, retention held and released, advance payment recovered, and where the contract's own periods were missed as worded.
- `law-pitch-tailoring` · pm-law-practice — Tailor a pitch or credentials statement to a request for proposal: read what the client asks for, match it to the firm's experience from the matter list supplied, choose and order the examples, draft the response sections in English and Chinese, and flag requirements the firm cannot evidence.
- `law-procedural-timetable-builder` · pm-law-arbitration — Turn a procedural order, tribunal directions or agreed timetable into a working task plan: each step with its date as ordered, the party responsible, what must be filed and in what form and language, the internal tasks and lead times behind it, and conflicts with holidays or other deadlines the team has listed.
- `law-quantum-claim-schedule` · pm-law-construction-disputes — Build a schedule of the money claimed in a construction dispute: each head of claim with the contractual basis, how the figure is made up, the documents that prove it, what is still estimated, and overlaps between heads, using only figures supplied.
- `law-regional-counsel-question-pack` · pm-law-chinese-clients — Assemble the questions to put to local counsel for a project or investment in a given region (the United Kingdom, continental Europe, the Middle East, Southeast Asia or Africa), organised by topic and by what tends to differ between legal traditions, so that a team working across several countries asks each the same things: every item a question, none answered.
- `law-research-memo` · pm-law-practice — Structure a research memo from the materials a trainee or paralegal has gathered: the question as asked, a short answer with its confidence, the facts assumed, the sources found with what each says, the analysis, what was not checked and what would change the answer.
- `law-sanctions-screening-questions` · pm-law-outbound — Prepare the screening questions for a transaction, counterparty or shipment that may touch sanctions or export controls: parties and ownership, goods, technology and end use, places, payment route and currency, the nexus to each regime that might apply, contract protections, and the points at which to stop and escalate.
- `law-settlement-options-paper` · pm-law-construction-disputes — Write an options paper for a client deciding whether and how to settle a project dispute: where the dispute stands, each option (continue, negotiate, mediate, settle on stated terms) with what it would cost, take and risk as the lawyer has assessed them, non-money terms that could be traded, the approvals the client needs, and the decision required, in English and Chinese.
- `law-soe-approval-paper` · pm-law-chinese-clients — Draft, in Chinese, the legal section of the paper a state-owned enterprise's team submits to its decision-making meeting for an overseas investment or project: the transaction, the contract structure, the main legal risks with the measures proposed for each, open points and conditions, and the external counsel's advice attributed and dated.
- `law-spa-sha-issues-list` · pm-law-investment — Build an issues list from a draft share purchase agreement or shareholders' agreement for one side: price mechanics, conditions and long-stop, warranties and limits, indemnities, governance and reserved matters, funding obligations, transfer restrictions, deadlock and exit, with the clause, the draft's position, the proposed position and fallback.
- `law-subcontract-back-to-back-check` · pm-law-construction-advisory — Check a subcontract against the main contract for gaps in the back-to-back position: scope, time and notice periods, payment and pay-when-paid, liability caps and damages, bonds, defects period, variations, termination, flow-down of main contract obligations and dispute resolution.
- `law-termination-notice-check` · pm-law-construction-disputes — Check a notice of termination, given or received, against the contract's own procedure: the ground relied on, prior notices and cure periods required, who must give it and to whom, form and method, timing as worded, and what the contract says each party must then do.
- `law-time-narrative-cleaner` · pm-law-practice — Turn rough time notes into clear billing narratives: one entry per task with what was done, on what and for what purpose, in the firm's or the client's required style, without changing the time recorded and without adding work that the notes do not show.
- `law-translation-review` · pm-law-bilingual — Review a legal translation between English and Chinese for shifts in meaning, not style: obligations strengthened or weakened, conditions dropped, defined terms broken, numbers, dates and party names changed, and ambiguity resolved one way without saying so.
- `law-variation-log` · pm-law-construction — Build a log of variations and change orders on a project from instructions, emails, minutes and quotations: what was instructed, by whom and with what authority, when, whether in the form the contract requires, whether priced, agreed, paid or disputed, and what notice was given.
- `law-witness-interview-guide` · pm-law-arbitration — Prepare an interview guide for taking a witness's account in Chinese for use in English-language proceedings, or the reverse: open questions in the witness's language by topic and document, the points each must cover, how the account will be recorded and translated, and what the interviewer must not do.

**`agent-*`** (33)

- `agent-access-policy-writer` · pm-agent-product — Draft the policy a business publishes for AI agents that visit its site or API on behalf of customers: what agents may read, what they may do, the checkout and account rules, rate limits, how an agent should identify itself, and where to ask.
- `agent-ads-guardrails` · pm-agent-product — Write the rules an AI agent must follow before it touches an advertising account: what it may read, what it may change within limits (bids, budgets, pausing) and what always needs a person (new campaigns, audiences, creative, billing), with daily caps, a change log and a rollback.
- `agent-checkout-readiness` · pm-muse — Review whether an AI agent buying for a customer can complete a purchase in your shop and report it truthfully: total and fees readable before payment, stock and delivery in text, refund terms findable, no pre-ticked extras, and a confirmation it can quote.
- `agent-chooser` · pm-agent-apps — Choose which AI agent app to use for a set of jobs: list what you need done, score each agent on whether it can do the job, act or only read, where it runs, what it costs and what it can reach, and name the one to start with and what to leave to a second.
- `agent-design-review` · pm-ai — Review an LLM agent design and find where it will be unreliable, expensive, or unsafe.
- `agent-era-pricing` · pm-agentnative — Redesign seat-based pricing for the agent era — when one human runs ten agents, per-seat models collapse.
- `agent-fleet-cost-review` · pm-agent-product — Review what a company's AI agents cost and what they return, agent by agent: spend, runs, tasks completed, human time saved or added, failure and rework rate, and an owner for each, ending in keep, fix, merge or retire.
- `agent-hiring-panel` · pm-2027 — Hire an AI agent the way you'd hire an employee — a role spec with success criteria, a structured work-sample interview run on your real tasks, reference checks (what do actual users report), probation KPIs, and termination criteria written before day one.
- `agent-impersonation-check` · pm-agent-apps — Check whether a message, call or approval request that claims to come from your AI agent, or from a business's agent, is real before you act on it: where it arrived, whether it matches something you asked for, what it wants, and how to confirm through a channel you already trust.
- `agent-inbox-rules` · pm-muse — Write the triage rules for an email address an AI agent reads and answers from: what it files, what it summarises, what it may reply to with a holding line, and what it must never agree to.
- `agent-incident-postmortem` · pm-agentops — Run a blameless postmortem for an incident caused by an AI agent or LLM feature — hallucinated facts shipped to users, runaway tool use, prompt injection, cost blowouts, or wrong actions taken autonomously.
- `agent-kill-switch-plan` · pm-duet — Prepare, before you need it, the runbook for stopping a proactive agent that is misbehaving: how to pause it in seconds, which connections to revoke in what order, how to check what it did, who to tell, and how to restart safely.
- `agent-memory-audit` · pm-muse — Audit what a hosted AI agent has stored about you and about the people you mention: pull the memory, sort it into keep, correct, delete and never store, and write the exact requests that make the agent do it.
- `agent-metrics-verifier` · pm-agent-apps — Check the numbers an AI agent reports from a dashboard, such as web analytics, an ads account or a shop, against the source before anyone acts on them: same date range, same metric definition, same filters, same currency and time zone.
- `agent-mistake-recovery` · pm-agent-apps — Recover when your AI agent has done the wrong thing in the world: booked the wrong date, bought the wrong item, sent a message to the wrong person, or cancelled something it should not have.
- `agent-negotiation-brief` · pm-agentnative — Brief an AI agent that will negotiate for you with another party's agent or a person (a refund, a price, a meeting time, a contract term): your goal, your opening, your limits, your walk-away point, what it must never reveal, and when it must come back to you.
- `agent-observability-spec` · pm-agentops — Specify the tracing, metrics, and alerting for an AI agent or LLM feature in production.
- `agent-output-review` · pm-method — Review work that another AI agent produced, the way a careful supervisor would: check it against the task, verify its claims instead of trusting its summary, and decide whether to accept, send back or escalate.
- `agent-project-file` · pm-agentnative — Set up the project file an AI agent keeps for work that runs over days or weeks: the goal, the definition of done, milestones, the current state, decisions made, open questions, and the exact point to resume from after an interruption.
- `agent-query-letter` · pm-authors — Write a query letter to a literary agent from the author's own book: the hook, a short pitch that shows character, stakes and voice, the book's category and length, and a brief biography with only true credentials.
- `agent-readiness-audit` · pm-agentnative — Audit whether AI agents can actually use your product — docs, APIs, onboarding, errors, and discoverability, evaluated from a non-human user's perspective.
- `agent-ready-business-page` · pm-agent-product — Write the facts page a small business publishes so AI agents and assistants give customers the right answers about it: opening hours with exceptions, prices, what is and is not offered, booking and cancellation terms, contact routes, and the date each fact was checked.
- `agent-scheduled-task-spec` · pm-muse — Turn 'do this every week' into a written spec for a recurring task that an agent runs on its own schedule: the trigger, the one job, what counts as nothing to report, the budget, the stop condition and the review date.
- `agent-severance` · pm-2027 — Offboard an AI agent the way you'd offboard an employee — inventory what it knew and touched, export then purge its memory, revoke every credential and access grant, and write the handover for its successor (human or agent).
- `agent-spec` · pm-ai — Specify an autonomous or tool-using AI agent before building it.
- `agent-spending-mandate` · pm-agentnative — Write a spending mandate that lets an AI agent buy things for you within strict limits: what it may buy, from whom, up to how much per purchase and in total, until when, and what needs your yes.
- `agent-store-listing` · pm-agent-product — Write the listing for an AI agent, connector or skill in an agent directory or app store: the one-line promise, what it does and does not do, every permission it asks for with the reason, what it costs, screenshots to take and the review notes.
- `agent-subscription-audit` · pm-agent-apps — Audit the AI assistant and agent plans you pay for: list each with its price and what you used it for in the last month, find where two plans do the same job, and decide what to keep, downgrade or cancel.
- `agent-switch-plan` · pm-agent-apps — Plan a move from one AI agent app to another without losing or doubling anything: what the old agent remembers, the scheduled tasks it runs, the accounts it can reach and the payment methods it holds, what to recreate, what to drop, and the order to switch off.
- `agent-to-agent-brief` · pm-agent-apps — Brief your AI agent for an exchange with another party's agent that is not a negotiation, such as booking, rescheduling or a support request: what it may share about you, what it must get in writing, how it checks who it is dealing with, and when it hands back to you.
- `agent-traffic-metrics` · pm-agent-product — Write the measurement plan for AI agents that visit your product on behalf of customers: how to tell them from people and from crawlers, the funnel an agent goes through, the success and harm metrics, and what to log.
- `agent-usage-budgeter` · pm-muse — Rank the recurring jobs you have given an AI agent by how much of your plan each one uses and what it gives back, then say what to cut, slow down or merge first.
- `agent-wallet-setup` · pm-agent-apps — Set up the payment method an AI agent may use before it buys anything: which card or token to give it, a cap per purchase and per month, which merchants and categories it covers, when it expires, the alerts to switch on at the bank, and what to do if it is misused.

**`the-*`** (32)

- `the-2-minute-launch` · pm-focus — Break the paralysis on the thing you keep not starting with a 2-minute launch sequence — a countdown into motion before the resistance can win.
- `the-boring-answer-detector` · pm-thinking — Scan a plan, draft, or idea for the generic, textbook, everyone-would-say-that lines — and push each toward something sharper and more specific.
- `the-car-dealership` · pm-simulators — Simulate the car-buying gauntlet before you walk in — the four-square worksheet, the payment-question trap, the trade-in shuffle, and the finance office's second sales floor, all run against your actual deal.
- `the-churning-customer` · pm-simulators — Simulate the exact customer who will quietly cancel in month 4 — their internal monologue through the lifecycle and the honest exit interview they never gave you.
- `the-due-diligence-call` · pm-simulators — Simulate the due-diligence call where an acquirer's or investor's analyst takes your metrics apart — the questions behind the spreadsheet, the moment a number wobbles, and a debrief on which answers create risk.
- `the-ethics-board` · pm-simulators — Simulate defending your study or protocol before an ethics committee — the consent-comprehension probe, the vulnerable-participant challenge, the minimal-risk fight, the data-retention question you did not prepare for — with a debrief mapping every wobble to the protocol section that needs rewriting.
- `the-ick-decoder` — Figure out whether 'the ick' about someone you're dating is a real incompatibility, a genuine red flag, or an anxious/avoidant self-sabotage pattern worth pushing through — by interrogating the specific ick honestly.
- `the-insurance-adjuster` · pm-simulators — Simulate the adjuster's settlement call after your accident or loss — the recorded-statement asks, the quick-settlement anchor, the friendly minimization — run against your actual claim, with a debrief on every answer that shrank it.
- `the-journalist-call` · pm-simulators — Simulate a hostile-but-fair journalist interview about your company or announcement — the questions you fear, live follow-ups on every dodge, then the story they'd file.
- `the-loan-officer` · pm-simulators — Simulate the mortgage or business-loan underwriting conversation before you have it for real — the deposit-source probe, the any-other-debts completeness test, the casual question about your job plans that can sink the file — run against your actual numbers, with a debrief on every answer that raised a flag.
- `the-maintainers-no` · pm-maintainer — Say no as an open-source maintainer without burning contributors or yourself — the feature that doesn't fit, the PR that took someone a weekend but can't merge, the company that wants free support, the fork suggestion said kindly.
- `the-one-thing` · pm-focus — Cut a full plate down to the single highest-leverage move — the one thing that, done today, makes everything else easier or unnecessary.
- `the-open-house` · pm-simulators — Simulate the open house and the listing agent's read of you — the questions that profile your budget and urgency, the staging that hides what inspection finds, and the offer-pressure choreography, run before you fall in love with anything.
- `the-org-simulator` · pm-2027 — Stress-test a proposed org change before announcing it — simulate who gains, who loses, who blocks, where friction erupts in the first 90 days, and run the memo leak test: how does this land when it leaks before you announce it? Use when planning a reorg, changing reporting lines, merging or splitting teams, moving a function, or 'how will this org change land?'.
- `the-planning-committee` · pm-simulators — Simulate defending your planning application before the committee that decides it — the neighbour objections read into the record, the character-of-the-area catch-all, the parking pile-on, the councillor with a pet issue — run against your actual scheme, inside a three-minute speaking slot.
- `the-price-pushback` · pm-simulators — Simulate the client who grinds on your price — the budget theater, the competitor quote, the scope squeeze — against your actual offer, with a debrief on where you caved and what holding would have sounded like.
- `the-procurement-gauntlet` · pm-simulators — Simulate enterprise procurement and security review of your product before your first big deal meets it for real — the questionnaire, the gaps, the deal-slowing findings.
- `the-promotion-committee` · pm-simulators — Simulate the calibration meeting that discusses your promotion after your manager leaves the room — the debate, the packet's holes, the verdict.
- `the-ruthless-editor` · pm-craft — Run any draft through the editor who owes you nothing — the buried lede surfaced, the throat-clearing cut, the hedges un-stacked, every paragraph made to answer so what — with a target of 30% shorter and the voice intact.
- `the-school-appeal` · pm-simulators — Simulate a school-place appeal panel before you face the real one — the two questions the panel is actually deciding, the probe that separates grounds from feelings, the prejudice balance your case must tip — run against your actual reasons, with a debrief on which answers built a case and which only expressed one.
- `the-second-opinion` · pm-thinking — Deliberately take the opposite position from your leaning and make you defend yours — a forced second opinion that isn't just an echo.
- `the-skeptic-and-the-believer` · pm-thinking — See an idea through two committed extremes — a true believer and a hard skeptic — so you get the full range before settling in the middle.
- `the-strong-no` · pm-thinking — Find the real reason to NOT do the exciting thing you're about to commit to — the honest case against, before the excitement carries you in.
- `the-thesis-defense` · pm-students — Simulate your thesis defense before the real one — a committee of examiner archetypes probing YOUR actual thesis, the questions you hoped nobody would ask, and a debrief with preparation priorities.
- `the-third-answer` · pm-thinking — Push past the first few obvious answers to a question and surface the non-obvious idea worth having.
- `the-time-capsule` · pm-2027 — Write a sealed memo to your future self or successor — the honest state of things, falsifiable predictions with confidence levels, and the advice you suspect they'll need — with an open-on date and a scoring ritual for when it's opened.
- `the-understudy` · pm-2027 — Study 3-5 samples of the user's real writing and decisions, build an explicit 'how you think' profile, then draft new work as their understudy — always with a 'what I couldn't infer about you' list so the gaps are visible instead of guessed.
- `the-union-table` · pm-simulators — Simulate a collective-bargaining session from either chair — the package-versus-item trap, the caucus break used as a weapon, the mandate check, the costing challenge, the last-minute add — run against your actual negotiation, with a debrief on every concession that left the table unpaid-for.
- `the-vibe-check` · pm-newgen — Harden a vibe-coded app before strangers use it — the audit for prototypes built fast with AI: exposed secrets, missing auth checks, unvalidated input, data with no deletion path, and the five embarrassing holes every weekend build has.
- `the-visa-interview` · pm-simulators — Simulate a consular visa interview — the 90-second assessment, the questions behind the questions, and a debrief on which answers helped and hurt.
- `the-worry-decompiler` · pm-focus — Turn an anxious spiral into a concrete list — separate the specific worries from the vague dread, sort what you can act on from what you can't, and get one action.
- `the-year-of-firsts` · pm-grief — Get through the first year after losing someone — the birthdays, holidays, and ordinary triggers that ambush you — with a gentle plan for the hard days instead of being blindsided.

**`data-*`** (11)

- `data-analysis-standard` · pm-top-50 — Structure a product data analysis, metric deep-dive, funnel analysis, or cohort study.
- `data-breach-response` · pm-scam-defense — Respond to your data being breached — triage by what actually leaked, the freeze/rotate/monitor ladder in the right order, and the calibrated watchfulness that follows, without panic or paralysis.
- `data-broker-removal` · pm-digital-safety — Get your personal info off people-search and data-broker sites — a prioritized opt-out plan that targets the sites that matter and keeps them from reappearing.
- `data-cleaning-pass` · pm-cowork — Clean a messy dataset methodically — the profiling pass that finds what's actually wrong (dupes, format drift, phantom spaces, mixed types), the fix order that doesn't corrupt while correcting, and the log that makes the cleaning defensible.
- `data-contract` · pm-dataeng — Define a data contract between a producer and consumers of a dataset/event/API.
- `data-labelling-guideline` · pm-ml-engineering — Write a labelling guideline for an annotation task: the label definitions, decision rules for hard cases, worked examples and counter-examples, what to do when unsure, and how disagreements are adjudicated and measured.
- `data-pipeline-spec` · pm-data — Design an ETL/ELT data pipeline specification.
- `data-quality-audit` · pm-data — Audit a dataset for the quality problems that silently break analysis — missingness, duplicates, outliers, type and range errors, consistency, and freshness — and produce a prioritised fix list.
- `data-quality-checks` · pm-dataeng — Design the data quality checks for a table or pipeline across the standard dimensions.
- `data-retention-policy` · pm-compliance — Build a data retention and deletion schedule grounded in legal basis.
- `data-slide-design` · pm-cowork — Design slides where the data makes the argument — the takeaway-titled chart, the one-chart-per-slide rule, the annotation layer that guides the eye to the point, and the honesty pass on projected data.

**`decision-*`** (11)

- `decision-autopsy` · pm-warroom — Judge a past decision by its PROCESS, not its outcome — because good decisions lose and bad decisions win, and teams that can't tell the difference learn the wrong lessons.
- `decision-forensics` · pm-method — Reconstruct the decision actually made in a messy Slack, email, or meeting thread into a proper decision record — commitments named, silent assumptions surfaced, non-decisions called out.
- `decision-helper` · pm-personal — Help me decide between options with a weighted pros/cons that actually reaches a recommendation — not just two lists.
- `decision-journal` · pm-essentials — Record decisions the way good judgment compounds — the reasoning, the alternatives, the probabilities, and what would change your mind, written down BEFORE the outcome arrives, then reviewed against reality.
- `decision-letter-to-family` · pm-social-work — Write a letter to a person or family explaining a decision made about them in plain words: what was decided, why, what it means for them from tomorrow, what they can do if they disagree and who to talk to.
- `decision-log-setup` · pm-cowork — Set up the team decision log that ends relitigation — the one-line-per-decision format (what, why, who, when, reopening rule), the capture moments wired into existing rituals, and the lookup habit that makes it pay.
- `decision-meeting-format` · pm-cowork — Run meetings that actually decide — the pre-read-then-decide format, the options-on-the-table rule, the decider named before debate starts, and the recorded-or-it-didn't-happen close.
- `decision-memo` · pm-business — Write a crisp decision memo that drives a clear decision, not a discussion.
- `decision-panel` · pm-thinking — Run a decision past a panel of clashing advisors — an optimist, a pessimist, a numbers person, an ethicist, and future-you — then get a chair's verdict.
- `decision-tree-solver` · pm-calculators — Turn a fork-in-the-road decision into a computed expected-value tree — settle or sue, launch or wait, fix or replace — rolled back by the bundled script, with the break-even probability where the answer flips.
- `decision-when-tired` · pm-focus — Make a decent decision when you're too depleted to think well — a low-energy protocol that protects you from bad tired-brain choices.

**`figma-*`** (10)

- `figma-annotation-guide` · pm-figma — Generate structured developer handoff annotations for a Figma screen or component.
- `figma-component-audit` · pm-figma — Audit a Figma component library for consistency, coverage gaps, and naming issues.
- `figma-design-brief` · pm-figma — Write a structured design brief for a Figma design task from a product requirement or feature request.
- `figma-design-critique-pm` · pm-figma — Runs a PM-perspective design critique focused on product outcomes and user goals, not aesthetics.
- `figma-design-qa` · pm-figma — Runs a pre-handoff QA checklist on a Figma design before it goes to engineering.
- `figma-design-review` · pm-figma — Runs a structured PM design review against product requirements.
- `figma-prototype-plan` · pm-figma — Plan prototype interactions and flows for user testing in Figma.
- `figma-spacing-system` · pm-figma — Design a spacing and layout token system for a Figma design system.
- `figma-user-flow-planner` · pm-figma — Plan user flows and screen states for a Figma design before any designing starts.
- `figma-variant-matrix` · pm-figma — Define component variants and states systematically for Figma.

**`site-*`** (10)

- `site-analysis-report` · pm-architecture — Analyse a site before designing on it — what is physically there, what the law and the neighbours allow, and which constraints will actually shape the building.
- `site-check` · pm-live — Answer 'is this site down or is it just me' properly — curl status/timing diagnostics, DNS cross-check, and TLS certificate reads, assembled into a where-it's-broken diagnosis.
- `site-daily-record` · pm-contract-manager — Turn a site team's rough notes, messages and photo captions into a daily record that will stand up later: weather, labour and plant by activity, work done, deliveries, instructions received, delays and their stated cause, visitors and safety events.
- `site-early-warning-notice` · pm-contract-manager — Draft an early warning or first notification of an event on site that may affect time, cost or quality: what happened, when the team became aware, the likely effect, what is being done and what is needed from the other side.
- `site-instruction-confirmation` · pm-contract-manager — Write the same-day confirmation of an instruction given orally or by message on site: who said what, when and where, what the team understands it must do, the likely effect on time and cost, and a request to confirm or correct.
- `site-monthly-record-pack` · pm-contract-manager — Assemble the month's site records into one indexed pack for the contract file: progress against programme, labour and plant histograms, events and notices, instructions and variations, photographs by location, and open issues.
- `site-notices-register` · pm-contract-manager — Build and maintain the register of notices on a construction contract from the site side: every notice sent and received, the clause it was given under, the date, how it was served, the reply due, and the events that have happened with no notice yet.
- `site-payment-application-check` · pm-contract-manager — Check an interim payment application before it is submitted, or a certificate or pay-less notice when it comes back: quantities and percentages against the progress records, rates against the contract, variations with their status, materials on site, retention, previous payments and the arithmetic.
- `site-safety-briefing` · pm-construction — Produce a toolbox talk or pre-task safety briefing from the day's planned construction work.
- `site-survey-job-scope` · pm-local-services — Turn site visit notes into a written job scope for a domestic service job: what was found, what will be done, what is excluded, access and preparation, materials, time, and the questions still open before pricing.

**`podcast-*`** (8)

- `podcast-edit-notes` · pm-podcasters — Write edit notes for a recorded episode: what to keep, cut and move, with timestamps, the structure after the edit, pickups to record, and the technical clean-up required.
- `podcast-episode-outline` · pm-podcasters — Outline a podcast episode before recording: the one thing the listener takes away, a cold open, segments with timings, the questions or beats in each, transitions, and the close with a single call to action.
- `podcast-guest-pitch` · pm-podcasters — Write a pitch inviting someone to be a guest on your podcast, or pitching yourself as a guest on another show: why them, why this show, the specific conversation proposed, what it asks of them, and an easy way to say yes.
- `podcast-guest-prep-brief` · pm-podcasters — Prepare for a podcast interview: a research summary from supplied sources, the story you want from this guest, a question plan with follow-ups, and the note sent to the guest beforehand.
- `podcast-season-plan` · pm-podcasters — Plan a podcast season: the theme or question for the season, the episode list with the job each does, guest and research needs, the production calendar and the batch-recording schedule.
- `podcast-show-concept` · pm-podcasters — Define a podcast before launch or at a relaunch: who it is for, the promise of every episode, the format and length, what makes it different in practice, and whether the host can sustain it.
- `podcast-show-notes` · pm-video — Turn a podcast episode transcript into show notes: a summary that makes someone want to listen, timestamped chapters, the guest's details, links mentioned, and quotes pulled exactly.
- `podcast-trailer-script` · pm-podcasters — Write a trailer for a podcast or a new season: under a set length, opening on a moment, saying who it is for and what they will get, when it starts, and how to follow.

**`therapy-*`** (8)

- `therapy-ending-summary` · pm-therapists — Write an ending or discharge summary at the close of therapy: what the client came with, what was worked on, what changed with any measures, what the client will keep doing, warning signs and how to return.
- `therapy-enquiry-replies` · pm-therapists — Write a set of replies for a therapist's enquiries and waiting list: first response to a new enquiry, no current availability, offer of an initial session, enquiry outside your competence with signposting, waiting-list update and a reply to someone who seems to be in crisis.
- `therapy-intake-summary` · pm-therapists — Turn intake or assessment notes into a structured summary a therapist can work from: presenting concerns in the client's words, history relevant to them, risk as assessed, strengths, the client's goals and a working formulation marked as provisional.
- `therapy-practice-policies` · pm-therapists — Draft a private practice's client-facing policies in plain language: fees and payment, cancellation and missed sessions, contact between sessions, confidentiality and its limits, record keeping, online sessions and endings.
- `therapy-referrer-letter` · pm-therapists — Write a letter from a therapist to a GP or referrer with the client's consent: reason for contact, a brief summary of the work, anything the referrer needs to act on, and what the client has agreed can be shared.
- `therapy-safety-plan-record` · pm-therapists — Document a safety plan made with a client and the risk conversation around it: what was asked, what the client said, the plan in the client's own words, who was informed and the follow-up agreed.
- `therapy-session-note` · pm-therapists — Write a therapy session note from rough jottings in the note format the practitioner uses (for example DAP, SOAP or BIRP): what was covered, what the client said and did, the practitioner's assessment, and the plan.
- `therapy-treatment-plan` · pm-therapists — Draft a treatment plan from an assessment: the problems to work on, goals the client would recognise, how progress will be measured, the interventions planned in the practitioner's model, session frequency and a review date.

**`context-*`** (7)

- `context-bankruptcy` · pm-2027 — Declare bankruptcy on a long-lived AI agent's accumulated memory — audit what it currently believes, separate ground truth from stale and wrong, purge deliberately, restate the truths that survive, and log what was lost.
- `context-budget` · pm-tokens — Plan a session's context window like the budget it is — what loads up front, what gets linked instead, what stays fetch-on-demand, and how to keep the stable prefix cache-friendly so repeated turns cost cents instead of dollars.
- `context-crusher` · pm-tokens — Compress tool outputs, logs, and JSON before they enter the context window — structural compression via a deterministic stdlib script (schema + samples + stats instead of 300 raw rows), no API, no summarization loss.
- `context-engineering-review` · pm-agentops — Review what an LLM feature or agent actually puts in its context window — and find what's bloating, missing, or fighting itself.
- `context-mode` · pm-engineering — Keep Claude Code sessions productive across resets with output filtering, session logging, and auto-resume.
- `context-switch-budget` · pm-cowork — Treat context switches as the budget line they are — the switch census (how fragmented the week really is), the batching moves that consolidate scattered same-kind work, the calendar defrag that turns Swiss cheese into slabs, and the switch-cost line for saying no.
- `context-switch-recovery` · pm-focus — Reconstruct where you were and what's next after an interruption, so a broken focus doesn't cost you the whole thread.

**`first-*`** (7)

- `first-100k-plan` · pm-wealth — Build a realistic plan to reach your first major savings/investing milestone — the hardest one — by focusing on the levers that actually move it: income, savings rate, and time.
- `first-90-days-out` · pm-reentry — Build a concrete plan for the first 90 days after release from incarceration — the ID, benefits, housing, check-ins, and money moves that have to happen in order, before they cascade into a crisis.
- `first-article-inspection-summary` · pm-manufacturing — Summarise a first-article or first-off inspection from the measurement results: each characteristic against its requirement, what passed, what failed or is marginal, the measurement method, and a recommendation for the approver.
- `first-client-contract` · pm-sidehustle — Put your first client agreement in writing — the eight clauses a simple service contract must have, in plain language a non-lawyer can use, with the blanks filled from your actual deal.
- `first-hire-plan` · pm-career — Plan your first hire — whether to hire at all yet, contractor vs employee, what role to hire, and how to do it right when you've never hired before.
- `first-issue-designer` · pm-oss-launch — Use when asked to create good first issues, prepare a repo for new contributors, turn a roadmap into starter tasks, or write issues that newcomers can actually finish.
- `first-maintainer-month` · pm-maintainer — Set up a new open-source project's first month so it can grow without eating its maintainer — the README that routes people correctly, CONTRIBUTING boundaries written before there are contributors, issue templates that pre-triage, a release rhythm, and the sustainability defaults (what you owe no one).

**`product-*`** (7)

- `product-description` · pm-ecommerce — Write a product description / listing that sells and ranks.
- `product-health-analysis` · pm-top-50 — Interpret product metrics against goals and surface actionable signals.
- `product-knowledge-graph` · pm-fieldwork — Turn a folder of PRDs, specs, research notes and decision records into a graph of documents and the links between them, built by the bundled script from real links and named terms, then answer questions by walking it.
- `product-launch-checklist` · pm-top-50 — Generate a comprehensive pre-launch, launch day, and post-launch checklist for any product release.
- `product-naming` · pm-uxwriting — Generate and evaluate names for a product, feature, or release.
- `product-positioning-doc` · pm-top-50 — Write a product positioning document and messaging framework.
- `product-recall-check` · pm-lifeadmin — Find out whether something you own — a car, appliance, car seat, food item, or gadget — is under a safety recall, and what to do about it.

**`client-*`** (6)

- `client-discharge-notes` · pm-veterinary — Write clear at-home care instructions for a pet owner after a veterinary visit, procedure, or hospitalization.
- `client-discovery` · pm-consulting — Run a consulting client discovery session — uncover the real problem, scope, and decision process.
- `client-offboarding` · pm-freelance — Wrap up a client project the right way — a clean handoff, a strong final impression, and the moves that turn a finished project into referrals and repeat work.
- `client-onboarding-kit` · pm-freelance — Build a smooth client-onboarding process that starts projects on the right foot — clear expectations, the info you need, and a professional first impression that prevents problems later.
- `client-progress-review` · pm-fitness — Write a progress review for a training client: what was planned, attendance, changes in the agreed measures, what the training log shows, what the client says, and the plan for the next block.
- `client-red-flags` · pm-freelance — Spot a bad client before you sign — the warning signs of the projects that turn into unpaid, scope-creeping nightmares, and how to screen, price, or decline them.

**`counsel-*`** (6)

- `counsel-contract-intake-triage` · pm-inhouse-counsel — Sort an incoming contract request from the business into a route: sign on the standard form, review by a paralegal against the playbook, review by a lawyer, or send outside.
- `counsel-legal-workload-report` · pm-inhouse-counsel — Turn a list of matters and requests into a report on the legal team's workload: volume by type and business unit, time to first response and to completion, what is stuck and why, and outside spend against budget.
- `counsel-obligations-register` · pm-inhouse-counsel — Turn a signed contract into a register of what each party must do after signature: obligation, who owes it, when or on what trigger, the internal owner, the evidence to keep and what follows if it is missed.
- `counsel-outside-instruction-letter` · pm-inhouse-counsel — Draft the letter that instructs a law firm on a new matter: background, the questions to answer, what is out of scope, the people, the deliverables, the fee arrangement and budget, reporting and billing rules.
- `counsel-outside-invoice-review` · pm-inhouse-counsel — Review a law firm's invoice against the engagement letter and billing guidelines: rates, staffing, block billing, vague narratives, duplicated work, disbursements and the budget.
- `counsel-playbook-check` · pm-inhouse-counsel — Compare a draft contract with the company's negotiation playbook, clause by clause: where the draft matches the preferred position, where it sits at a fallback, and where it is outside what the playbook allows.

**`customer-*`** (6)

- `customer-advisory-board` · pm-pmm — Plan and run a customer advisory board (CAB).
- `customer-incident-update` · pm-crisis — Write the customer-facing incident update during an outage — status-page post or email — that's honest about impact without over-promising.
- `customer-journey-map` · pm-top-50 — Build a customer journey map for a product, service, or experience.
- `customer-kickoff-plan` · pm-cs — Plan the start of work with a new customer: the kickoff meeting agenda, who does what on both sides, what success means and by when, the first two weeks day by day, and the risks to raise before they bite.
- `customer-outage-notice` · pm-crisis — Write clear customer-facing outage and service-disruption notifications.
- `customer-success-plan` · pm-top-50 — Build a joint customer success plan for a specific account.

**`design-*`** (6)

- `design-critique` · pm-design — Give structured, constructive feedback on any design using UX frameworks.
- `design-doc-review` · pm-fieldwork — Review a technical design document or RFC the way a careful senior reviewer would: restate what it proposes, test the problem statement, probe the alternatives, find the unhandled failure cases, and return comments ranked by how much they should block.
- `design-fee-proposal` · pm-interior-design — Write a fee proposal and scope letter for an interior design project: what the studio will do by stage, what is excluded, the fee and how it is calculated, expenses, procurement terms, the client's responsibilities and what triggers additional fees.
- `design-handoff-brief` · pm-advanced — Transform feature briefs into structured design briefs that give designers the context they need before opening Figma.
- `design-system-audit` · pm-design — Audit a design system for consistency, coverage, and quality.
- `design-system-generate` · pm-design — Generate a complete, accessibility-checked design system from scratch — colour ramps, type scale, spacing, elevation, and exports for CSS, Tailwind, design tokens, Figma, VS Code and PowerPoint.

**`email-*`** (6)

- `email-agent-preflight` · pm-seatbelt — Run the pre-flight checklist before an agent touches an inbox — the read-vs-send permission line, the injection-in-email-body threat, the send-guard rules, and the blast-radius limits that keep a compromised agent from mailing the company.
- `email-campaign` · pm-gtm — Write and sequence multi-email nurture or launch campaigns.
- `email-sequence` · pm-copy — Write a multi-email nurture/onboarding/launch sequence with a goal per email.
- `email-to-tasks` · pm-cowork — Convert an email (or a whole thread) into real tasks — the actual asks extracted from the prose, each with owner, deadline, and the done-test, so nothing lives in the inbox as its own reminder.
- `email-triage` · pm-operations — Triage a Gmail inbox down to only what needs you.
- `email-triage-system` · pm-cowork — Turn an overflowing inbox into a four-verb system — archive, reply-now, task, or park — with the two-minute rule enforced and a daily cadence that survives busy weeks.

**`financial-*`** (6)

- `financial-aid-appeal` · pm-students — Write a financial-aid appeal or scholarship request letter that aid offices act on — factual, documented, and specific about the ask.
- `financial-checkup` · pm-wealth — Run an annual (or anytime) financial health check across the key areas — so you catch problems and opportunities instead of drifting.
- `financial-due-diligence` · pm-finance — Generate a financial due diligence checklist and analysis framework for any investment, acquisition, or partnership.
- `financial-independence-roadmap` · pm-wealth — Map a realistic path toward financial independence — the number you'd actually need, your savings rate's massive effect on the timeline, and the honest tradeoffs.
- `financial-model-narrative` · pm-finance — Turn financial model outputs into a clear written narrative.
- `financial-statement-explainer` · pm-accounting — Explain a financial statement (P&L, balance sheet, or cash flow) in plain English.

**`job-*`** (6)

- `job-application` · pm-business — Tailors a CV and cover letter to a specific job description.
- `job-completion-report` · pm-local-services — Write the completion report handed to a customer after a job: what was done, what was found, parts and materials used, photos indexed, advice for looking after it, anything recommended next, and guarantee terms as the business gives them.
- `job-costing-review` · pm-local-services — Compare what a job was quoted at with what it actually cost: hours, materials, travel and extras, the margin achieved, why it differed, and what to change in future quotes.
- `job-description-writer` · pm-hr — Write a clear, inclusive, and structured job description for any role.
- `job-search-with-a-record` · pm-reentry — Run a job search when you have a criminal record — where to apply, when and how to disclose, and how to turn the question into a short, confident answer instead of a dealbreaker.
- `job-story-mapper` · pm-top-50 — Write Jobs-to-be-Done (JTBD) job stories and map customer jobs across functional, social, and emotional dimensions.

**`meeting-*`** (6)

- `meeting-action-extractor` · pm-essentials — Pull the action items and decisions out of meeting notes or a transcript — each with an owner, a due date, and enough context to become a ticket — plus the open questions.
- `meeting-cost-meter` · pm-cowork — Price meetings in money and focus — the attendee-hours × loaded-rate math, the recurring multiplier that turns a weekly 30-minutes into a real annual number, and the cost-vs-outcome read that decides what the price buys.
- `meeting-notes` · pm-top-50 — Structure and format meeting notes following PM best practices.
- `meeting-prep-live` · pm-cowork-live — Prepare the user for a REAL upcoming meeting by pulling the actual Calendar event, its attendees, the linked Drive docs, and the last email/Slack thread — then producing a brief.
- `meeting-prep-pack` · pm-cowork — Arrive at a meeting armed in fifteen minutes — the prep pack: what this meeting decides, your position with its reasons, the other attendees' likely stances, the questions to ask, and the outcome you're steering toward.
- `meeting-room-etiquette` · pm-cowork — Set the shared-space norms that end the small daily frictions — meeting room booking discipline (the ghost-booking cure), hybrid-call room behavior, the shared kitchen/space contracts, and the enforcement that works without a hall monitor.

**`social-*`** (6)

- `social-ad-campaign` · pm-social — Plan and write a paid social advertising campaign.
- `social-media-audit` · pm-social — Audit an existing social media presence across all active platforms.
- `social-media-strategy` · pm-gtm — Build a social media strategy for a brand, product, or creator.
- `social-work-assessment-writeup` · pm-social-work — Structure a social work assessment from visit notes and agency information: what was seen and said, what it means for the person or child, strengths and risks set side by side, the views of those involved, and analysis that leads to a recommendation.
- `social-work-case-note` · pm-social-work — Write a case note from a visit, call or meeting in a clear factual format: date, who, purpose, what was seen and said, the worker's analysis in a separate paragraph, and actions with owners.
- `social-work-supervision-prep` · pm-social-work — Prepare a social worker for case supervision: which cases to bring and why, the decision or dilemma in each, what has changed since last time, overdue actions and the worker's own wellbeing and caseload pressures.

**`deck-*`** (5)

- `deck-autopsy` · pm-vision — Autopsy a slide deck from photos or screenshots of its slides — the narrative arc, the numbers, and what each slide is hiding.
- `deck-from-doc` · pm-cowork-live — Turn the user's REAL doc into a slide deck — open the source, structure the narrative, and build the actual .pptx — not slide-writing tips.
- `deck-narrative-arc` · pm-cowork — Give a deck a spine the room can follow — the situation-complication-resolution arc, the tension that makes the recommendation feel necessary, the transitions that carry the thread between slides, and the arc-check that catches sag.
- `deck-outline-first` · pm-cowork — Outline a deck as headline sentences before opening the slide tool — each slide a claim that reads as an argument top to bottom, the audience-and-ask header, and the skim test that catches broken decks while they're still bullet points.
- `deck-review-rubric` · pm-cowork — Review a deck against a rubric instead of taste — the five dimensions (argument, evidence, density, arc, honesty), the severity-sorted feedback that separates broken from suboptimal, and the review conversation that improves the deck without rewriting it in the reviewer's voice.

**`dental-*`** (5)

- `dental-clinical-note` · pm-dentistry — Write a dental chart note that survives an insurance audit, a recall years later, and a colleague picking up the case cold — the finding, the justification, the consent conversation, and the materials, in the order a reviewer looks for them.
- `dental-emergency-triage` · pm-dentistry — Triage a dental emergency call so the right patient is seen today and the rest are safely scheduled — the red flags that are medical rather than dental, the questions that sort urgency, and the interim advice a receptionist can safely give.
- `dental-insurance-preauth` · pm-dentistry — Write a dental pre-authorisation request or claim narrative that gets approved the first time — the diagnosis, the documented failure of lesser treatment, and the attachments a reviewer needs, assembled in the order they assess them.
- `dental-recall-reactivation` · pm-dentistry — Build a dental recall and reactivation system that brings lapsed patients back without nagging — the segments worth contacting, the message that works for each, the cadence, and the measure that tells you whether it is working.
- `dental-referral-letter` · pm-dentistry — Write a dental referral letter a specialist can act on without ringing you back — the question you are actually asking, the findings and images that support it, and what you have already tried.

**`expense-*`** (5)

- `expense-audit` · pm-money — Audit spending to find leaks — recurring subscriptions, creep, and cuttable costs — ranked by impact.
- `expense-discipline` · pm-cowork — Submit expenses that sail through approval — the capture-at-spend habit, the policy-fluency that prevents rejections (thresholds, receipt rules, the pre-approval traps), the report assembled in minutes, and the approver-side rules for reviewing fairly and fast.
- `expense-filer` · pm-operator — Turn a pile of receipts into a filed expense report through a tool-using agent — extraction, policy checks, and categorization done for you; submission gated on your approval.
- `expense-policy` · pm-accounting — Write a clear company expense & reimbursement policy.
- `expense-sheet-design` · pm-cowork — Design an expense-tracking sheet that survives real receipts — the capture-at-spend habit, the category set that matches reimbursement or tax rules, the receipt-link discipline, and the month-end close that takes minutes because the work happened at spend-time.

**`home-*`** (5)

- `home-contractor-quote-decoder` · pm-decoders — Decode a home renovation or repair quote — allowances that aren't prices, exclusions that become change orders, payment schedules that shift risk, and what a comparable-bids check should cover.
- `home-energy-savings` · pm-lifeadmin — Cut your home energy bills with a prioritized plan — the free and cheap fixes first, then the upgrades that actually pay back.
- `home-inspection-decoder` · pm-lifeadmin — Make sense of a home-inspection report before you buy — what's serious vs cosmetic, what to negotiate, and what to investigate further.
- `home-maintenance-calendar` · pm-lifeadmin — Build a seasonal home-maintenance calendar so the small upkeep gets done before it becomes an expensive repair.
- `home-workout-builder` · pm-wellbeing — Build a home workout plan that fits your gear, time, and goal — a real weekly structure, not a random list of exercises.

**`personal-*`** (5)

- `personal-bio` · pm-personal — Write a professional bio in the three lengths you actually need.
- `personal-board-of-directors` · pm-personal — Five standing advisors — the Operator, the Skeptic, the CFO, the Coach, the Customer — debate your decision on paper and vote.
- `personal-operating-manual` · pm-focus — Write the manual for how you work best — your energy, triggers, communication style, and non-negotiables — to share with a manager, team, or partner (or to know yourself).
- `personal-statement` · pm-students — Write a personal statement for a university, grad-school, or job application that's specific, coherent, and unmistakably you — showing fit and motivation, not a résumé in prose.
- `personal-wip-limits` · pm-cowork — Cap your work-in-progress so things finish — the personal WIP limit (3 active outcomes, defended), the finish-before-start rule with its exceptions named, the parking lot for the overflow, and the throughput evidence that converts the skeptic.

**`pricing-*`** (5)

- `pricing-calculator` · pm-calculators — Model pricing scenarios — tiers, margins, break-even, and the revenue impact of a price change.
- `pricing-page-copy` · pm-pmm — Write pricing page copy that helps buyers self-select the right plan and convert.
- `pricing-sensitivity-model` · pm-top-50 — Van Westendorp price sensitivity, computed from real survey answers — crossings found by interpolation, not read off a chart by eye.
- `pricing-strategy` · pm-planning — Structure pricing strategy decisions, packaging options, and tier design for SaaS and digital products.
- `pricing-your-services` · pm-freelance — Design a freelance/consulting pricing structure — hourly vs day-rate vs project vs retainer chosen per engagement type, anchored packages, and the rules for saying the number out loud without flinching.

**`sales-*`** (5)

- `sales-battlecard` · pm-sales — Create a competitive sales battlecard for any competitor.
- `sales-demo-script` · pm-pmm — Write a product demo script that tells a value story instead of a feature tour — the buyer's-workflow storyline, the golden path rehearsed with fallbacks, the wow moment placed early, and the demo-death contingencies (backup video, reset state, narration bridge).
- `sales-enablement-kit` · pm-pmm — Build a sales enablement kit so reps can sell a product, feature, or launch confidently.
- `sales-forecasting-model` · pm-sales — Build a structured sales forecast framework for any business or team.
- `sales-page` · pm-copy — Write a long-form sales page that takes a cold reader to a purchase.

**`support-*`** (5)

- `support-a-friend-in-crisis` — Show up well for someone going through something hard — loss, illness, a breakup, a crisis — with the right words, the right presence, and concrete help, instead of freezing or saying the wrong thing.
- `support-macro` · pm-support — Write reusable support macros / canned responses that sound human, not robotic.
- `support-runbook` · pm-support — Write a support runbook for handling a recurring issue type consistently.
- `support-staffing-model` · pm-calculators — How many support agents does the queue actually need — Erlang C, computed, not 'tickets per agent' folklore.
- `support-the-bereaved` · pm-grief — Know what to actually say and do for someone who's grieving — the real help instead of the empty 'let me know if you need anything.' Use when asked what do I say to someone whose parent died, how do I support a grieving friend, what to write in a condolence, or how to help without making it worse.

**`team-*`** (5)

- `team-ai-rollout-plan` · pm-team-setup — Plan how a team adopts shared AI skills over 30 days: what to standardise first, who owns the shared context and skills, how people are onboarded, the rules for what the assistant may and may not do, and how to tell whether it is working.
- `team-budget-tracker` · pm-cowork — Track a team's budget so surprises die young — the commitment-based view (spent + committed + planned, not just invoiced), the category grain that matches how the team actually spends, the monthly close with its one-sentence read, and the forecast honesty for the year-end question.
- `team-context-interview` · pm-team-setup — Interview a team lead to build the shared context file that makes an AI assistant useful for the whole team: the product, customers, terminology, standards, templates and what the assistant must never do.
- `team-health-check` · pm-people — Runs a structured team health assessment across key dimensions.
- `team-offsite-planner` · pm-people — Plan a team offsite that earns its cost — the purpose split (connection vs decisions vs planning, weighted deliberately), an agenda that alternates work and air, the logistics runbook, and the follow-through that makes Monday different.

**`vendor-*`** (5)

- `vendor-breakup-email` · pm-cowork — End a vendor, freelancer, or service relationship cleanly — the notice email that cites the contract, the transition asks that protect your data and continuity, and the door-open close that costs nothing.
- `vendor-comparison-matrix` · pm-cowork — Compare vendors on a matrix that decides instead of decorates — the criteria weighted before the demos (so the shiny demo can't rewrite them), the evidence-based scoring with the marketing-vs-verified flags, the total-cost row that includes switching, and the reference-check questions that get honest answers.
- `vendor-contract-checklist` · pm-operations — Review a vendor/SaaS contract against a practical checklist before you sign.
- `vendor-evaluation` · pm-operations — Create a structured vendor evaluation framework for any procurement decision.
- `vendor-security-review` · pm-compliance — Run a third-party / vendor security review and assign a risk tier with required controls.

**`wedding-*`** (5)

- `wedding-budget` · pm-wedding — Build a wedding budget that survives to the wedding — allocation by real shares, the per-guest lever made explicit, the routinely-forgotten line items priced in from day one, and a contingency that isn't decorative.
- `wedding-logistics-planner` · pm-wedding — Plan the wedding day as the operation it is — the minute-level run sheet, the vendor call sheet, the who-handles-problems roster, and the buffer discipline that keeps the couple out of logistics on the day.
- `wedding-speech` · pm-lifeadmin — A best-man/maid-of-honour/parent wedding toast that actually lands — funny without roasting, moving without syrup, short enough that nobody checks their phone.
- `wedding-vendor-contract-decoder` · pm-wedding — Decode a wedding vendor contract — venue, photographer, caterer, band — before signing: deposits and their refundability, cancellation and postponement terms, the substitute-performer and force-majeure clauses, and overtime math.
- `wedding-vows-writer` · pm-family — Write personal wedding vows that sound like you — specific, heartfelt, and the right length — instead of generic or cheesy.

**`api-*`** (4)

- `api-docs-writer` · pm-top-50 — Write clear, developer-facing API documentation.
- `api-for-yourself` · pm-2027 — Publish 'how to work with me' as a literal API spec — endpoints (what to ask me for and what you'll get back), rate limits (meeting and interrupt tolerance), error codes (what happens when you surprise me Friday 5pm), auth (how to earn trust), and a changelog.
- `api-test-plan` · pm-qa — Plan tests for an API endpoint or service — functional, negative, and contract.
- `api-versioning-strategy` · pm-engineering — Write an API versioning strategy document for a service or API platform.

**`async-*`** (4)

- `async-decision-memo` · pm-operations — Run a decision asynchronously — the memo, the silent-read window, the comment protocol, and the deadline that makes it land without a meeting.
- `async-instead` · pm-cowork — Convert a meeting into async work that actually decides — the doc-plus-deadline format that replaces the room, the comment-window rules, the decision-closure step that async usually fumbles, and the honest test for what still needs synchronous.
- `async-standup-compiler` · pm-cowork-live — Compile the team's REAL updates into one async standup — pull what people posted in Slack (and moved in Notion/Linear), not a template for running standups.
- `async-update-format` · pm-cowork — Write status updates people actually read — the traffic-light-plus-narrative format (state first, story second), the blockers-are-asks rule, and the skimmable structure that respects a reader with thirty seconds.

**`board-*`** (4)

- `board-deck-narrative` · pm-business — Build the storyline and slide structure for a board presentation.
- `board-game-designer` · pm-tabletop — Take a board game idea from 'wouldn't it be cool if' to a playtestable prototype — core loop, tension source, components you can make tonight, balance starting-points, and a real playtest protocol with kill criteria.
- `board-minutes` · pm-business — Write formal board meeting minutes from an agenda, notes, transcript, or discussion summary.
- `board-pre-read` · pm-business — Write a board pre-read that's sent before the meeting so the meeting is about decisions, not status.

**`career-*`** (4)

- `career-changer-cv` · pm-cv — Write a CV for someone moving into a new field, leading with transferable evidence instead of job titles that do not match.
- `career-inventory` · pm-cv — Interview someone about their working life and turn the answers into a master CV inventory: every role, project and achievement with real numbers, before any CV is tailored.
- `career-ladder-map` · pm-career — Map where you are against the next level and build a concrete plan to close the gap.
- `career-pivot-plan` · pm-career — Build a realistic plan to change careers — mapping your transferable skills, the real gaps, and a bridge that doesn't require torching your income overnight.

**`case-*`** (4)

- `case-chronology-builder` · pm-social-work — Build a chronology from case notes, emails and reports: significant events in date order, each with its source and its significance for the person, so that patterns become visible.
- `case-closure-summary` · pm-social-work — Write a closure or transfer summary for a case file: why the service was involved, what was done, what changed, the risks that remain and who holds them, what the person has been told, and what should trigger a new referral.
- `case-for-support` · pm-nonprofit — Write a fundraising case for support that makes donors want to give.
- `case-study-writeup` · pm-consulting — Write a client case study that sells future work — challenge, approach, results.

**`changelog-*`** (4)

- `changelog-for-humans` · pm-cowork — Write changelogs and release notes readers actually benefit from — changes translated to so-whats, grouped by reader impact (breaking first, gifts second, plumbing last), with the upgrade path stated and the marketing kept honest.
- `changelog-from-commits` · pm-cowork-live — Write a human changelog from the REAL commit history — read the actual commit range via the GitHub connector, not a template.
- `changelog-generator` · pm-top-50 — Convert a git log, commit list, or release notes into a polished, user-facing changelog.
- `changelog-writer` · pm-devrel — Turn a list of changes, commits, or PRs into clean release notes / a changelog entry.

**`clinical-*`** (4)

- `clinical-case-summary` · pm-research — Write a structured clinical case summary or case presentation.
- `clinical-complaint-response` · pm-doctors — Draft a response to a patient complaint about clinical care: acknowledge, set out what happened from the record in date order, answer each point raised, say what has changed, and explain the next step if the patient remains unhappy.
- `clinical-supervision-prep` · pm-therapists — Prepare a therapist or counsellor for a supervision session: choose which clients to bring, frame a clear question for each, summarise only what the supervisor needs, and note the practitioner's own reactions worth exploring.
- `clinical-trial-protocol` · pm-health — Draft a clinical trial protocol synopsis with the elements regulators and IRBs expect.

**`code-*`** (4)

- `code-explainer` · pm-engineering — Explain what a piece of code does in plain English, at the depth the reader needs.
- `code-review-checklist` · pm-top-50 — Generate a tailored code review checklist for any pull request based on the language, type of change, and risk level.
- `code-review-guide` · pm-craft — Review a pull request or diff like a thoughtful senior engineer — prioritized, kind, and focused on what matters.
- `code-simplification` · pm-method — Simplify code that works — remove speculative abstraction, dead flexibility, and needless indirection while keeping behaviour identical and verified.

**`community-*`** (4)

- `community-appeal-and-thanks` · pm-faith-community — Write a fundraising or giving appeal letter for a community or faith group, and the thank-you that follows: the need in concrete terms, what a gift does, how to give, and thanks that say what the money did.
- `community-event-risk-checklist` · pm-faith-community — Build a practical risk checklist and day plan for a community event run by volunteers: what could go wrong, who is watching for it, what is in place, and who decides to stop or change the event.
- `community-management-playbook` · pm-social — Build a community management playbook for a brand's social media channels.
- `community-moderation-policy` · pm-social — Write a fair, enforceable community moderation policy.

**`company-*`** (4)

- `company-brief` · pm-jobsearch — Build a candidate's research brief on a company before an application or interview.
- `company-compare-same-definitions` · pm-investing-literacy — Use when asked to compare two annual reports, put two companies from the same sector side by side, or check whether two companies' adjusted numbers mean the same thing.
- `company-event-ops` · pm-cowork — Run a company event — the launch party, the customer day, the team celebration — as the operation it is: the goal that shapes every choice, the budget with its forgotten lines, the vendor and venue coordination, the run-of-show with owners, and the day-of roles that keep hosts hosting.
- `company-tailored-cv` · pm-cv — Produce a CV shaped for one target company and role: its applicant tracking system, the country's conventions, the sector's norms, its published values and the job ad, with every choice explained.

**`content-*`** (4)

- `content-calendar` · pm-gtm — Generate a structured content calendar for any brand, product, or creator.
- `content-pillar-audit` · pm-creator — Audit a creator's or brand's content pillars against what was actually posted and what performed: which pillars are fed, starved, or dead, which posts belong to no pillar, and whether to merge, cut or add one.
- `content-repurposer` · pm-top-50 — Turn one piece of content into a full multi-platform pack — X/Twitter thread, LinkedIn post, newsletter section, Instagram carousel, and a short-form video script — each rewritten natively for its platform, not copy-pasted.
- `content-style-guide` · pm-uxwriting — Create a content style guide / voice & tone guide so everyone writes consistently.

**`contract-*`** (4)

- `contract-red-flags` · pm-legal — Scan a contract you're about to sign in plain language — surface the clauses that could bite you, what they mean, and what to question or renegotiate.
- `contract-renewal-brief` · pm-procurement — Write the decision brief for one supplier contract coming up for renewal: what was bought and used, how the supplier performed, what the market now offers, the options to renew, renegotiate, re-tender or exit with the cost and risk of each, a recommendation and a negotiation position.
- `contract-renewal-tracker` · pm-procurement — Never get auto-renewed into another year again — the contract inventory with the dates that matter (notice deadlines, not renewal dates), the calendar system with decision-time buffers, and the renewal-decision ritual that renegotiates instead of rubber-stamping.
- `contract-review` · pm-legal — Review and summarise any contract or legal agreement.

**`creator-*`** (4)

- `creator-brand-kit` · pm-top-50 — Define a creator's brand foundation — niche, audience, positioning, content pillars, voice/tone, and bio — so every post is consistent and on-brand.
- `creator-deal-decoder` · pm-newgen — Decode a brand deal or UGC contract before signing — usage rights, exclusivity windows, whitelisting, payment terms, and kill clauses ranked 🔴🟡🟢 by what they can cost a creator, plus the counter-ask email.
- `creator-media-kit` · pm-creator — Build a creator's sponsorship media kit and brand-deal outreach — the one-pager brands ask for, plus a pitch email and a rate card.
- `creator-weekly-review` · pm-creator — Run a creator's weekly review from the past seven days of posts: what earned saves and shares, which hook and format carried it, what to repeat, what to stop, and three posts to make next week.

**`event-*`** (4)

- `event-budget-plan` · pm-events — Build an event budget that survives the event — every cost line including the ones people forget, the contingency sized to the actual risk, and the tracking that shows overspend while it can still be stopped.
- `event-run-of-show` · pm-events — Build the minute-by-minute run of show that lets an event run without the planner being asked anything — every cue, who owns it, what happens if it slips, and the version each supplier actually needs.
- `event-safety-plan` · pm-events — Produce the event safety documentation that satisfies a venue or licensing authority and actually works on the day — the risk assessment, crowd and capacity plan, emergency procedures, and the roles that must be filled.
- `event-vendor-brief` · pm-events — Brief an event supplier so they quote accurately and deliver what you pictured — the outcome, the constraints, the deliverables, and the questions you need answered in the quote.

**`executive-*`** (4)

- `executive-cv` · pm-cv — Write an executive or senior leadership CV and the matching board biography: scope, business results and governance up front, two to three pages, written for search firms and boards.
- `executive-presence` · pm-comms — Sharpen how you show up in high-stakes rooms — communicate with gravitas, concision, and confidence.
- `executive-summary` · pm-top-50 — Write an executive summary for any document, report, or proposal.
- `executive-update` · pm-strategy — Transform detailed product updates into concise executive briefings.

**`feature-*`** (4)

- `feature-definition-spec` · pm-ml-engineering — Write the specification for a machine learning feature or feature group so that training and serving compute the same thing: definition, source, entity and time semantics, freshness, defaults, ownership and tests.
- `feature-flag-guide` · pm-engineering — Write a feature flag management guide and lifecycle playbook for a service or team — covering flag taxonomy, creation checklist, rollout strategy, monitoring requirements, cleanup policy, and governance.
- `feature-prioritisation` · pm-top-50 — Apply prioritisation frameworks (RICE, MoSCoW, Kano, ICE, Opportunity Scoring) to rank features and backlog items.
- `feature-sunset-plan` · pm-planning — Plan the retirement of a product feature — the kill decision made honest, user migration, data handling, comms sequencing, and the code actually deleted.

**`interview-*`** (4)

- `interview-me` · pm-method — Elicit the real requirements by interviewing the requester BEFORE building or writing anything — one question at a time, until the brief is buildable.
- `interview-prep` · pm-jobsearch — Prepare for a specific interview at a specific company, not just 'an interview'.
- `interview-question-bank` · pm-recruiting — Build a structured, role-specific interview question bank with what good answers look like.
- `interview-synthesis` · pm-cowork — Turn a pile of interview notes into findings that survive scrutiny — the code-then-theme pass, the counting discipline (how many actually said it), the quote selection that illustrates instead of cherry-picks, and the confidence lines a small sample earns.

**`lab-*`** (4)

- `lab-deviation-record` · pm-biotech-lab — Document a deviation, out-of-specification result or unexpected event in a lab or facility: what happened against what should have happened, immediate containment, impact assessment on samples and data, cause analysis and proposed actions for the quality lead.
- `lab-meeting-data-update` · pm-biotech-lab — Prepare a short data update for lab meeting or a supervisor: the question, what was done since last time, the key result with one figure described, what it means, what is uncertain and what you want from the group.
- `lab-notebook-entry` · pm-biotech-lab — Turn messy bench notes into a complete lab notebook entry: aim, materials with lot numbers, what was actually done including changes from plan, raw observations, results with file locations, and what it means for the next step.
- `lab-sop-from-practice` · pm-biotech-lab — Draft a standard operating procedure for a routine lab or facility task from the way the team already does it: purpose, scope, responsibilities, materials, numbered procedure, records and what to do when something deviates.

**`layoff-*`** (4)

- `layoff-announcement` · pm-layoff — Write the layoff communications a leader has to get right once — the all-hands script, the affected/unaffected messages, and the external note, without corporate euphemism or legal risk.
- `layoff-communication` · pm-crisis — Plan and write the communications for a layoff or restructure with clarity and dignity.
- `layoff-financial-triage` · pm-layoff — The first-72-hours money plan after a layoff — runway computed, deadlines caught, bleeding stopped, in priority order.
- `layoff-first-72-hours` · pm-career — Steady the first 72 hours after being laid off — the practical, financial, and emotional moves in the right order, before panic-applying to everything.

**`long-*`** (4)

- `long-distance-relationship-plan` · pm-family — Build a plan to keep a long-distance relationship close and healthy — communication rhythms, visits, shared experiences, and a shared sense of the finish line.
- `long-running-task-plan` · pm-method — Plan a task that an AI agent will work on for hours or across several sessions: the goal as a checkable end state, milestones, what to write down at each checkpoint, when to stop and ask, and what the agent may and may not do unattended.
- `long-task-handoff` · pm-agent-apps — Hand a long task to an autonomous AI agent that will work for hours without you: the goal, what done looks like, the budget in time and money, checkpoints where it must stop and report, what it may not touch, and when to give up.
- `long-term-care-options` · pm-caregiving — Understand the long-term care options for an older or ill loved one — from in-home care to assisted living to nursing care.

**`model-*`** (4)

- `model-card` · pm-ai — Document a deployed ML/AI model so others can use it responsibly.
- `model-migration-plan` · pm-agentops — Plan the migration of an LLM feature from one model to another without breaking production.
- `model-prompt-pack` · pm-3d-explorer — Use when asked to write prompts for image-to-3D or text-to-3D tools, generate 3D models of a topic's parts, plan the assets for a 3D explorer, or build a labelled parts list with sources.
- `model-selection-advisor` · pm-ai — Choose the right LLM for a task by trading off quality, cost, latency, and constraints.

**`nursing-*`** (4)

- `nursing-care-plan` · pm-nursing — Draft a nursing care plan from an assessment: prioritised problems, a measurable goal for each, the nursing interventions with their rationale, and how and when each goal is evaluated.
- `nursing-family-update` · pm-nursing — Prepare a plain-language update for a patient's family or carer: what has happened, how the patient is now, what happens next, and what the family can do, checked against consent and what the nurse is allowed to share.
- `nursing-incident-report` · pm-nursing — Write a factual clinical incident report for a nurse: what happened in time order, what was observed, the immediate actions, who was told and when, with opinion and blame kept out.
- `nursing-shift-handover` · pm-nursing — Write a nursing shift handover for a ward, unit or community caseload in ISBAR order, patient by patient, with the sickest first, outstanding tasks timed and owned, and the risks the next shift must watch.

**`onboarding-*`** (4)

- `onboarding-buddy-plan` · pm-cowork — Design the buddy system that makes new-hire onboarding human — the buddy's actual job (context and safety, not training), the 30-day touchpoint plan, the ask-me-anything contract, and the buddy selection that avoids the two classic miscasts.
- `onboarding-copy` · pm-uxwriting — Write in-product onboarding copy that gets users to value fast.
- `onboarding-experiment-plan` · pm-learning-growth — Plan experiments on a product's first-run experience: find where new users drop, turn the biggest drop into a testable hypothesis, and define what success means beyond the first session.
- `onboarding-plan` · pm-hr — Create a structured 30/60/90-day onboarding plan for any new hire.

**`promoter-*`** (4)

- `promoter-draft` · pm-skill-promoter — Turn one recurring pattern from a promoter scan into a complete, reusable skill in this library's format: a SKILL.md with a strong trigger description, required inputs, a framework, an output template, quality checks, anti-patterns, and three worked examples derived from the user's real prompts, plus the bundle manifest.
- `promoter-publish` · pm-skill-promoter — Register a finished skill in this library and produce the complete release package: the bundle wiring and marketplace entry, the regenerated catalogue and exports, the headline count in every living document, the CHANGELOG entry, the gates to run, and the exact git and release commands.
- `promoter-scan` · pm-skill-promoter — Find the requests you keep making to your AI assistant by scanning Claude Code transcripts and claude.ai exports, clustering them by intent, and ranking each recurring pattern by how promotable it is into a reusable skill.
- `promoter-test` · pm-skill-promoter — Generate an evals file for a drafted skill and measure whether its trigger description fires on the right requests: five to eight phrases that should trigger it, five that should not, three golden input and output pairs, then precision and recall against the description, with a rewrite loop when precision is below 0.8.

**`prompt-*`** (4)

- `prompt-debugging` · pm-ai-native — Figure out why a prompt isn't working and fix it — diagnose the actual failure (ambiguity, missing context, wrong format, conflicting instructions) instead of randomly rewording.
- `prompt-library-builder` · pm-ai-native — Build a personal library of reusable prompts for the things you ask AI again and again — so you stop rewriting the same request from scratch.
- `prompt-optimizer` · pm-ai — Diagnose and rewrite an underperforming LLM prompt so it produces reliable, well-structured output.
- `prompt-regression-suite` · pm-agentops — Design a regression test suite that catches an LLM feature getting worse when the prompt, model, or context changes.

**`property-*`** (4)

- `property-investment-analysis` · pm-realestate — Analyze a rental / investment property's returns — cash flow, cap rate, cash-on-cash, ROI.
- `property-listing` · pm-realestate — Write a compelling, accurate real-estate listing description.
- `property-offer-letter` · pm-realestate — Write a buyer's offer cover letter to a seller to strengthen a real-estate bid.
- `property-tax-appeal` · pm-legal — Challenge an over-assessed property tax bill — check whether your assessment is too high, build the evidence, and file the appeal before the deadline.

**`public-*`** (4)

- `public-comment` · pm-gov — Draft a persuasive public comment on a proposed rule, regulation, or plan.
- `public-holidays` · pm-live — Look up public holidays for any country and year with zero API keys — the Nager.Date API via curl, with long-weekend detection and cross-country planning.
- `public-programme-plan` · pm-libraries-museums — Plan a public programme session for a library, museum or archive: audience, aim, the running order minute by minute, materials, staffing, access needs, how it will be promoted and how you will know it worked.
- `public-speaking-prep` · pm-comms — Prepare for a specific talk, presentation, or speech — a clear structure, a strong open and close, delivery and nerves handling, and a rehearsal plan — so you land it.

**`reference-*`** (4)

- `reference-check-script` · pm-recruiting — Run a rigorous candidate reference check that surfaces real signal.
- `reference-enquiry-reply` · pm-libraries-museums — Write a reply to a research or reference enquiry: restate the question, give the answer or what was found, list the sources searched including those that yielded nothing, and suggest next steps and other places to try.
- `reference-letter` · pm-lifeadmin — Write a credible, specific letter of recommendation or reference.
- `reference-request-kit` · pm-layoff — Secure strong references after a departure — who to ask, the ask messages, the briefing sheet that makes their reference specific, and the LinkedIn recommendation swap.

**`security-*`** (4)

- `security-deposit-recovery` · pm-renters — Get your security deposit back — the move-out documentation that wins disputes before they start, the itemized-deduction challenge, the demand-letter ladder, and the small-claims decision point.
- `security-incident-response` · pm-security — Run or document a security incident response — contain, eradicate, recover, and learn.
- `security-questionnaire-autofill` · pm-compliance — Draft answers to a vendor security questionnaire (SIG, CAIQ, or a custom sheet) from your real controls — fast, consistent, and honest about gaps.
- `security-review` · pm-security — Review a design, PR, or feature for security issues before it ships.

**`service-*`** (4)

- `service-catalog-entry` · pm-engineering — Write a service catalog entry for a microservice or internal platform service — covering service identity, purpose, architecture context, SLAs, API contract summary, data classification, dependencies, operational runbooks, and known limitations.
- `service-complaint-recovery` · pm-local-services — Handle a customer complaint for a local service business: understand what went wrong from both sides, decide the remedy, and write the reply and the follow-up, with a note for the business on what to change.
- `service-enquiry-reply` · pm-local-services — Reply to a new customer enquiry for a local service business: acknowledge the job, ask only the questions needed to quote, say what happens next and when, and offer a time.
- `service-round-schedule` · pm-local-services — Plan the week's jobs for a small service team: group by area, fit job lengths and arrival windows into working days, allow travel and buffer, assign people and kit, and produce the day sheets.

**`skill-*`** (4)

- `skill-fusion` · pm-advanced — Fuse two skills from this library into one hybrid brief for a task that sits between them — the meta-skill.
- `skill-plateau-breaker` · pm-learning — Diagnose why you've stopped improving at something and get a plan to break through the plateau.
- `skill-security-auditor` · pm-top-50 — Audit a Claude/Agent SKILL.md (or any AI skill / system prompt) for safety before installing or merging it.
- `skill-vetting` · pm-security — Vet an agent skill before installing it — read the SKILL.md and any scripts for the red-flag patterns (credential access, obfuscation, exfiltration, prompt injection), audit its blast radius, and produce a risk-tiered verdict.

**`spreadsheet-*`** (4)

- `spreadsheet-audit` · pm-cowork — Audit a spreadsheet before trusting it — the error hunt (hardcoded overrides, broken ranges, silent unit mixes), the fragility map (what breaks when rows are added), and the load-bearing-formula review that catches the mistake before the meeting does.
- `spreadsheet-audit-live` · pm-cowork-live — Audit the user's REAL spreadsheet by opening it in the Cowork sandbox — not by reading a description of it.
- `spreadsheet-handover` · pm-cowork — Hand over a spreadsheet so it survives its author leaving — the README tab that decodes the sheet's logic, the update runbook with sources and cadence, the fragility warnings, and the walkthrough that transfers the judgment.
- `spreadsheet-or-database` · pm-cowork — Decide honestly when a spreadsheet should become a database or app — the five outgrowth signals (concurrent editing, relational strain, permission needs, scale, process-in-comments), what staying costs vs what migrating costs, and the incremental escape paths.

**`sprint-*`** (4)

- `sprint-brief` · pm-delivery — Generate a structured sprint brief from sprint data and goals.
- `sprint-planning` · pm-top-50 — Structure and facilitate sprint planning sessions.
- `sprint-retro-facilitator` · pm-delivery — Run a sprint retrospective that produces real change — themes from what actually happened, honest start/stop/continue, and owned action items, not a vent session.
- `sprint-velocity-analysis` · pm-engineering — Analyze sprint velocity data and produce an engineering team health report covering delivery trends, capacity utilization, and improvement recommendations.

**`user-*`** (4)

- `user-interview-synthesis` · pm-discovery — Synthesises user interview transcripts into structured research findings.
- `user-journey-map` · pm-visuals — Map a user's journey through a product or experience, phase by phase, with their actions and how they feel.
- `user-research-synthesis` · pm-essentials — Analyze and synthesize user research findings into structured, actionable insights.
- `user-story-writer` · pm-top-50 — Write well-structured user stories with acceptance criteria and edge cases.

**`weekly-*`** (4)

- `weekly-notice-sheet` · pm-faith-community — Turn a pile of submitted notices into a weekly notice sheet or bulletin people will read: this week first, each item with what, when, where and who to contact, in the group's own voice and within a set length.
- `weekly-review-ritual` · pm-cowork — Install the weekly review that keeps work from managing you — the 30-minute Friday ritual: close the week's loops, sweep the capture points, choose next week's big three before the calendar chooses for you, and the two questions that compound.
- `weekly-rollup` · pm-duet — Roll a week of daily reports and agent activity into one honest weekly summary: trajectory against goals, what shipped with proof, the recurring blocker, and what to change next week.
- `weekly-unstuck` · pm-focus — A short weekly ritual that clears the mental backlog, picks the one thing that matters, and keeps you honest about your dependence on autopilot.


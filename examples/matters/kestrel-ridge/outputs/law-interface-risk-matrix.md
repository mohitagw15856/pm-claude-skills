# law-interface-risk-matrix: output on the sample matter

> Written by `gemma3:12b` on a laptop on 2026-12-18, with the skill loaded, in 187 seconds. Unedited. Not reviewed by a lawyer. The matter is invented.
> Papers given: 01-contract-extracts.md, 04-programme-and-payments.md, 06-subcontract-extracts.md, 09-investment-papers.md.

Okay, let's build the Interface Risk Matrix based on the provided documents. I'll follow the requested format and include assumptions/gaps.  I'll also include the Chinese translations in parentheses where appropriate.

**Please read the "Assumptions and Gaps" section at the end of this analysis carefully, as it highlights areas requiring further clarification.**

## Interface Risk Matrix (多合同界面风险矩阵)

| Interface | If A is late or defective, effect on B | What A's contract provides (clause) | What B's contract provides (clause) | Who bears the gap |
|---|---|---|---|---|
| **EPC Contract & Turbine Erection Subcontract** (EPC 合同与涡轮机安装分包合同) | Late turbine delivery delays erection, impacting overall project completion. (涡轮机交付延迟会延误安装，影响整个项目的完成时间。) | 8.4 (Extension of Time for Completion due to Employer delay/Exceptional Event); 20.1 (Contractor's Claims process) | 7 (Subcontractor Time); 9 (Subcontractor Claims - passes up Employer acts); 17 (Subcontractor's extension limited to Contractor's) |  Potentially Employer (if Employer delay caused the delay) or Contractor (if Exceptional Event).  Subcontractor's recovery limited by EPC Contract. (潜在的雇主（如果雇主的延误导致了延误）或承包商（如果发生特殊事件）。分包商的恢复受到 EPC 合同的限制。) |
| **EPC Contract & Grid Connection Agreement** (EPC 合同与电网连接协议) | Late grid connection prevents power sales, impacting revenue. (电网连接延迟会阻止电力销售，影响收入。) | 8.4 (Extension of Time for Completion due to Employer delay/Exceptional Event); 20.1 (Contractor's Claims process) | *Grid Connection Agreement details missing* (电网连接协议详情缺失) |  Employer (likely, as grid connection is outside EPC scope). (雇主（很可能，因为电网连接不在 EPC 范围之内）) |
| **EPC Contract & Power Purchase Agreement (PPA)** (EPC 合同与购电协议) | Late project completion prevents power sales, impacting revenue. (项目完成延迟会阻止电力销售，影响收入。) | 8.2 (Time for Completion); 8.4 (Extension of Time); 8.7 (Delay Damages) | *PPA details missing* (购电协议详情缺失) | Employer (likely, as PPA is a separate agreement). (雇主（很可能，因为购电协议是单独的协议）) |
| **Turbine Erection Subcontract & EPC Contract** (涡轮机安装分包合同与 EPC 合同) | Subcontractor delay impacts EPC completion, triggering EPC delay damages. (分包商的延误会影响 EPC 的完成，从而触发 EPC 的延误赔偿。) | 5 (Main Contract deemed known); 17 (Subcontractor's entitlement limited to Contractor's) | 8.2 (Time for Completion); 8.7 (Delay Damages) | Contractor (likely, as Subcontractor's entitlement is limited). (承包商（很可能，因为分包商的权利受到限制）) |
| **Turbine Erection Subcontract & Power Purchase Agreement (PPA)** (涡轮机安装分包合同与购电协议) | Subcontractor delay impacts project completion, indirectly affecting PPA revenue. (分包商的延误会影响项目的完成，间接影响购电协议的收入。) | 5 (Main Contract deemed known); 17 (Subcontractor's entitlement limited to Contractor's) | *PPA details missing* (购电协议详情缺失) |  Indirectly, Employer (through the EPC Contractor). (间接的，雇主（通过 EPC 承包商）) |

### Orphan Risks (无人承担的风险)

*   **Northern Zone Land Agreements:**  The lack of complete land agreements for the Northern Zone creates a risk of delays and cost overruns. (北方区土地协议的缺失会带来延误和成本超支的风险。)
*   **EPC Claims not listed in Data Room:** The absence of EPC claims in the data room suggests potential unmanaged disputes. (数据室中未列出 EPC 索赔表明存在潜在的未管理争议。)
*   **Dispute Board not appointed:** The Dispute Board has not been appointed, potentially delaying dispute resolution. (仲裁委员会尚未任命，可能会延误争议解决。)
*   **Termination payment schedule in PPA:** The lack of a termination payment schedule in the PPA creates uncertainty in the event of early termination. (购电协议中缺乏终止付款时间表，在提前终止时会造成不确定性。)
*   **Port Maren Strike:** The Contractor has not formally claimed for the Port Maren strike. (承包商尚未就 Port Maren 罢工提出正式索赔。)

### Date Chain (时间链)

| Milestone | Contract | Date | Depends on | Float |
|---|---|---|---|---|
| Access, Southern Zone | EPC | 1 Mar 2025 | N/A | N/A |
| Access, Northern Zone | EPC | 15 Apr 2025 | Access, Southern Zone | N/A |
| All foundations complete | EPC | 30 Nov 2025 | Access, Northern Zone | N/A |
| Substation energised | EPC | 28 Feb 2026 | All foundations complete | N/A |
| All turbines erected | EPC | 30 Apr 2026 | Substation energised | N/A |
| Completion | EPC | 30 Sep 2026 | All turbines erected | N/A |

### Cap Mismatch (限额不匹配)

*   EPC Delay Damages: USD 155,000/day, max 10% of Contract Price (USD 310,000,000 = USD 31,000,000). (EPC 延误赔偿：每天 155,000 美元，最高可达合同价格的 10%（3.1 亿美元 = 3100 万美元）。)
*   Subcontractor Delay Damages: EUR 20,000/day, max 10% of Subcontract Price (EUR 19,500,000 = EUR 1,950,000). (分包商延误赔偿：每天 20,000 欧元，最高可达分包合同价格的 10%（1950 万欧元 = 1950 万欧元）。)
*   Exposure:  Potential loss of revenue due to delayed power sales, potentially exceeding both caps. (风险：由于电力销售延迟而造成的潜在收入损失，可能超过这两个限额。)

### Coordination (协调)

*   EPC Contract: Engineer coordinates, with authority to instruct Variations (Clause 13.3). (EPC 合同：工程师负责协调，有权指示变更（第 13.3 条）。)
*   Subcontract: Contractor coordinates with Subcontractor. (分包商与分包商协调。)
*   *No explicit coordination clause between EPC and PPA.* (EPC 和 PPA 之间没有明确的协调条款。)

### Options to Put to the Client (向客户提出的选项)

*   **Wrap or Coordination Agreement:** A formal agreement to coordinate activities and risk allocation. (包装或协调协议：正式协议以协调活动和风险分配。)
*   **Aligned Dates:**  Synchronize key dates across contracts to avoid conflicts. (对齐日期：同步合同中的关键日期以避免冲突。)
*   **Interface Agreements:** Specific agreements addressing interface risks and responsibilities. (界面协议：专门针对界面风险和责任的协议。)
*   **Owner Contingency:**  Establish a contingency fund to cover risks not explicitly allocated. (业主应急基金：建立应急基金以覆盖未明确分配的风险。)

## Assumptions and Gaps (假设和差距)

*   **Grid Connection Agreement Details:**  The details of the Grid Connection Agreement are unknown, impacting the assessment of risk allocation for grid connection delays. (电网连接协议的详细信息未知，影响了对电网连接延误风险分配的评估。)
*   **PPA Details:** The details of the PPA are unknown, impacting the assessment of risk allocation for power sales delays. (购电协议的详细信息未知，影响了对电力销售延误风险分配的评估。)
*   **EPC Claims:** The full extent of EPC claims is unknown, as they are not listed in the data room. (EPC 索赔的全部范围未知，因为它们未列在数据室中。)
*   **Lender Technical Advisor Report:** The latest Lender Technical Advisor report is missing, which could contain critical information about project progress and risks. (贷款人技术顾问报告缺失，其中可能包含有关项目进度和风险的关键信息。)
*   **Northern Zone Land Agreements:** The full details of the Northern Zone land agreements are missing. (北方区土地协议的全部细节缺失。)
*   **Dispute Board:** The Dispute Board has not been appointed. (仲裁委员会尚未任命。)
*   **Port Maren Strike:** The Contractor has not formally claimed for the Port Maren strike. (承包商尚未就 Port Maren 罢工提出正式索赔。)



**Disclaimer:** This analysis is based solely on the provided documents and is for informational purposes only. It does not constitute legal advice. A thorough review of all relevant contracts and project documentation is necessary for a complete risk assessment.

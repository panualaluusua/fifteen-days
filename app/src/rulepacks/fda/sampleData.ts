// FDA sample set: synthetic SOPs and quality records plus the public FDA warning letter 320-27-18 (US government
// work, copied from fda.gov). Data only (the type import is erased), so the seed scripts can load it with
// `node --experimental-strip-types`. No patient or personal health data (constitution rule 4).
import type { SampleSet } from '../../core/sampleData';

export const fdaSampleData: SampleSet = {
  id: 'fda-demo',
  name: 'Tablet A 10 mg – FDA warning letter 320-27-18 (synthetic quality system)',
  sops: [
  {
    "sopId": "SOP-042",
    "title": "SOP-042 Deviation handling",
    "purpose": "Describes how deviations are recorded, assessed and escalated.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2025-04-01",
        "status": "Effective",
        "recorded": "2025-03-10",
        "note": "First release. Deviations are recorded within 5 business days."
      },
      {
        "version": "1.0",
        "effective": "2025-04-01",
        "status": "Effective",
        "recorded": "2025-03-12",
        "note": "First release. Deviations are recorded within 5 business days. (Typo fix.)"
      },
      {
        "version": "2.0",
        "effective": "2025-10-01",
        "status": "Effective",
        "recorded": "2025-09-20",
        "note": "Deviations are recorded within 3 business days; QA assesses impact."
      },
      {
        "version": "3.0",
        "effective": "2026-02-01",
        "status": "Effective",
        "recorded": "2026-01-28",
        "note": "Deviations are recorded within 3 business days; QA assesses impact and root cause."
      },
      {
        "version": "4.0",
        "effective": "2026-06-15",
        "status": "Effective",
        "recorded": "2026-06-10",
        "note": "Critical deviations are escalated to QA head within 24 hours."
      }
    ]
  },
  {
    "sopId": "SOP-017",
    "title": "SOP-017 Line clearance",
    "purpose": "Describes line clearance between packaging batches.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2024-05-15",
        "status": "Effective",
        "recorded": "2024-05-02"
      },
      {
        "version": "1.0",
        "effective": "2024-05-15",
        "status": "Retired",
        "retired": "2026-04-01",
        "recorded": "2026-04-01"
      }
    ]
  },
  {
    "sopId": "SOP-055",
    "title": "SOP-055 Cleaning validation",
    "purpose": "Describes cleaning validation for shared equipment.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2025-11-01",
        "status": "Effective",
        "recorded": "2025-11-20",
        "note": "Back-dated: effective before it was recorded."
      }
    ]
  },
  {
    "sopId": "SOP-060",
    "title": "SOP-060 Training matrix",
    "purpose": "Describes the training matrix for GMP roles.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "",
        "status": "Effective",
        "recorded": "2025-06-01",
        "note": "Effective Date intentionally missing (broken metadata case)."
      }
    ]
  },
  {
    "sopId": "SOP-070",
    "title": "SOP-070 Equipment calibration",
    "purpose": "Describes calibration of measuring equipment.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2025-08-15",
        "status": "Effective",
        "recorded": "2025-08-01"
      }
    ]
  },
  {
    "sopId": "SOP-031",
    "title": "SOP-031 Out-of-specification (OOS) investigation",
    "purpose": "Describes the investigation of out-of-specification (OOS) and out-of-trend laboratory results, phase I laboratory investigation and phase II full-scale investigation, and the link to deviation and CAPA.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2024-09-01",
        "status": "Effective",
        "recorded": "2024-08-20",
        "note": "Phase I laboratory investigation only. An OOS may be invalidated when an assignable laboratory cause is suspected."
      },
      {
        "version": "2.0",
        "effective": "2026-07-01",
        "status": "Effective",
        "recorded": "2026-06-24",
        "note": "An OOS is invalidated only with conclusive evidence of laboratory error. When no laboratory cause is confirmed, the investigation is extended to manufacturing (phase II). QA approves every invalidation."
      }
    ]
  },
  {
    "sopId": "SOP-045",
    "title": "SOP-045 CAPA management",
    "purpose": "Describes corrective and preventive action (CAPA): initiation from deviations, OOS investigations and complaints, root cause analysis, action plan, and effectiveness check.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2025-01-15",
        "status": "Effective",
        "recorded": "2025-01-05",
        "note": "Every CAPA has an owner, a due date and an effectiveness check defined at approval."
      }
    ]
  },
  {
    "sopId": "SOP-050",
    "title": "SOP-050 Process validation and continued process verification",
    "purpose": "Describes process validation: process design, process performance qualification (PPQ) batches, acceptance criteria, and continued process verification of production batches.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2023-06-01",
        "status": "Effective",
        "recorded": "2023-05-20",
        "note": "Three PPQ batches; report approved by QA."
      },
      {
        "version": "2.0",
        "effective": "2025-12-01",
        "status": "Effective",
        "recorded": "2025-11-18",
        "note": "A PPQ batch with a confirmed OOS result fails the PPQ; the report cannot be approved until the root cause is resolved."
      }
    ]
  },
  {
    "sopId": "SOP-022",
    "title": "SOP-022 GMP training management",
    "purpose": "Describes GMP training: training matrix, training on new procedure versions before use, and training records.",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2024-01-10",
        "status": "Effective",
        "recorded": "2024-01-02",
        "note": "Staff are trained on a new procedure version before it becomes effective."
      }
    ]
  },
  {
    "sopId": "SOP-070",
    "title": "SOP-070 Equipment calibration (old copy)",
    "purpose": "Duplicate page with the same SOP ID (ambiguous case).",
    "revisions": [
      {
        "version": "1.0",
        "effective": "2025-08-15",
        "status": "Effective",
        "recorded": "2025-08-02"
      }
    ]
  }
],
  records: [
  {
    "summary": "OOS assay at 6-month stability, Tablet A 10 mg batch AT-2511",
    "labels": [
      "oos",
      "deviation",
      "stability"
    ],
    "event": "2026-01-14",
    "state": "done",
    "text": "Stability assay 93.1 % (spec 95.0–105.0 %). Phase I laboratory investigation attributed the result to analytical method variability. No manufacturing investigation. Related SOP: SOP-031. Investigation closed by QC."
  },
  {
    "summary": "OOS assay at 9-month stability, Tablet A 10 mg batch AT-2511",
    "labels": [
      "oos",
      "deviation",
      "stability"
    ],
    "event": "2026-04-09",
    "state": "in-progress",
    "text": "Stability assay 92.4 %. Same root cause proposed as for the 6-month result (method variability and raw material). Retest confirmed OOS. Market action not yet assessed. Related SOP: SOP-031."
  },
  {
    "summary": "OOS dissolution on PPQ batch PV-03, Tablet A 10 mg",
    "labels": [
      "oos",
      "validation",
      "deviation"
    ],
    "event": "2025-10-22",
    "state": "done",
    "text": "Dissolution stage 2 failure on the third PPQ batch. Result invalidated as analyst error; no supporting data recorded. Related SOP: SOP-031, SOP-050."
  },
  {
    "summary": "Invalidated OOS without documented laboratory root cause, impurity test batch AT-2603",
    "labels": [
      "oos",
      "deviation"
    ],
    "event": "2026-03-02",
    "state": "done",
    "text": "OOS invalidated on suspicion of sample preparation error. Retest passed and batch released. No evidence of the assignable cause retained. Related SOP: SOP-031."
  },
  {
    "summary": "Deviation: granulation time exceeded validated range, batch AT-2602",
    "labels": [
      "deviation",
      "process"
    ],
    "event": "2026-02-18",
    "state": "done",
    "text": "Granulation time 14 min vs validated 8–12 min. Impact assessment concluded no effect on quality. Related SOP: SOP-042, SOP-050."
  },
  {
    "summary": "Complaint: broken tablets in blister, Tablet A 10 mg lot AT-2509",
    "labels": [
      "complaint",
      "deviation"
    ],
    "event": "2026-03-20",
    "state": "done",
    "text": "Customer complaint about broken tablets. Retained samples inspected; within specification. Closed without trend review. Related SOP: SOP-042."
  },
  {
    "summary": "CAPA-12: retrain QC analysts on OOS phase I investigation",
    "labels": [
      "capa",
      "training"
    ],
    "event": "2026-01-30",
    "state": "done",
    "text": "Action from AT-2511 6-month OOS. Training completed 2026-02-20. Effectiveness check: no repeat analyst-error OOS in 3 months (not yet evaluated). Related SOP: SOP-031, SOP-045."
  },
  {
    "summary": "CAPA-15: revise SOP-031 to extend OOS investigations to manufacturing",
    "labels": [
      "capa"
    ],
    "event": "2026-05-20",
    "state": "done",
    "text": "Opened after the FDA inspection (11–18 May 2026). SOP-031 v2.0 effective 2026-07-01. Effectiveness check due 2026-12-31. Related SOP: SOP-031, SOP-045."
  },
  {
    "summary": "CAPA-16: escalate critical deviations to QA head within 24 hours",
    "labels": [
      "capa"
    ],
    "event": "2026-05-25",
    "state": "done",
    "text": "Opened after the FDA inspection. SOP-042 v4.0 effective 2026-06-15. Related SOP: SOP-042, SOP-045."
  },
  {
    "summary": "PPQ report Tablet A 10 mg approved with one OOS PPQ batch",
    "labels": [
      "validation"
    ],
    "event": "2025-11-05",
    "state": "done",
    "text": "PPQ report approved by QA although batch PV-03 had an invalidated dissolution OOS. Critical quality attributes for in-process hardness were not assessed. Related SOP: SOP-050 v1.0."
  },
  {
    "summary": "Annual process capability review Tablet A 10 mg 2025",
    "labels": [
      "validation",
      "process"
    ],
    "event": "2026-02-27",
    "state": "in-progress",
    "text": "Cpk for assay 0.92 (target ≥ 1.33). Review not yet approved. Related SOP: SOP-050."
  },
  {
    "summary": "Training: SOP-042 v3.0 rollout to QC and production",
    "labels": [
      "training"
    ],
    "event": "2026-01-26",
    "state": "done",
    "text": "Training on SOP-042 v3.0 completed by 41 of 44 staff before the effective date 2026-02-01. Related SOP: SOP-022, SOP-042."
  },
  {
    "summary": "Change control CC-088: new excipient supplier for Tablet A 10 mg",
    "labels": [
      "change-control",
      "supplier"
    ],
    "event": "2025-08-12",
    "state": "done",
    "text": "Supplier change approved without comparative dissolution data. Related SOP: SOP-050."
  },
  {
    "summary": "Maintenance: rust-like discoloration on blender B-2 after cleaning",
    "labels": [
      "maintenance",
      "deviation"
    ],
    "event": "2026-04-28",
    "state": "in-progress",
    "text": "Discoloration observed after cleaning. Part removed; no assessment of impact on batches made since last maintenance. Related SOP: SOP-055."
  }
],
  letter: {
    title: 'Inspection May 2026: FDA warning letter 320-27-18 (public example)',
    notice:
      'Public FDA warning letter copied from fda.gov (US government work) to demonstrate Fifteen Days. Everything else in this sample set is synthetic demo data.',
    lines: [
  "November 2, 2026",
  "WARNING LETTER",
  "Reference number: 320-27-18",
  "To Mr. Prasad Raje:",
  "This warning letter advises you of significant violations observed during a U.S. Food and Drug Administration (FDA) inspection of your facility and provides you an opportunity to address them. Promptly address any violations described herein without delay, including ensuring that appropriate resources are allocated to fully address them and prevent their recurrence. This is not intended to be an all-inclusive list of the violations that exist at your facility. It is your responsibility to ensure that your firm complies with all requirements of federal law, including FDA regulations. Failure to adequately address any violations may result in regulatory or legal action without further notice including, without limitation, seizure and injunction.",
  "Violations were observed and documented during an inspection of your drug manufacturing facility, LGM Pharma Solutions, LLC, FDA Establishment Identifier (FEI) 3017140477 at 17802 Gillette Ave., Irvine, CA, from May 11 to May 18, 2026. This inspection was conducted under FDA’s statutory authority and public health responsibilities to protect the public from unsafe, ineffective, and poor quality drugs.",
  "This warning letter summarizes significant violations of Current Good Manufacturing Practice (CGMP) regulations for finished pharmaceuticals. See Title 21 Code of Federal Regulations (CFR), parts 210 and 211 (21 CFR parts 210 and 211).",
  "Because your methods, facilities, or controls for manufacturing, processing, packing, or holding do not conform to CGMP, your drug products are adulterated within the meaning of section 501(a)(2)(B) of the Federal Food, Drug, and Cosmetic Act (FD&C Act), 21 U.S.C. 351(a)(2)(B).",
  "We reviewed your June 9, 2026, response to our Form FDA 483 in detail and acknowledge receipt of your subsequent correspondence.",
  "Violations of the Federal Food, Drug, and Cosmetic Act",
  "The following are violations identified during our inspection and review. As a reminder, this is not an all-inclusive list of violations at your facility.",
  "1. Your firm failed to thoroughly investigate any unexplained discrepancy or failure of a batch or any of its components to meet any of its specifications, whether or not the batch has already been distributed (21 CFR 211.192).",
  "Your firm failed to adequately investigate out-of-specification (OOS) assay results obtained at multiple stability testing timepoints of both process validation and commercial batches for (b)(4) tablets. For example, you attributed OOS assay results of process validation batches to variability of both your analytical method and the incoming raw material, (b)(4). Your investigations concluded that these OOS results had no impact on drug product quality because the process validation batches were not released for commercial distribution. However, your investigation of OOS assay results for commercial batches listed the same root causes that were identified for process validation batches. Despite knowing this information, you continued to release commercial batches after your process validation batches.",
  "You did not perform comprehensive investigations and extend the investigations to identify true root causes. Despite failing results, you did not implement appropriate and effective corrective actions and preventive actions (CAPA).",
  "In addition, you did not take appropriate market action at the time you obtained a confirmed (b)(4) OOS assay result from a retest of (b)(4) tablets. Your OOS investigation remained open without scientific justification, and you delayed acknowledging your drug product failure’s impact on drugs that remained in distribution.",
  "In your response, you state that inherent variability of the (b)(4) step of the analytical method may have contributed to OOS results.",
  "Your response is inadequate because you did not provide data to support your claim of method variability. Your method validation should account for any inherent variability in drug product testing. You are responsible for ensuring that your method is suitable for its intended use. In addition, you did not provide a risk assessment of the quality impact of the OOS results on several batches of (b)(4) tablets that you manufactured and remain in expiration in the U.S. market. Furthermore, your OOS investigations were not extended to include an evaluation of your manufacturing process.",
  "It is essential to conduct thorough well documented, and scientifically sound investigations to identify root causes of OOS results, evaluate all potentially affected batches, and implement timely and effective CAPA plans. Whenever an investigation lacks conclusive evidence of laboratory error, a thorough investigation of potential manufacturing causes must be performed. For more information about handling failing, out-of-specification, out-of-trend, or other unexpected results and documentation of your investigations, see FDA’s guidance document Investigating Out-of-Specification (OOS) Test Results for Pharmaceutical Production at https://www.fda.gov/media/158416/download.",
  "In response to this letter, provide:",
  "A comprehensive independent assessment of your laboratory practices, procedures, methods, equipment, documentation, and analyst competencies. Based on this review, provide a detailed plan to remediate and evaluate the effectiveness of your laboratory system.",
  "A retrospective, independent review of all invalidated OOS (including in-process and release/stability testing) results for drug products currently in the U.S. market and within expiry as of the date of this letter and a report summarizing the findings of the analysis, including the following for each OOS:",
  "o Determine whether the scientific justification and evidence relating to the invalidated OOS result conclusively or inconclusively demonstrates causative laboratory error.",
  "o For investigations that conclusively establish laboratory root cause, provide rationale and ensure that all other laboratory methods vulnerable to the same or similar root cause are identified for remediation.",
  "o For all OOS results found by the retrospective review to have an inconclusive or no root cause identified in the laboratory, include a thorough review of production (e.g., batch manufacturing records, adequacy of the manufacturing steps, suitability of equipment/facilities, variability of raw materials, process capability, deviation history, complaint history, batch failure history). Provide a summary of potential manufacturing root causes for each investigation and any manufacturing operation improvements.",
  "A comprehensive review and remediation plan for your OOS result investigation systems. The CAPA should include but not be limited to addressing the following:",
  "o Quality unit oversight of laboratory investigations",
  "o Identification of adverse laboratory control trends",
  "o Resolution of causes of laboratory variation",
  "o Initiation of thorough investigations of potential manufacturing causes whenever a laboratory cause cannot be conclusively identified",
  "o Adequate scoping of each investigation and its CAPA",
  "o Revised OOS investigation procedures with these and other remediations",
  "2. Your firm failed to establish adequate written procedures for production and process control designed to assure that the drug products you manufacture have the identity, strength, quality, and purity they purport or are represented to possess (21 CFR 211.100(a)).",
  "Your firm failed to adequately validate the manufacturing processes for your (b)(4) tablets. Specifically, your process validation protocol required passing results for three batches of the (b)(4). During process performance qualification (PPQ), (b)(4) batch of (b)(4) failed to meet (b)(4) specification for one of the active ingredients, (b)(4). Your process validation report was approved despite the confirmed OOS (b)(4) failure which your report stated could not be adequately investigated because the remaining (b)(4) was consumed by tablet manufacturing. No justification or scientific rationale was included in your decision to conclude that your process validation was acceptable.",
  "You also did not adequately assess in-process critical quality attributes (CQA) for the (b)(4) and (b)(4) tablets. For example, your process validation report stated there was variability for both particle size distribution of the (b)(4), and tablet thickness. In addition, your report stated that data results for these quality attributes were outside of your proposed ranges. You did not establish appropriate specifications for these attributes to ensure your finished drug products are manufactured reliably and reproducibly.",
  "Furthermore, several process validation batches of (b)(4) tablets were reported with OOS assay results for (b)(4) at various stability timepoints. You concluded that these failures had no drug product quality impact or risk to patients because they were not distributed to the U.S. market. These multiple OOS results, obtained during PPQ for your (b)(4) tablets, demonstrate a process that is not in a state of control.",
  "Appropriate controls and understanding of your manufacturing process are essential to ensuring a safe and effective drug product. We acknowledge that commercial batch (b)(4) of (b)(4) Tablets USP, (b)(4) ((b)(4)mg) that you manufactured was recalled for being (b)(4) for (b)(4).",
  "We acknowledge that you have discontinued the manufacture and distribution of (b)(4) drug products, including (b)(4) tablets. This drug product has a narrow therapeutic range, adherence to the established specification of the label claim for the active ingredients is critical; it is especially important to prevent patients with (b)(4) from receiving insufficient or excessive doses.",
  "In your response, you state that the majority of your investigations conclude the root cause for upward trending (b)(4) assay stability results for commercially distributed batches is likely due to the inherent variability of the (b)(4) step of the analytical method that you use. You also state that “…none of the commercial [batches] have a reportable result that lies outside the… specification[s] of the label [claim]….” You also indicate in your response that you could better understand the variability of your method and will evaluate and trend stability and release data for current batches.",
  "Your response is inadequate. You did not provide trended drug product release and stability data for the (b)(4) tablets that remain in expiration and on the U.S. market. In addition, you have not fully and adequately evaluated your manufacturing process which includes the analytical method and establishing appropriate specifications for in-process CQA.",
  "Your manufacturing process must be designed to consistently maintain a state of control so that it meets all of its chemical and microbiological attributes throughout its life cycle.",
  "Process validation evaluates the soundness of design and state of control of a process throughout its lifecycle. Each significant stage of a manufacturing process must be designed appropriately and assure the quality of raw material inputs, in-process materials, and finished drugs.",
  "Process qualification studies include intensive monitoring and testing throughout each significant process stage to characterize intra-batch and inter-batch variation and determine whether an initial state of control has been established.",
  "Successful process qualification studies are necessary before commercial distribution. Thereafter, ongoing vigilant oversight of process performance and drug product quality is necessary to ensure you maintain an ongoing state of control throughout the drug product lifecycle.",
  "See FDA’s guidance document Process Validation: General Principles and Practices for general principles and approaches that FDA considers appropriate elements of process validation at https://www.fda.gov/regulatory-information/search-fda-guidancedocuments/process-validation-general-principles-and-practices.",
  "In response to this letter, provide:",
  "A remediation plan that better assures ongoing management oversight throughout the manufacturing lifecycle of all drug products. Provide a more data-driven and scientifically sound program that identifies sources of process variability, and assures that manufacturing operations meet appropriate parameters and quality standards. This includes, but is not limited to, evaluating suitability of equipment for its intended use, ensuring quality of input materials, determining the capability and reliability of each manufacturing process step and its controls, and vigilant ongoing monitoring of process performance and drug product quality.",
  "A detailed summary of your validation program approved at the time of manufacturing of this drug product to support the current batches that remain in expiration in the U.S. market. Also, include an assessment of your validation program for all other drug products that you manufactured and distributed to the U.S. market ensuring a state of control throughout the drug product lifecycle, along with associated procedures. Describe your program for process performance qualification, and ongoing vigilant monitoring of both intra-batch and inter-batch variation to ensure a continuing state of control. Also, describe your equipment and facility qualification program.",
  "A timeline for performing appropriate process performance qualification for each of your marketed drug products. Also provide a risk assessment and any follow up actions to be taken for the distributed drug products produced prior to performing any process validation studies.",
  "Drug Production Ceased",
  "We acknowledge your commitment to cease production of (b)(4) drug products at this facility.",
  "If you plan to resume any manufacturing operations for (b)(4) drug products, notify this office before resuming your drug manufacturing operations. If you resume CGMP activities, you are responsible for resolving all deficiencies and systemic flaws to ensure your firm is capable of ongoing CGMP compliance.",
  "In your notification to the Agency, provide a summary of your remediations to demonstrate that you have appropriately completed all CAPA.",
  "CGMP Consultant Recommended",
  "Based upon the nature of the violations we identified at your firm, you should engage a consultant qualified as set forth in 21 CFR 211.34 to assist your firm in meeting CGMP requirements.",
  "The qualified consultant should also perform a comprehensive six-system audit of your entire operation for CGMP compliance and evaluate the completion and efficacy of all corrective action and preventive action, before you pursue resolution of your firm’s compliance status with FDA.",
  "Your use of a consultant does not relieve your firm’s obligation to comply with CGMP. Your firm’s executive management remains responsible for resolving all deficiencies and systemic flaws to ensure ongoing CGMP compliance.",
  "Conclusion",
  "You are responsible for investigating and determining the root causes of any violations and implementing corrective and preventative measures to ensure future and sustained compliance so that these violations and any others do not occur.",
  "Unresolved violations may prevent other Federal agencies from awarding contracts. Failure to address violations may also cause FDA to withhold issuance of Export Certificates. FDA may withhold approval of new applications or supplements listing your firm as a drug manufacturer until any violations are completely addressed and we confirm your compliance with CGMP. We may re-inspect to verify that you have completed corrective actions to address any violations.",
  "If you are considering an action that is likely to lead to a disruption in the supply of drugs produced at your facility, FDA requests that you contact CDER’s Drug Shortages Staff immediately, at drugshortages@fda.hhs.gov, so that FDA can work with you on the most effective way to bring your operations into compliance with the law. Contacting the Drug Shortages Staff also allows you to meet any obligations you may have to report discontinuances or interruptions in your drug manufacture under 21 U.S.C. 356c(b). This also allows FDA to consider, as soon as possible, what actions, if any, may be needed to avoid shortages and protect the health of patients who depend on your drug products.",
  "Send your written response to CDER-OC-OMQ-Communications@fda.hhs.gov within fifteen (15) business days of receipt of this letter1. Identify your written response with FEI 3017140477 and ATTN: Christina Alemu-Cruickshank in the subject line of the email.",
  "If you have information that you believe demonstrates that your drug products are not in violation of the FD&C Act and FDA regulations, include that information for our consideration.",
  "FDA posts warning letters to www.FDA.gov."
],
  },
};

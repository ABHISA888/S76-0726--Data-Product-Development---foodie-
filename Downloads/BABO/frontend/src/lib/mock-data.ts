/**
 * BABO — Banking Compliance AI Assistant
 * Frontend Mock Data Library
 * 
 * NOTE: This file provides structured mock data for client-side demonstration
 * and UI fidelity matching the provided Stitch designs.
 * It will be replaced with real FastAPI endpoints during backend integration.
 */

export interface UserProfile {
  name: string;
  role: string;
  department: string;
  nodeId: string;
  email: string;
  institution: string;
  initials: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  type: "Regulatory Update" | "Circular" | "Policy" | "Audit Report";
  status: "CURRENT" | "ACTIVE" | "SUPERSEDED" | "REVIEW_REQUIRED" | "CONFLICT";
  version: string;
  publishedDate: string;
  effectiveDate: string;
  statutoryScope: string;
  corpusVolume: string;
  indexedTimestamp: string;
  vectorHash: string;
  purpose: string;
  boundRules: {
    title: string;
    description: string;
    status: "CURRENT" | "ACTIVE" | "REVIEW_REQUIRED";
  }[];
  fileSize: string;
}

export interface VerificationHistoryItem {
  id: string;
  refId: string;
  time: string;
  dateGroup: "TODAY - 15 MARCH 2025" | "YESTERDAY - 14 MARCH 2025" | "THIS WEEK - 11-13 MARCH 2025";
  author: string;
  query: string;
  targetRule: string;
  status: "SUPPORTED" | "REVIEW_REQUIRED" | "CONFLICT" | "SUPERSEDED";
  statusLabel: string;
  sourcesCount: number;
  sourcesSummary: string;
  metricsSummary: string;
  footerNote: string;
  actionText: string;
  confidence: number;
  determination: {
    headline: string;
    summary: string;
    inquiryAmount?: string;
    applicableThreshold?: string;
    variance?: string;
    mathematicalComparison?: string;
  };
  verbatimExcerpt?: {
    sourceTitle: string;
    section: string;
    text: string;
    page: number;
    hash: string;
  };
  precedenceHistory?: {
    year: string;
    amount: string;
    title: string;
    notes: string;
    badge: "ARCHIVED" | "SUPERSEDED" | "ACTIVE";
  }[];
}

export const MOCK_USER: UserProfile = {
  name: "Aditi Sharma",
  role: "Lead Compliance Officer",
  department: "Risk & Regulatory",
  nodeId: "HDFC-IND-BOM-01",
  email: "aditi.sharma@hdfc-compliance.internal",
  institution: "HDFC Global Institutional Compliance Node",
  initials: "AS",
};

export const MOCK_SYSTEM_METRICS = {
  environment: "Live Production (v3.4)",
  nodeName: "HDFC Global Institutional Compliance Node",
  nodeStatus: "Node Live",
  indexSync: "4m ago",
  lastSyncTime: "09:42 AM IST",
  indexedCircularsCount: "1,482",
  totalDocuments: 24,
  totalNodes: "1,482 nodes",
  currentCount: 12,
  currentPercent: "50.0%",
  activeCount: 7,
  reviewRequiredCount: 2,
  supersededCount: 3,
  vectorStoreName: "ChromeDB Cluster",
  indexHealth: "99.8%",
  dimensions: "1536 dim",
  metric: "HNSW Cosine",
};

export const MOCK_TRY_ASKING = [
  "What rule currently applies to an ₹8 lakh transaction?",
  "What changed in the latest circular on digital lending?",
  "Which circular introduced the LRS declaration requirement?",
  "What is the effective date of the revised AML/CFT master direction?",
];

export const MOCK_TODAY_UPDATES = {
  regulatoryUpdates: [
    { title: "RBI Master Direction on Basel III Risk Weights", time: "08:15 AM", tag: "CURRENT" },
    { title: "SEBI Circular on Alternative Investment Funds", time: "07:40 AM", tag: "CURRENT" },
    { title: "FIU Advisory on PEP Screening Protocol", time: "06:20 AM", tag: "CURRENT" },
  ],
  documentsAdded: [
    { name: "Internal KYC Standard Operating Procedure v4", size: "2.4 MB" },
    { name: "Q3 Compliance Audit Remediation Plan (Board)", size: "840 KB" },
  ],
  reviewAlert: {
    title: "1 Review Recommended",
    badge: "REVIEW REQUIRED",
    description: "Flagged conflict detected between circular RBI/2023-24/112 and Section 4.1 of internal Credit Policy regarding risk provisioning on unsecured personal loans.",
    action: "Compare Policy Diff →",
  },
};

export const MOCK_DOCUMENTS: DocumentItem[] = [
  {
    id: "doc-1",
    title: "Regulatory Update 2025",
    subtitle: "Compliance / Transaction Verification Thresholds",
    type: "Regulatory Update",
    status: "CURRENT",
    version: "v3 (Build 2025-03)",
    publishedDate: "10 March 2025",
    effectiveDate: "15 March 2025",
    statutoryScope: "18 statutory clauses",
    corpusVolume: "42 pages - 142 chunks",
    indexedTimestamp: "15 March 2025 - 14:22 IST",
    vectorHash: "sha256:7f4ef4d8f2209ae7d04a21c9641d05b2c1f93021904a",
    fileSize: "8.4 MB",
    purpose: "Provides updated verification requirements and applicable transaction thresholds under PMLA and RBI guidelines. Directly governs cross-border remittance audits and non-face-to-face KYC verification.",
    boundRules: [
      {
        title: "Transaction Verification Cap",
        description: "Threshold Cap: ₹7,00,000 - Mandatory Dual Sign-off",
        status: "CURRENT",
      },
      {
        title: "Customer Due Diligence (EDD)",
        description: "Non-Face-to-Face Onboarding Protocols",
        status: "CURRENT",
      },
      {
        title: "Suspicious Transaction Reporting",
        description: "STR Filing 7-day statutory window",
        status: "CURRENT",
      },
    ],
  },
  {
    id: "doc-2",
    title: "Customer Verification Circular",
    subtitle: "Master Direction KYC / Customer Due Diligence",
    type: "Circular",
    status: "CURRENT",
    version: "v2.1",
    publishedDate: "04 January 2024",
    effectiveDate: "01 February 2024",
    statutoryScope: "24 statutory clauses",
    corpusVolume: "68 pages - 210 chunks",
    indexedTimestamp: "02 February 2024 - 10:15 IST",
    vectorHash: "sha256:3a1b9c8d7e6f543210987654321abcdef0123456789a",
    fileSize: "5.1 MB",
    purpose: "Mandates Video-based Customer Identification Process (V-CIP) and strict beneficial owner identification procedures for high-risk corporate accounts.",
    boundRules: [
      {
        title: "V-CIP Geotagging Requirement",
        description: "Live geo-location match within Indian territory",
        status: "CURRENT",
      },
      {
        title: "PEP Enhanced Diligence",
        description: "Senior management sign-off for politically exposed persons",
        status: "CURRENT",
      },
    ],
  },
  {
    id: "doc-3",
    title: "Transaction Monitoring Policy",
    subtitle: "AML-CFT Institutional Framework",
    type: "Policy",
    status: "ACTIVE",
    version: "v5.0",
    publishedDate: "12 November 2024",
    effectiveDate: "01 December 2024",
    statutoryScope: "14 internal rules",
    corpusVolume: "35 pages - 98 chunks",
    indexedTimestamp: "01 December 2024 - 11:30 IST",
    vectorHash: "sha256:8899aabbccddeeff00112233445566778899aabbccdd",
    fileSize: "3.8 MB",
    purpose: "Sets automated alert velocity scenarios, structuring detection parameters, and daily batch transaction surveillance thresholds.",
    boundRules: [
      {
        title: "Smurfing / Structuring Flag",
        description: "Multiple transactions just under ₹50,000 threshold in 48 hours",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "doc-4",
    title: "AML Internal Audit Report",
    subtitle: "Remediation & Compliance Review Q3",
    type: "Audit Report",
    status: "REVIEW_REQUIRED",
    version: "v1.0 (Audit Board)",
    publishedDate: "28 January 2025",
    effectiveDate: "Immediate",
    statutoryScope: "8 audit findings",
    corpusVolume: "56 pages - 160 chunks",
    indexedTimestamp: "29 January 2025 - 16:40 IST",
    vectorHash: "sha256:11223344556677889900aabbccddeeff112233445566",
    fileSize: "4.2 MB",
    purpose: "Evaluates operational gaps in cross-border trade transactions and identifies remediation steps for flagged dual-use goods screening.",
    boundRules: [
      {
        title: "Dual-Use Goods Verification Gap",
        description: "Requires integration with updated DGFT SCOMET lists",
        status: "REVIEW_REQUIRED",
      },
    ],
  },
  {
    id: "doc-5",
    title: "Digital Lending Guidelines 2024",
    subtitle: "FinTech Partnership & RE Obligations",
    type: "Circular",
    status: "CURRENT",
    version: "v1.4",
    publishedDate: "18 August 2024",
    effectiveDate: "01 September 2024",
    statutoryScope: "16 statutory clauses",
    corpusVolume: "29 pages - 84 chunks",
    indexedTimestamp: "01 September 2024 - 09:00 IST",
    vectorHash: "sha256:ffeeddccbbaa99887766554433221100ffeeddccbbaa",
    fileSize: "2.9 MB",
    purpose: "Regulates Lending Service Providers (LSPs), key fact statements (KFS), and prohibits direct disbursal to third-party pool accounts.",
    boundRules: [
      {
        title: "Disbursal Account Mandate",
        description: "Disbursal directly into borrower bank account without pass-through",
        status: "CURRENT",
      },
    ],
  },
  {
    id: "doc-6",
    title: "Foreign Remittance Framework (LRS)",
    subtitle: "Liberalized Remittance Scheme Cap Contradiction",
    type: "Circular",
    status: "CONFLICT",
    version: "v2024-09",
    publishedDate: "15 October 2024",
    effectiveDate: "01 November 2024",
    statutoryScope: "12 clauses",
    corpusVolume: "22 pages - 65 chunks",
    indexedTimestamp: "01 November 2024 - 14:10 IST",
    vectorHash: "sha256:00112233445566778899aabbccddeeff001122334455",
    fileSize: "2.1 MB",
    purpose: "Covers declaration requirements under LRS with documented contradiction regarding TCS collection threshold on educational remittances.",
    boundRules: [
      {
        title: "LRS Threshold Declaration",
        description: "Requires reconciliation with Master Direction 2025",
        status: "REVIEW_REQUIRED",
      },
    ],
  },
  {
    id: "doc-7",
    title: "Interim Risk Weight Directives",
    subtitle: "Capital Adequacy & Provisioning - Impacting",
    type: "Regulatory Update",
    status: "SUPERSEDED",
    version: "v2023-Final",
    publishedDate: "16 November 2023",
    effectiveDate: "01 December 2023",
    statutoryScope: "10 clauses",
    corpusVolume: "18 pages - 52 chunks",
    indexedTimestamp: "01 December 2023 - 12:00 IST",
    vectorHash: "sha256:aabbccddeeff00112233445566778899aabbccddeeff",
    fileSize: "1.8 MB",
    purpose: "Previous risk weights on consumer credit portfolios, superseded by 2025 master framework revisions.",
    boundRules: [
      {
        title: "Unsecured Personal Loan Risk Weight",
        description: "Historical 125% risk weight mandate",
        status: "CURRENT",
      },
    ],
  },
];

export const MOCK_HISTORY: VerificationHistoryItem[] = [
  {
    id: "hist-1",
    refId: "Q-88204-IN",
    time: "15:42 AM",
    dateGroup: "TODAY - 15 MARCH 2025",
    author: "Lead Aditi S.",
    query: "Does an ₹8 lakh transaction require additional verification?",
    targetRule: "Regulatory Update 2025 - Sec 3.2 (p. 14)",
    status: "SUPPORTED",
    statusLabel: "CURRENT (RBI Master Circular 2024)",
    sourcesCount: 3,
    sourcesSummary: "3 sources - Regulatory Update 2025 - Sec 3.2 (p. 14)",
    metricsSummary: "Threshold: ₹7,00,000 Exceeded (+14.3%)",
    footerNote: "Node SHA Verified",
    actionText: "Open Verification ↗",
    confidence: 99.4,
    determination: {
      headline: "YES. Additional verification is required.",
      summary: "The transaction amount exceeds the current verification threshold identified in the latest applicable compliance update. Mandatory Enhanced Customer Due Diligence (EDD) and transaction-origin-documentation must be completed prior to clearing.",
      inquiryAmount: "₹8,00,000",
      applicableThreshold: "₹7,00,000",
      variance: "Exceeded by ₹1,00,000 (+14.3%)",
      mathematicalComparison: "₹8,00,000 exceeds ₹7,00,000 by 14.3%",
    },
    verbatimExcerpt: {
      sourceTitle: "Regulatory Update 2025 (Official Gazette)",
      section: "Paragraph 3.2(b) - Subsection IV (Page 14)",
      text: "Transactions exceeding ₹7,00,000 shall require additional verification in accordance with the applicable verification procedure, including verified identification of ultimate beneficial ownership.",
      page: 14,
      hash: "sha256:7f4ef4d8f2209ae7d04a21c9641d05b2c1f93021904a",
    },
    precedenceHistory: [
      {
        year: "2023 REGIME",
        amount: "₹5,00,000",
        title: "Master Direction KYC 2023",
        notes: "Repealed by Circular 2024/09 on 01 Jan 2024.",
        badge: "ARCHIVED",
      },
      {
        year: "2024 INTERIM",
        amount: "₹10,00,000",
        title: "Annual Framework Clarification",
        notes: "Replaced by Circular 2025/18 on 15 March 2025.",
        badge: "SUPERSEDED",
      },
      {
        year: "2025 CURRENT",
        amount: "₹7,00,000",
        title: "Regulatory Update 2025 [Sec 3.2]",
        notes: "Governing statutory baseline as of today.",
        badge: "ACTIVE",
      },
    ],
  },
  {
    id: "hist-2",
    refId: "Q-88192-IN",
    time: "09:10 AM",
    dateGroup: "TODAY - 15 MARCH 2025",
    author: "Aditi S.",
    query: "Which circular introduced the enhanced customer verification requirement?",
    targetRule: "Customer Verification Circular (RBI MD 2024)",
    status: "SUPPORTED",
    statusLabel: "CURRENT (Verified grounded)",
    sourcesCount: 2,
    sourcesSummary: "2 sources - Customer Verification Circular (RBI MD 2024)",
    metricsSummary: "Clause 22 - High Net Worth Non-Face-to-Face",
    footerNote: "Deterministic Grounding: 100%",
    actionText: "Open Verification >",
    confidence: 100,
    determination: {
      headline: "RBI Master Direction on KYC (Updated 2024).",
      summary: "Clause 22 introduced mandatory secondary authentication for all accounts opened via non-face-to-face channels where aggregate annual transactions exceed ₹50 Lakhs.",
    },
  },
  {
    id: "hist-3",
    refId: "Q-88177-IN",
    time: "08:30 AM",
    dateGroup: "TODAY - 15 MARCH 2025",
    author: "Aditi S.",
    query: "What is the mandatory threshold for filing a Suspicious Transaction Report (STR) under PMLA 2002?",
    targetRule: "PMLA 2002 Rules - Rule 7(3)",
    status: "SUPPORTED",
    statusLabel: "CURRENT (PMLA Verbatim Grounding)",
    sourcesCount: 2,
    sourcesSummary: "2 sources - PMLA 2002 Rules - Rule 7(3)",
    metricsSummary: "Zero monetary threshold - Verbatim Gazette grounding",
    footerNote: "FIU-IND Compatible Format",
    actionText: "Open Verification >",
    confidence: 99.8,
    determination: {
      headline: "Zero monetary threshold.",
      summary: "Under Rule 7(3) of Prevention of Money-Laundering Rules, filing is mandatory within 7 working days upon suspecting proceeds of crime, irrespective of transaction amount.",
    },
  },
  {
    id: "hist-4",
    refId: "Q-88150-IN",
    time: "Yesterday 04:31 PM",
    dateGroup: "YESTERDAY - 14 MARCH 2025",
    author: "Aditi S.",
    query: "Which rule applies to transactions between ₹7 lakh and ₹10 lakh in transitional accounts?",
    targetRule: "Statutory overlap: 2024 annual policy vs 2025 amendment",
    status: "REVIEW_REQUIRED",
    statusLabel: "REVIEW REQUIRED (New amendment)",
    sourcesCount: 4,
    sourcesSummary: "4 sources - 2 overlapping circular baselines",
    metricsSummary: "Statutory overlap: 2024 annual policy vs 2025 amendment",
    footerNote: "Dual Interpretation Boundary",
    actionText: "Inspect Ambiguity ⨁",
    confidence: 76.5,
    determination: {
      headline: "Ambiguity detected between 2024 framework and 2025 amendment.",
      summary: "Transitional accounts opened prior to March 1st have a grace period until April 30 under Circular 2024/09, while the 2025 Gazette enforces immediate ₹7 Lakh cap. Compliance Officer attestation required.",
    },
  },
  {
    id: "hist-5",
    refId: "Q-88142-IN",
    time: "Yesterday 11:06 AM",
    dateGroup: "YESTERDAY - 14 MARCH 2025",
    author: "Aditi S.",
    query: "What is the effective date of the updated AML requirement?",
    targetRule: "Regulatory Circular 2025 - Gazette Vol 44",
    status: "SUPPORTED",
    statusLabel: "CURRENT (Gazette Certified)",
    sourcesCount: 1,
    sourcesSummary: "1 source - Regulatory Circular 2025 - Gazette Vol 44",
    metricsSummary: "Enforcement Date: 15 March 2025",
    footerNote: "Direct Gazette Citation",
    actionText: "Open Verification >",
    confidence: 100,
    determination: {
      headline: "Effective from 15 March 2025.",
      summary: "The amended provisions took legal force on March 15, 2025, upon publication in Extraordinary Gazette Notification No. 134-B.",
    },
  },
  {
    id: "hist-6",
    refId: "Q-88091-IN",
    time: "12 March 2025 - 02:14 PM",
    dateGroup: "THIS WEEK - 11-13 MARCH 2025",
    author: "Aditi S.",
    query: "What is the applicable threshold for foreign outward remittance under LRS without Form A2 declaration?",
    targetRule: "Variance: USD 25,000 threshold conflict",
    status: "CONFLICT",
    statusLabel: "CONFLICT (Contradiction Detected)",
    sourcesCount: 2,
    sourcesSummary: "2 conflicting sources - Circular 2024/09 vs Master Direction 2025",
    metricsSummary: "Variance: USD 25,000 threshold conflict",
    footerNote: "Multi-Jurisdictional Collision",
    actionText: "Resolve Conflict !",
    confidence: 62.0,
    determination: {
      headline: "Contradiction detected between active circulars.",
      summary: "Master Direction specifies Form A2 mandatory above USD 25,000, whereas Circular 2024/09 states Form A2 is required for all capital account transactions regardless of amount.",
    },
  },
  {
    id: "hist-7",
    refId: "Q-88019-IN",
    time: "11 March 2025 - 03:45 PM",
    dateGroup: "THIS WEEK - 11-13 MARCH 2025",
    author: "Aditi S.",
    query: "Mandatory documentation timeline for high-risk corporate entity beneficial ownership?",
    targetRule: "KYC Master Direction - Section 34",
    status: "SUPPORTED",
    statusLabel: "CURRENT (30-day turnaround)",
    sourcesCount: 3,
    sourcesSummary: "3 sources - KYC Master Direction",
    metricsSummary: "Standard Turnaround: 30 Calendar Days",
    footerNote: "Statutory SLA Mandate",
    actionText: "Open Verification >",
    confidence: 98.2,
    determination: {
      headline: "30 Calendar Days from account opening.",
      summary: "Beneficial ownership documentation for entities with over 10% ownership must be completed and submitted to CKYCR within 30 days.",
    },
  },
];

export const MOCK_SOURCE_GAZETTE = {
  documentTitle: "THE GAZETTE OF INDIA : EXTRAORDINARY",
  part: "PART II - Section 3 - Sub-section (i)",
  publishedBy: "PUBLISHED BY AUTHORITY",
  gazetteNumber: "No. 134-B, NEW DELHI, SATURDAY, MARCH 10, 2025",
  ministry: "MINISTRY OF FINANCE (Department of Revenue / Banking Division)",
  notification: "NOTIFICATION - RBI/2025-26/18 - REGULATORY UPDATE 2025",
  effectiveDate: "15 March 2025",
  ocrConfidence: "100%",
  hash: "sha256:7f4ef4d8f2209ae7d04a21c9641d05b2c1f93021904a",
  excerpt:
    "Transactions exceeding ₹7,00,000 (Rupees Seven Lakhs) shall require additional verification in accordance with the applicable verification procedure, including enhanced customer due diligence, verified identification of ultimate beneficial ownership, and source-of-funds validation prior to ledger settlement.",
  statutoryClauses: [
    {
      clause: "Section 3.1",
      title: "Scope and Application",
      text: "These rules shall apply to every banking company, financial institution, and intermediary regulated by the Reserve Bank of India under Section 35A of the Banking Regulation Act, 1949.",
    },
    {
      clause: "Section 3.2(a)",
      title: "Base Retail Exemption",
      text: "Standard retail customer transactions executed within verified domestic clearing channels under aggregate monthly velocity caps shall remain subject to baseline customer identification.",
    },
    {
      clause: "Section 3.2(b)",
      title: "Enhanced Verification Threshold [TRIGGERED RULE]",
      highlighted: true,
      text: "Transactions exceeding ₹7,00,000 (Rupees Seven Lakhs) shall require additional verification in accordance with the applicable verification procedure, including enhanced customer due diligence, verified identification of ultimate beneficial ownership, and source-of-funds validation prior to ledger settlement.",
    },
    {
      clause: "Section 3.2(c)",
      title: "Transition and Supersession",
      text: "Subsection IV: This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking companies shall align their automated verification mechanisms accordingly.",
    },
  ],
};

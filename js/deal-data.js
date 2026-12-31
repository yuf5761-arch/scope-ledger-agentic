// Pure deterministic data and business rules for ScopeLedger.
// Safe to import from both js/app.js (browser page) and bridge/bridge-actions.js
// (cross-origin action bridge frame with no page DOM).

export const CLAUSE_RULES = [
  {
    id: "unlimited_revisions",
    title: "Unlimited or Open-Ended Revisions",
    severity: "high",
    weight: 22,
    patterns: [
      /unlimited\s+revisions?/i,
      /until\s+(?:the\s+)?client\s+is\s+(?:fully\s+)?satisfied/i,
      /revisions?\s+as\s+needed/i,
      /无限次?修改|改到满意为止/
    ],
    why: "Uncapped revision loops turn a fixed-price sprint into indefinite unpaid labor.",
    counterClause: "Include 2 structured revision rounds within the agreed scope; additional rounds bill at $95/hr or a written change order."
  },
  {
    id: "zero_deposit",
    title: "No Upfront Deposit / 100% Upon Completion",
    severity: "high",
    weight: 20,
    patterns: [
      /100%\s+(?:upon|after|on)\s+(?:completion|delivery|approval)/i,
      /no\s+(?:upfront\s+)?deposit/i,
      /paid\s+only\s+(?:upon|after)\s+final/i,
      /验收后一次性付款|无定金|完工全款/
    ],
    why: "Starting work with $0 upfront exposes 100% of your delivery time to client ghosting or budget freezes.",
    counterClause: "Split payment into milestones: 40% non-refundable deposit to start, 35% on beta delivery, 25% upon final sign-off."
  },
  {
    id: "long_net_terms",
    title: "Extended Net-60 / Net-90 Payment Terms",
    severity: "medium",
    weight: 14,
    patterns: [
      /net[\s-]?(?:60|90|120)/i,
      /within\s+(?:60|90)\s+days/i,
      /60天内付款|90天账期/
    ],
    why: "Waiting 60–90 days turns an independent builder into an unsecured lender.",
    counterClause: "Require Net-7 or Net-14 payment on milestone invoices, with a 1.5%/month late fee and right to pause work after 10 days overdue."
  },
  {
    id: "ip_before_payment",
    title: "IP Assignment Before Full Payment",
    severity: "high",
    weight: 18,
    patterns: [
      /intellectual\s+property\s+(?:transfers?|vests?|belongs?)\s+(?:immediately|upon\s+creation)/i,
      /work[\s-]+made[\s-]+for[\s-]+hire/i,
      /all\s+rights?\s+assigned\s+from\s+inception/i,
      /一经创作.*知识产权归甲方/
    ],
    why: "Transferring source ownership before invoices clear removes your primary leverage against non-payment.",
    counterClause: "All deliverables and IP assign to the Client strictly upon receipt of 100% cleared payment; pre-existing libraries remain licensed."
  },
  {
    id: "no_kill_fee",
    title: "Unilateral Termination Without Kill Fee",
    severity: "medium",
    weight: 12,
    patterns: [
      /terminate\s+at\s+any\s+time\s+without\s+(?:cause|penalty|liability)/i,
      /cancel\s+without\s+refund\s+or\s+compensation/i,
      /甲方可随时单方终止且无需赔偿/
    ],
    why: "If the client pivots mid-sprint, you lose reserved capacity and work-in-progress hours.",
    counterClause: "Either party may terminate with 7 days written notice; Client pays for all completed milestones plus 25% kill fee on the active milestone."
  },
  {
    id: "subjective_acceptance",
    title: "Subjective Sole-Discretion Acceptance",
    severity: "medium",
    weight: 14,
    patterns: [
      /sole\s+discretion/i,
      /subjective\s+satisfaction/i,
      /pay[\s-]+when[\s-]+paid/i,
      /甲方单方认定满意/
    ],
    why: "Vague acceptance lets payment stall indefinitely even when technical requirements are met.",
    counterClause: "Acceptance is measured against the written feature checklist; deliverables are deemed accepted if no itemized defect list arrives within 5 business days."
  },
  {
    id: "vague_scope",
    title: "Open-Ended Scope / 'And Other Tasks'",
    severity: "low",
    weight: 8,
    patterns: [
      /and\s+other\s+(?:related\s+)?tasks\s+as\s+(?:assigned|requested)/i,
      /any\s+additional\s+features?\s+required/i,
      /以及其他相关工作|包括但不限于所有需求/
    ],
    why: "Catch-all phrasing invites scope creep without corresponding budget adjustments.",
    counterClause: "Limit deliverables to the itemized Scope Schedule; out-of-scope requests require written estimate approval before implementation."
  },
  {
    id: "broad_non_compete",
    title: "Overbroad Non-Compete Restriction",
    severity: "medium",
    weight: 12,
    patterns: [
      /non[\s-]?compete/i,
      /shall\s+not\s+work\s+for\s+any\s+competitor/i,
      /竞业限制|不得为同类行业/
    ],
    why: "A small freelance project should never lock you out of working in your entire industry.",
    counterClause: "Replace non-compete with standard confidentiality (NDA) protecting the Client's proprietary data and code."
  }
];

export const SAMPLE_BRIEFS = [
  {
    id: "saas_mvp_risky",
    title: "B2B SaaS Analytics Dashboard MVP (Fixed-Price)",
    clientType: "Seed-Stage US Startup",
    budget: 4500,
    currency: "USD",
    weeks: 3,
    text: "Fixed fee of $4,500 USD paid 100% upon completion (Net-60 from final sign-off). Contractor will build a React + FastAPI analytics dashboard and any additional features required for launch, including unlimited revisions until the client is fully satisfied at client's sole discretion. All work-made-for-hire intellectual property transfers immediately upon creation. Client may terminate at any time without cause or liability. Contact: founder@acme-demo.invalid, +1-415-555-0199."
  },
  {
    id: "ai_workflow_balanced",
    title: "Invoice OCR & ERP Automation Pipeline",
    clientType: "Mid-Size Operations Team",
    budget: 2800,
    currency: "USD",
    weeks: 2,
    text: "Scope covers PDF invoice extraction, duplicate validation, and CSV/Webhook export for 3 templates. Fee is $2,800 USD on Net-60 terms with a 2-year non-compete covering all accounting software clients. Includes 2 revision rounds; extra templates billed separately."
  },
  {
    id: "cn_agent_prototype",
    title: "互动叙事界面美化 Agent 原型开发",
    clientType: "国内 AI 应用团队",
    budget: 20000,
    currency: "CNY",
    weeks: 4,
    text: "总预算 20,000 元人民币，验收后一次性付款，需支持改到满意为止以及其他相关工作。所有代码一经创作知识产权归甲方所有，甲方可随时单方终止且无需赔偿。联系人：demo-boss@example.com，手机 13800138000。"
  }
];

export const SITE_INFO = {
  name: "ScopeLedger — Open Agentic Deal & Clause Desk",
  tagline: "Browser-local freelance contract risk auditing, milestone structuring, and peer-verified agent interoperability.",
  limits: [
    "ScopeLedger provides structured contract-risk checklists and milestone math, NOT licensed legal advice.",
    "This static site cannot process payments, hold escrow, sign legal contracts, or send external emails.",
    "Before any text leaves the browser to an LLM or peer agentic site, emails, phone numbers, and card-like digit strings are redacted locally."
  ],
  peers: [
    {
      name: "Agent Customs",
      url: "https://montbaga.github.io/agent-customs/",
      networkUrl: "https://montbaga.github.io/agent-customs/agent_customs",
      role: "Inspects external Open Agentic Web sites for prompt-injection and unsafe credential requests."
    },
    {
      name: "Plainly",
      url: "https://sainath998.github.io/plainly-agent/",
      networkUrl: "https://sainath998.github.io/plainly-agent/plainly_document_helper",
      role: "Explains redacted legal, billing, or rental documents in clear everyday language."
    }
  ]
};

export function redactPII(text) {
  const src = String(text || "");
  let redactions = 0;
  const countReplace = (s, rx, label) =>
    s.replace(rx, () => {
      redactions += 1;
      return label;
    });
  let out = src;
  out = countReplace(out, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[REDACTED_EMAIL]");
  out = countReplace(out, /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}|\b1[3-9]\d{9}\b)/g, "[REDACTED_PHONE]");
  out = countReplace(out, /\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_NUMBER]");
  return { redactedText: out, redactionsCount: redactions };
}

export function auditClauseText(rawText) {
  const text = String(rawText || "").trim();
  if (!text) {
    return { ok: false, reason: "Contract or brief text is empty. Paste text or load a sample brief first." };
  }
  const { redactedText, redactionsCount } = redactPII(text);
  const findings = [];
  let rawScore = 0;
  for (const rule of CLAUSE_RULES) {
    const matched = rule.patterns.find(rx => rx.test(redactedText));
    if (matched) {
      const m = redactedText.match(matched);
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        weight: rule.weight,
        matchedExcerpt: m ? m[0] : "",
        why: rule.why,
        counterClause: rule.counterClause
      });
      rawScore += rule.weight;
    }
  }
  const riskScore = Math.min(100, rawScore);
  const riskLevel = riskScore >= 45 ? "high" : riskScore >= 20 ? "medium" : "low";
  return {
    ok: true,
    riskScore,
    riskLevel,
    redactionsCount,
    redactedPreview: redactedText.slice(0, 600),
    findingsCount: findings.length,
    findings,
    recommendedActions: findings.map(f => `[${f.severity.toUpperCase()}] ${f.title}: ${f.counterClause}`)
  };
}

export function calculateMilestones({ totalBudget, currency = "USD", riskLevel = "medium", weeks = 2 }) {
  const budget = Number(totalBudget);
  const dur = Number(weeks);
  if (!Number.isFinite(budget) || budget <= 0 || budget > 10000000) {
    return { ok: false, reason: "totalBudget must be a positive number up to 10,000,000.", field: "totalBudget" };
  }
  if (!Number.isFinite(dur) || dur < 1 || dur > 52) {
    return { ok: false, reason: "weeks must be between 1 and 52.", field: "weeks" };
  }
  const curr = ["USD", "CNY", "EUR", "GBP"].includes(String(currency).toUpperCase())
    ? String(currency).toUpperCase()
    : "USD";
  const level = ["low", "medium", "high"].includes(String(riskLevel).toLowerCase())
    ? String(riskLevel).toLowerCase()
    : "medium";

  const split = level === "high"
    ? [
        { stage: "M1 · Kickoff Deposit (Non-Refundable)", pct: 45, trigger: "Signed scope + before repository setup" },
        { stage: "M2 · Core Working Milestone", pct: 35, trigger: "Live staging demo passes core checklist" },
        { stage: "M3 · Final Handover & IP Transfer", pct: 20, trigger: "Final acceptance (deemed accepted in 5 business days)" }
      ]
    : level === "medium"
    ? [
        { stage: "M1 · Kickoff Deposit", pct: 35, trigger: "Signed scope + kickoff" },
        { stage: "M2 · Midpoint Review", pct: 35, trigger: "Core build delivered to staging" },
        { stage: "M3 · Final Delivery & Sign-Off", pct: 30, trigger: "Final handover & source transfer" }
      ]
    : [
        { stage: "M1 · Start Deposit", pct: 30, trigger: "Project kickoff" },
        { stage: "M2 · Final Delivery", pct: 70, trigger: "Deliverable verified against scope" }
      ];

  let allocated = 0;
  const schedule = split.map((row, idx) => {
    const amount = idx === split.length - 1
      ? Math.round((budget - allocated) * 100) / 100
      : Math.round((budget * row.pct) / 100);
    allocated += amount;
    return { ...row, amount };
  });

  const killFeeAmount = Math.round(budget * 0.25);
  const weeklyRate = Math.round((budget / dur) * 100) / 100;

  return {
    ok: true,
    currency: curr,
    totalBudget: budget,
    weeks: dur,
    riskLevel: level,
    weeklyRate,
    recommendedKillFee: killFeeAmount,
    paymentTerms: level === "high" ? "Net-7 on milestone invoices" : "Net-14 on milestone invoices",
    schedule
  };
}

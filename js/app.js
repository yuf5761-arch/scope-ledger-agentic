// Page state and interactive UI controller for ScopeLedger.
// Exports App.page so both manual controls and site-actions.js share one source of truth.
import {
  CLAUSE_RULES,
  SAMPLE_BRIEFS,
  SITE_INFO,
  auditClauseText,
  calculateMilestones,
  redactPII
} from "./deal-data.js";

class DealDeskPage {
  constructor() {
    this.version = 1;
    this.nextChecklistId = 1;
    this.activeSampleId = SAMPLE_BRIEFS[0].id;
    this.briefTitle = SAMPLE_BRIEFS[0].title;
    this.clientType = SAMPLE_BRIEFS[0].clientType;
    this.budget = SAMPLE_BRIEFS[0].budget;
    this.currency = SAMPLE_BRIEFS[0].currency;
    this.weeks = SAMPLE_BRIEFS[0].weeks;
    this.contractText = SAMPLE_BRIEFS[0].text;
    this.lastAudit = auditClauseText(this.contractText);
    this.milestones = calculateMilestones({
      totalBudget: this.budget,
      currency: this.currency,
      riskLevel: this.lastAudit.riskLevel,
      weeks: this.weeks
    });
    this.checklist = [
      {
        id: "chk-1",
        priority: "high",
        text: "Require 45% deposit before starting work and cap revisions at 2 rounds."
      },
      {
        id: "chk-2",
        priority: "high",
        text: "Condition IP transfer strictly on 100% cleared milestone payment."
      }
    ];
    this.nextChecklistId = 3;
    this.lockedSnapshots = [];
  }

  sampleIds() {
    return SAMPLE_BRIEFS.map(s => s.id);
  }

  getState() {
    const { redactedText, redactionsCount } = redactPII(this.contractText);
    return {
      site: SITE_INFO,
      version: this.version,
      activeSampleId: this.activeSampleId,
      availableSamples: SAMPLE_BRIEFS.map(s => ({
        id: s.id,
        title: s.title,
        clientType: s.clientType,
        budget: s.budget,
        currency: s.currency,
        weeks: s.weeks
      })),
      deal: {
        briefTitle: this.briefTitle,
        clientType: this.clientType,
        budget: this.budget,
        currency: this.currency,
        weeks: this.weeks,
        redactedContractText: redactedText,
        piiRedactedCount: redactionsCount
      },
      lastAudit: this.lastAudit,
      milestones: this.milestones,
      checklist: this.checklist.map(item => ({ ...item })),
      lockedSnapshots: this.lockedSnapshots.map(snap => ({ ...snap }))
    };
  }

  listClauseRules() {
    return {
      ok: true,
      count: CLAUSE_RULES.length,
      rules: CLAUSE_RULES.map(r => ({
        id: r.id,
        title: r.title,
        severity: r.severity,
        weight: r.weight,
        why: r.why,
        counterClause: r.counterClause
      }))
    };
  }

  loadSampleBrief(sampleId) {
    const found = SAMPLE_BRIEFS.find(s => s.id === sampleId);
    if (!found) {
      return { ok: false, reason: `Unknown sampleId "${sampleId}". Choose one of: ${this.sampleIds().join(", ")}.`, field: "sampleId" };
    }
    this.activeSampleId = found.id;
    this.briefTitle = found.title;
    this.clientType = found.clientType;
    this.budget = found.budget;
    this.currency = found.currency;
    this.weeks = found.weeks;
    this.contractText = found.text;
    this.lastAudit = auditClauseText(this.contractText);
    this.milestones = calculateMilestones({
      totalBudget: this.budget,
      currency: this.currency,
      riskLevel: this.lastAudit.riskLevel,
      weeks: this.weeks
    });
    this.version += 1;
    this.render();
    return {
      ok: true,
      version: this.version,
      loadedSample: found.id,
      briefTitle: this.briefTitle,
      audit: this.lastAudit,
      milestones: this.milestones
    };
  }

  auditText(text) {
    const targetText = text && String(text).trim() ? String(text) : this.contractText;
    const res = auditClauseText(targetText);
    if (!res.ok) return res;
    if (text && String(text).trim()) {
      this.contractText = String(text);
      this.activeSampleId = "custom";
      this.version += 1;
    }
    this.lastAudit = res;
    this.milestones = calculateMilestones({
      totalBudget: this.budget,
      currency: this.currency,
      riskLevel: res.riskLevel,
      weeks: this.weeks
    });
    this.render();
    return res;
  }

  computeMilestones(args) {
    const budget = args.totalBudget ?? this.budget;
    const currency = args.currency ?? this.currency;
    const weeks = args.weeks ?? this.weeks;
    const riskLevel = args.riskLevel ?? (this.lastAudit?.riskLevel || "medium");
    const res = calculateMilestones({ totalBudget: budget, currency, riskLevel, weeks });
    if (!res.ok) return res;
    this.budget = res.totalBudget;
    this.currency = res.currency;
    this.weeks = res.weeks;
    this.milestones = res;
    this.version += 1;
    this.render();
    return res;
  }

  addChecklistItem({ text, priority = "medium" }) {
    const clean = String(text || "").trim();
    if (!clean || clean.length < 4) {
      return { ok: false, reason: "Checklist item text must be at least 4 characters.", field: "text" };
    }
    const prio = ["high", "medium", "low"].includes(String(priority).toLowerCase())
      ? String(priority).toLowerCase()
      : "medium";
    const id = `chk-${this.nextChecklistId++}`;
    const item = { id, priority: prio, text: redactPII(clean).redactedText };
    this.checklist.push(item);
    this.version += 1;
    this.render();
    return { ok: true, version: this.version, added: item, checklistCount: this.checklist.length };
  }

  removeChecklistItem(itemId) {
    const idx = this.checklist.findIndex(x => x.id === itemId);
    if (idx === -1) {
      return { ok: false, reason: `Checklist item "${itemId}" not found.`, field: "itemId" };
    }
    const [removed] = this.checklist.splice(idx, 1);
    this.version += 1;
    this.render();
    return { ok: true, version: this.version, removed, checklistCount: this.checklist.length };
  }

  checkLockDealBrief({ preparedBy, expectedVersion }) {
    const who = String(preparedBy || "").trim();
    if (!who) {
      return { ok: false, reason: "Please provide preparedBy (your name or studio label) before locking the brief.", field: "preparedBy" };
    }
    if (Number(expectedVersion) !== this.version) {
      return {
        ok: false,
        reason: `Deal workspace changed since your last read (expected version ${expectedVersion}, current version ${this.version}). Read website_get_deal_state again first.`,
        field: "expectedVersion"
      };
    }
    if (!this.checklist.length) {
      return { ok: false, reason: "Add at least one negotiation checklist item before locking the deal brief." };
    }
    return {
      ok: true,
      briefTitle: this.briefTitle,
      budgetDisplay: `${this.currency} ${this.budget.toLocaleString()} (${this.weeks} weeks)`,
      riskSummary: `${this.lastAudit.riskScore}/100 (${this.lastAudit.riskLevel.toUpperCase()}, ${this.lastAudit.findingsCount} red flags)`,
      checklistCount: this.checklist.length,
      preparedBy: who
    };
  }

  lockDealBrief(args) {
    const chk = this.checkLockDealBrief(args);
    if (!chk.ok) return chk;
    const code = `SL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const snap = {
      code,
      lockedAt: new Date().toISOString().slice(0, 19) + "Z",
      preparedBy: chk.preparedBy,
      briefTitle: this.briefTitle,
      currency: this.currency,
      totalBudget: this.budget,
      weeks: this.weeks,
      riskScore: this.lastAudit.riskScore,
      riskLevel: this.lastAudit.riskLevel,
      findingsCount: this.lastAudit.findingsCount,
      milestones: this.milestones.schedule,
      checklist: this.checklist.map(c => ({ ...c }))
    };
    this.lockedSnapshots.unshift(snap);
    this.version += 1;
    this.render();
    return { ok: true, version: this.version, snapshot: snap };
  }

  bindDom() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-sample-id]").forEach(btn => {
      btn.addEventListener("click", () => this.loadSampleBrief(btn.dataset.sampleId));
    });
    const scanBtn = document.getElementById("btn-scan");
    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        const txt = document.getElementById("contract-input").value;
        const budget = Number(document.getElementById("budget-input").value);
        const currency = document.getElementById("currency-select").value;
        const weeks = Number(document.getElementById("weeks-input").value);
        this.briefTitle = document.getElementById("title-input").value.trim() || "Custom Client Brief";
        this.contractText = txt;
        this.budget = budget > 0 ? budget : this.budget;
        this.currency = currency;
        this.weeks = weeks >= 1 ? weeks : this.weeks;
        this.auditText(txt);
      });
    }
    const addBtn = document.getElementById("btn-add-chk");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const inp = document.getElementById("chk-input");
        const prio = document.getElementById("chk-prio").value;
        const res = this.addChecklistItem({ text: inp.value, priority: prio });
        if (res.ok) inp.value = "";
      });
    }
    const lockBtn = document.getElementById("btn-lock-brief");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        const who = document.getElementById("prepared-by-input").value.trim() || "Independent Studio";
        this.lockDealBrief({ preparedBy: who, expectedVersion: this.version });
      });
    }
    this.render();
  }

  render() {
    if (typeof document === "undefined") return;
    const titleInp = document.getElementById("title-input");
    if (!titleInp) return;

    titleInp.value = this.briefTitle;
    document.getElementById("budget-input").value = this.budget;
    document.getElementById("currency-select").value = this.currency;
    document.getElementById("weeks-input").value = this.weeks;
    document.getElementById("contract-input").value = this.contractText;
    document.getElementById("ver-badge").textContent = `State v${this.version}`;

    document.querySelectorAll("[data-sample-id]").forEach(b => {
      b.classList.toggle("active", b.dataset.sampleId === this.activeSampleId);
    });

    const a = this.lastAudit;
    const scoreBadge = document.getElementById("risk-score-badge");
    scoreBadge.textContent = `Risk ${a.riskScore}/100 · ${a.riskLevel.toUpperCase()}`;
    scoreBadge.className = `badge risk-${a.riskLevel}`;
    document.getElementById("pii-badge").textContent = `Local PII Redacted: ${a.redactionsCount}`;

    const findingsEl = document.getElementById("findings-list");
    findingsEl.innerHTML = a.findings.length
      ? a.findings.map(f => `
          <div class="finding-card sev-${f.severity}">
            <div class="finding-head">
              <strong>${escapeHtml(f.title)}</strong>
              <span class="sev-pill ${f.severity}">${f.severity.toUpperCase()} · +${f.weight}</span>
            </div>
            <div class="finding-excerpt">Matched: <code>${escapeHtml(f.matchedExcerpt)}</code></div>
            <p class="finding-why">${escapeHtml(f.why)}</p>
            <div class="finding-counter"><strong>Counter-clause:</strong> ${escapeHtml(f.counterClause)}</div>
          </div>`).join("")
      : `<div class="empty-note">No common high-risk clause patterns detected in current text.</div>`;

    const m = this.milestones;
    const mileEl = document.getElementById("milestone-table");
    mileEl.innerHTML = `
      <div class="mile-meta">
        <span><strong>${m.currency} ${m.totalBudget.toLocaleString()}</strong> total</span>
        <span>${m.currency} ${m.weeklyRate.toLocaleString()}/wk</span>
        <span>Kill fee: ${m.currency} ${m.recommendedKillFee.toLocaleString()}</span>
        <span>${escapeHtml(m.paymentTerms)}</span>
      </div>
      <div class="mile-rows">
        ${m.schedule.map(s => `
          <div class="mile-row">
            <div><strong>${escapeHtml(s.stage)}</strong><div class="mile-trig">${escapeHtml(s.trigger)}</div></div>
            <div class="mile-amt">${s.pct}% · <strong>${m.currency} ${s.amount.toLocaleString()}</strong></div>
          </div>`).join("")}
      </div>`;

    const chkEl = document.getElementById("checklist-items");
    chkEl.innerHTML = this.checklist.length
      ? this.checklist.map(c => `
          <li class="chk-row">
            <span class="sev-pill ${c.priority}">${c.priority.toUpperCase()}</span>
            <span class="chk-txt">${escapeHtml(c.text)}</span>
            <button type="button" class="mini-del" data-del-id="${c.id}" aria-label="Remove item">×</button>
          </li>`).join("")
      : `<li class="empty-note">Checklist empty. Ask the agent or add items below.</li>`;
    chkEl.querySelectorAll("[data-del-id]").forEach(btn => {
      btn.addEventListener("click", () => this.removeChecklistItem(btn.dataset.delId));
    });

    const snapEl = document.getElementById("locked-snapshots");
    snapEl.innerHTML = this.lockedSnapshots.length
      ? this.lockedSnapshots.map(s => `
          <div class="snap-card">
            <div class="snap-head"><strong>${escapeHtml(s.code)}</strong> · ${escapeHtml(s.briefTitle)}</div>
            <div class="snap-meta">Locked ${escapeHtml(s.lockedAt)} by ${escapeHtml(s.preparedBy)} · ${s.currency} ${s.totalBudget.toLocaleString()} · Risk ${s.riskScore}/100 · ${s.checklist.length} checklist items</div>
          </div>`).join("")
      : `<div class="empty-note">No locked deal snapshots yet. Locking is an irreversible action requiring explicit confirmation.</div>`;
  }
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}

export class App {
  static page = new DealDeskPage();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.bindDom());
  } else {
    App.page.bindDom();
  }
}

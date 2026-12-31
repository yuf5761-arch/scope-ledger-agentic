// Registers ScopeLedger's operations with Cognizant's Open Agentic Web browser runtime.
import { App } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_deal_state",
      description: "Read the current deal workspace: redacted brief text, budget, currency, timeline, risk audit score and findings, milestone payment schedule, negotiation checklist, locked snapshots, workspace version, available samples, and linked peer agentic sites. Changes nothing. Always call before answering about the current deal or before locking a brief.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState()
    });

    actions.register({
      name: "list_clause_rules",
      description: "List all built-in freelance contract risk rules, severities, weights, explanations, and standard counter-clauses supported by ScopeLedger. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.listClauseRules()
    });

    actions.register({
      name: "audit_contract_text",
      description: "Run deterministic browser-local PII redaction and clause-risk auditing on supplied contract text (or the current brief when text is omitted). Returns riskScore (0-100), riskLevel, redacted preview, matched red flags, and counter-clauses.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          text: { type: "string", description: "Optional contract or brief text to redact and audit." }
        }
      },
      execute: args => App.page.auditText(args.text)
    });

    actions.register({
      name: "calculate_milestones",
      description: "Calculate a risk-adjusted milestone payment schedule, recommended kill fee, weekly rate, and payment terms for a freelance deal budget and duration.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["totalBudget"],
        properties: {
          totalBudget: { type: "number", minimum: 1, maximum: 10000000, description: "Total project budget." },
          currency: { type: "string", enum: ["USD", "CNY", "EUR", "GBP"], description: "Deal currency." },
          riskLevel: { type: "string", enum: ["low", "medium", "high"], description: "Risk tier from audit_contract_text." },
          weeks: { type: "integer", minimum: 1, maximum: 52, description: "Project duration in weeks." }
        }
      },
      execute: args => App.page.computeMilestones(args)
    });

    actions.register({
      name: "load_sample_brief",
      description: "Load one of the built-in sample client briefs into the workspace and run a fresh risk audit and milestone plan.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sampleId"],
        properties: {
          sampleId: { type: "string", enum: App.page.sampleIds(), description: "Sample brief ID from get_deal_state." }
        }
      },
      execute: args => App.page.loadSampleBrief(args.sampleId)
    });

    actions.register({
      name: "add_checklist_item",
      description: "Add a negotiation action item or counter-clause reminder to the workspace checklist. Visitor can delete it manually at any time.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 4, description: "Clear negotiation action item (no personal emails or phone numbers)." },
          priority: { type: "string", enum: ["high", "medium", "low"], description: "Priority level." }
        }
      },
      execute: args => App.page.addChecklistItem(args)
    });

    actions.register({
      name: "remove_checklist_item",
      description: "Remove a checklist item by its id (from get_deal_state).",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["itemId"],
        properties: {
          itemId: { type: "string", description: "Checklist item id such as chk-1." }
        }
      },
      execute: args => App.page.removeChecklistItem(args.itemId)
    });

    actions.register({
      name: "lock_deal_brief",
      description: "Lock an immutable, timestamped snapshot of the current deal audit, milestone schedule, and negotiation checklist under a confirmation code (SL-XXXX). Irreversible: the browser opens a confirmation dialog first. Always read website_get_deal_state in the same turn to supply the current expectedVersion.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["preparedBy", "expectedVersion"],
        properties: {
          preparedBy: { type: "string", minLength: 1, description: "Name or studio label for the locked deal record." },
          expectedVersion: { type: "integer", minimum: 1, description: "Current workspace version from website_get_deal_state." }
        }
      },
      execute: args => App.page.lockDealBrief(args)
    });
  }
}

export const registerActions = SiteActions.registerActions;

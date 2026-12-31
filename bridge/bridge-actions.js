// Cross-origin public read actions shared by ScopeLedger with any peer site on the Open Agentic Web.
// Runs in bridge/action-bridge.html (no access to any visitor's private browser workspace).
import { CLAUSE_RULES, SITE_INFO, auditClauseText, calculateMilestones } from "../js/deal-data.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_deal_state",
      description: "Read ScopeLedger's public site overview, built-in clause risk catalog, limits, and peer directory. Does not access any visitor's private session.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        site: SITE_INFO,
        clauseRulesCount: CLAUSE_RULES.length,
        supportedCurrencies: ["USD", "CNY", "EUR", "GBP"],
        note: "Public bridge mode: paste contract text into website_audit_contract_text or call website_calculate_milestones directly."
      })
    });

    actions.register({
      name: "list_clause_rules",
      description: "Return ScopeLedger's public freelance contract risk catalog with severities and counter-clauses.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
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
      })
    });

    actions.register({
      name: "audit_contract_text",
      description: "Redact PII locally and audit supplied freelance contract or brief text for risk clauses, returning a 0-100 score and recommended counter-clauses.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 10, description: "Contract or project brief text to audit." }
        }
      },
      execute: args => auditClauseText(args.text)
    });

    actions.register({
      name: "calculate_milestones",
      description: "Calculate a risk-adjusted milestone payment split, kill fee, weekly rate, and net payment terms.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["totalBudget"],
        properties: {
          totalBudget: { type: "number", minimum: 1, maximum: 10000000 },
          currency: { type: "string", enum: ["USD", "CNY", "EUR", "GBP"] },
          riskLevel: { type: "string", enum: ["low", "medium", "high"] },
          weeks: { type: "integer", minimum: 1, maximum: 52 }
        }
      },
      execute: args => calculateMilestones(args)
    });
  }
}

export const registerActions = BridgeActions.registerActions;

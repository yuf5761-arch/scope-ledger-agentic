# ScopeLedger — Open Agentic Deal & Clause Desk

An Open Agentic Web (MVP Profile 0.3) static web application built for the **Open Agentic Web Challenge** (Cognizant AI Lab × MIT Media Lab NANDA × Mozilla).

## What It Does
- **Browser-Local PII Redaction & Clause Risk Auditing**: Automatically strips emails, phone numbers, and long numeric sequences before auditing freelance contracts and client briefs across 8 deterministic risk rules (English & Chinese).
- **Risk-Adjusted Milestone Calculator**: Computes milestone deposit splits, weekly effective rates, kill-fee recommendations, and Net-7 / Net-14 payment terms.
- **Grounded Multi-Agent Network (`scope_ledger.network.json`)**:
  - `deal_desk_assistant` (front agent): coordinates audits, milestone math, sample loading, and peer calls.
  - `deal_checklist_manager` (specialist agent): isolates checklist writes and the irreversible `lock_deal_brief` action behind a browser confirmation `<dialog>` and workspace version check (`expectedVersion`).
- **Two-Way Open Agentic Web Interoperability**:
  - **Outbound (with visitor consent cards)**: Connects to live peers `Agent Customs` (`https://montbaga.github.io/agent-customs/agent_customs`) and `Plainly` (`https://sainath998.github.io/plainly-agent/plainly_document_helper`).
  - **Inbound (callable by peers)**: Exposes 4 zero-PII public read actions via `bridge/action-bridge.html` and `bridge/bridge-actions.js` (`callerOrigins: ["*"]`).

## Public Artifacts
- `agent-manifest.json`
- `scope_ledger.network.json`
- `links.json`
- `agent-mcp.json`
- `.well-known/nsdeploy.json` & `.well-known/nsdeploy-agent.json`
- `bridge/action-bridge.html`, `bridge/agent-manifest.json`, `bridge/bridge-actions.js`

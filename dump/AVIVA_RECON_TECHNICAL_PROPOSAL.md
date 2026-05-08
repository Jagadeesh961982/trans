# HighRadius Bankflow Central — Technical Proposal

**Document Type**: Technical Design Proposal  
**Version**: 1.0  
**Date**: May 2026  
**Platform**: Aviva Recon — Transaction Reconciliation Platform  
**Prepared by**: Poorna Jagadeesh, Krishnam Srivastava

---

## 1. What We Are Building

**Aviva Recon** is a web-based transaction reconciliation platform for HighRadius Bankflow Central. It will digitise the end-to-end lifecycle of unmatched bank transactions — from raw data ingestion through investigation and final resolution — across three user teams: **Banking**, **Business**, and **Admin**.

The current POC validates the core workflow. The production build will harden that foundation with a DSL-driven configuration layer, proper role enforcement, and a scalable ingestion pipeline.

| Module | What it delivers |
|---|---|
| Data Ingestion Service | DSL-driven CSV → PostgreSQL pipeline with parallel batch upsert |
| Transaction Service | REST API serving grid data, workflow actions, and audit |
| Transaction Workbench | Role-specific list view with dynamic columns, filters, and bulk actions |
| Transaction Detail Panel | Tabbed detail view — resolution form, activity timeline, comments |
| Banking Operations | Assign, split, mark complete, reopen |
| Business Operations | Investigate, reassign |
| Admin Portal | User management and immutable audit trail |

---

## 2. Technology Stack

### Backend

| Concern | Choice |
|---|---|
| Runtime | Java 25 |
| Framework | Spring Boot 4.0.6 |
| Build | Maven 4.0.0 |
| Database | PostgreSQL |
| Connection Pool | HikariCP |
| Ingestion Layer | Raw JDBC — dynamic SQL, zero hand-written schema |
| Application Layer | Spring Data JPA + Flyway migrations |
| Query Engine | JPA Criteria API + `Specification<T>` |
| Async Processing | `ThreadPoolTaskExecutor` (4 workers, configurable queue) |
| DSL Parsing | Jackson (JSON config files) |

### Frontend

| Concern | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| Routing | React Router v7 |
| Server State | TanStack React Query |
| Styling | Tailwind CSS v4 |
| Component Library | UntitledUI — wrapped behind Highradius-prefixed components |

---

## 3. System Architecture

```
┌──────────────────────────────────────────────────────┐
│                  Browser (React SPA)                  │
│                                                       │
│  AuthContext  |  DslConfigContext  |  React Query     │
│  TransactionsPage  |  Detail Panel  |  Admin Portal   │
└──────────────────────────┬───────────────────────────┘
                           │  REST / JSON
┌──────────────────────────▼───────────────────────────┐
│              Backend — Java Spring Boot               │
│                                                       │
│  Ingestion Service          Transaction Service       │
│  POST /ingest               GET  /api/transactions    │
│  CSV → DSL → Upsert         GET  /api/grid/columns    │
│  Parallel batch insert      POST /api/grid/data       │
│                             POST /api/workflow/{action}│
│                             GET  /api/workflow/audit  │
│                                                       │
│              Shared PostgreSQL Database               │
│      bank | cashbook | partial | cc_sup_others        │
│              workflow_audit  (append-only)            │
└──────────────────────────────────────────────────────┘
```

Two Spring Boot services share one PostgreSQL instance. The Ingestion Service owns raw data loading via JDBC. The Transaction Service owns all business logic via JPA.

---

## 4. Role-Based Access Control

Three roles are planned. RBAC will be enforced at route level (frontend) and at the workflow action level (backend).

| Action | Admin | Banking | Business |
|---|---|---|---|
| View all transactions | ✓ | ✓ | — |
| View assigned transactions | — | — | ✓ |
| Assign / Bulk assign | ✓ | ✓ | — |
| Split transaction | — | ✓ | — |
| Investigate / Send for review | — | — | ✓ |
| Reassign to peer | — | — | ✓ |
| Mark complete | ✓ | ✓ | — |
| Reopen | ✓ | ✓ | — |
| User management | ✓ | — | — |
| Audit trail | ✓ | — | — |
| Post comments | ✓ | ✓ | ✓ |

---

## 5. DSL-Driven Configuration

The defining architectural decision of this platform is a **DSL (Domain Specific Language) layer** — JSON config files that control UI structure, ingestion mappings, and field permissions without touching code.

### What DSL controls

| Concern | Configured via DSL |
|---|---|
| Transaction type tabs visible per role | Yes |
| Table columns per tab per role | Yes |
| Column labels, sort, alignment | Yes |
| Field data type (amount, date, badge, text…) | Yes |
| Read / Write / Hidden permission per field per role | Yes |
| Mandatory fields in forms | Yes |
| CSV → DB field mappings and formatters (ingestion) | Yes |

### Why this matters

- A new transaction type or business unit = one new JSON file, no code change
- Column layout and permission changes deploy without a frontend or backend release
- Supports multi-tenancy — each tenant gets isolated config files

### Ingestion DSL (CSV → PostgreSQL)

Each transaction type has an ingestion DSL that declares field mappings, types, formatters, and upsert conflict keys. At startup, `SchemaInitializer` reads these files and auto-creates or alters the corresponding tables — no manual SQL.

### Grid DSL (Table columns for the UI)

Each transaction type also has a grid DSL that defines which columns appear in the table, their labels and types, and per-role permissions (`READ_ONLY`, `EDITABLE`, `HIDDEN`). The frontend fetches this via `GET /api/grid/columns` and uses it to drive table rendering.

---

## 6. UI Rendering Engine

On the frontend, DSL column definitions are **enriched** at load time: each column's `fieldType` string is resolved to a React render function from a centralized **Column Renderer Registry**.

| Field Type | Renders as |
|---|---|
| `amount` | Right-aligned, DR/CR color-coded value with currency |
| `badge-status` | Colored status chip |
| `ageing` | Day counter with urgency dot (orange > 10 days) |
| `date` | Locale-formatted date |
| `assignee` | Name with avatar initials |
| `task-id` | Bold reference text |

This means every table column that uses a given field type updates visually from one registry entry. New field types require one new function — no table-level changes.

---

## 7. Filtering & Search

**Quick filters** (always visible in toolbar): Status, Ageing bucket, Business Unit — each a dropdown, applied immediately.

**Criteria Search** — A modal-based single-criterion filter builder. The user picks a field, an operator, and a value. Input type adapts to the field type (date picker for dates, number input for amounts, text for everything else). The active filter shows as a chip in the toolbar and can be cleared at any time.

Supported operators: `=`, `!=`, `>`, `<`, `>=`, `<=`, `contains`, `IN`, `NOT IN`

On the backend, each filter criterion goes through a resolution pipeline: validate field visibility for the role → coerce value type → build a composable JPA `Specification<T>` — all filters AND-combined.

---

## 8. Transaction Detail View

Opening a transaction shows a full-panel view with:

- **Left sidebar** — amount (color-coded DR/CR), ageing warning, and three collapsible metadata sections
- **Resolution tab** — two-column form for allocation and additional info fields
- **Activity tab** — chronological timeline from the audit trail (`GET /api/workflow/audit/{taskId}`)
- **Comments tab** — threaded comments with @mention tagging
- **Attachments tab** — planned

Action buttons in the footer are conditional on role + current workflow status:

| Button | When shown |
|---|---|
| Assign | Banking/Admin, status NEW |
| Mark Complete | Banking/Admin, status IN_REVIEW |
| Reopen | Banking/Admin, status SUBMITTED |
| Investigate | Business, status PROCESSING |
| Reassign | Business, status PROCESSING |

---

## 9. Workflow State Machine

All state transitions happen through a central state machine on the backend, validated and audited in a single `@Transactional` boundary.

```
NEW ──(ASSIGN)──► PROCESSING ──(SEND_FOR_REVIEW)──► IN_REVIEW ──(MARK_COMPLETE)──► SUBMITTED
                      │
                 (REASSIGN) ──► PROCESSING
                      │
                  (REJECT) ──► REJECTED
```

Invalid role → `403`. Wrong status for the action → `422`.

---

## 10. Audit Trail

Every workflow action writes an immutable row to `workflow_audit`: task ID, action, from/to status, actor, assignee, timestamp. Indexed for fast retrieval. Exposed read-only to Admin users — no edit or delete.

---

## 11. Clarifications Needed from Client

Before finalising the design, we need answers to the following:

**1. Criteria-based search scope and behaviour**  
In the current POC, criteria search applies a single field-level filter. Should production support multi-criterion search (AND/OR combinations across multiple fields simultaneously)? And should the search run against the database on every change, or should there be a client-side pre-filter for already-loaded rows before hitting the backend?

**2. Full-table search performance expectations**  
The global search bar today queries across all visible fields. For large datasets (millions of rows across transaction types), do you expect sub-second response times? If so, we will need to discuss adding a search index (e.g. PostgreSQL full-text index or an external search layer like Elasticsearch) rather than relying on `LIKE` queries alone.

**3. Role model — fixed three roles or extensible?**  
The current design has three fixed roles: Admin, Banking, Business. Will new roles (e.g. Supervisor, Read-Only Auditor, External Reviewer) need to be added in future without a code deployment? If yes, roles and their action permissions should also move into the DSL config layer.

**4. Transaction splitting — who owns the split sub-transactions?**  
When a Banking user splits a transaction, do the resulting sub-transactions each follow their own independent workflow lifecycle (assigned to different Business users, tracked separately in the audit trail), or does the parent transaction hold the status and splits are just allocation records beneath it?

**5. Comment and @mention system — notifications expected?**  
When a user is @mentioned in a comment, is an in-app notification or email notification required? This affects whether we need a notification service and user preference management, or whether displaying the comment thread is sufficient.

**6. Multi-tenancy — shared database or isolated schemas per tenant?**  
The DSL layer supports isolated config per tenant. But at the database level, should tenant data be fully isolated in separate schemas/databases, or is row-level tenant separation in shared tables acceptable? This decision has significant implications for data migration, backup strategy, and compliance.

---

## Appendix — Terminology

| Term | Meaning |
|---|---|
| DSL | JSON config files defining field mappings, column structure, and permissions — no code change needed |
| RBAC | Role-Based Access Control |
| Enrichment | Injecting React render functions into DSL column definitions at load time |
| WorkflowStatus | Transaction lifecycle: NEW → PROCESSING → IN_REVIEW → SUBMITTED |
| Upsert | Insert-or-update — used by ingestion to safely re-process the same CSV |
| Dead Letter Queue | Stores rows that failed ingestion for manual review and retry |
| Grid View | A configured table view for one transaction type, with role-filtered columns |
| DR/CR | Debit / Credit — direction of a bank transaction |
| Ageing | Days since a transaction entered the system, used for urgency tracking |

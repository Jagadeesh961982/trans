# HighRadius Bankflow Central — Technical Design Document

**Document Type**: Technical Design  
**Version**: 1.0  
**Date**: May 2026  
**Platform**: Aviva Recon — Transaction Reconciliation Platform  
**Prepared by**: Poorna Jagadeesh, Krishnam Srivastava

---

## 1. Design Goals

Before any technology was chosen, we established four goals that every design decision had to serve:

**Configurability over code** — Organisational structures, field permissions, and column layouts change frequently. The system must allow these to change through configuration, not deployments.

**Role isolation** — Banking, Business, and Admin users have fundamentally different views of the same data. The design must enforce this at every layer — not just in the UI, but at the query and workflow levels.

**Traceable by default** — Every action on a transaction must be permanently recorded. Reconciliation is a compliance-sensitive domain; auditability cannot be an afterthought.

**Resilient to evolving requirements** — New transaction types, new business units, and potentially new roles will arrive. The system must absorb these without structural changes.

---

## 2. Core Design Decisions

### 2.1 Configuration Before Code — The DSL Layer

The most significant design decision is externalising UI and data behaviour into a **DSL (Domain Specific Language)** — a set of JSON configuration files that the system reads at startup.

Instead of embedding column definitions, field permissions, or data type behaviour in code, we describe them declaratively. The application reads this configuration and constructs its behaviour from it.

**Why this matters**: A product manager adding a new column to the Banking view, or ops onboarding a new tenant, should not need an engineer and a deployment. The DSL layer makes that possible.

This decision propagates through both layers:
- On the **backend**, the ingestion pipeline and grid query engine are fully DSL-driven — they have no hardcoded knowledge of which fields exist
- On the **frontend**, the table, filters, and form fields are assembled from DSL responses — the UI renders what it is told to render

### 2.2 Two Separate Services with a Shared Database

We separated the **Ingestion Service** from the **Transaction Service** because they have fundamentally different concerns, I/O patterns, and failure modes.

Ingestion is a batch-heavy, write-intensive pipeline — it needs to process thousands of CSV rows quickly, with retry and dead-letter semantics. It should not share a request thread pool or ORM session with the interactive application.

The Transaction Service is a read-heavy, latency-sensitive REST API. It needs clean JPA entities, Flyway-managed schema, and predictable query behaviour.

Sharing a database keeps the architecture simple at this stage, while the service boundary allows them to scale and fail independently.

### 2.3 Workflow as a State Machine, Not Ad-Hoc Logic

Transaction status transitions (NEW → PROCESSING → IN_REVIEW → SUBMITTED) are managed by a central state machine rather than scattered conditional logic across endpoints.

Every transition is: validate role → validate current status → execute → write audit — all within a single transaction. This makes the workflow predictable, testable, and auditable by design. Adding a new transition means registering it in one place.

### 2.4 Frontend Renders What the Backend Describes

Rather than building a fixed UI and mapping API data to it, the frontend is designed to **render what the backend describes**. Column definitions, field types, sort behaviour, and permissions all come from the API. The UI assembles itself from this description.

This "server-driven UI" pattern means the frontend does not need to know which fields exist on a Bank transaction versus a Cashbook transaction. It just renders what it receives, using a registry that maps field types to visual components.

### 2.5 Immutable Audit Trail

The audit trail is append-only by design. No update or delete operation is exposed — not to admins, not to the service layer. This is a deliberate constraint, not a missing feature. Reconciliation platforms carry compliance obligations, and a mutable audit log would undermine the integrity of the record.

---

## 3. System Design

The system is built in three conceptual tiers:

```
┌──────────────────────────────────────────────┐
│              Presentation Tier               │
│   Role-specific SPA — renders DSL responses  │
│   No hardcoded field knowledge               │
└─────────────────────┬────────────────────────┘
                      │
┌─────────────────────▼────────────────────────┐
│               Application Tier               │
│  Transaction Service — workflow, grid, audit  │
│  Ingestion Service  — CSV pipeline, upsert   │
└─────────────────────┬────────────────────────┘
                      │
┌─────────────────────▼────────────────────────┐
│                  Data Tier                   │
│  PostgreSQL — transaction tables + audit     │
│  DSL config files — behaviour definitions    │
└──────────────────────────────────────────────┘
```

Each tier is independently deployable. The presentation tier has no database access. The application tier has no UI knowledge. The data tier has no business logic.

---

## 4. Data Design

### Transaction Data

Each transaction type (Bank, Cashbook, Partial, CC/SUP) lives in its own table. The schema for each table is derived from the ingestion DSL at startup — no migration scripts need to be written when a field is added or a new type is introduced.

This is an unusual choice: rather than a single transactions table with a type discriminator, we chose per-type tables. The reasoning is that different transaction types have substantially different field sets, and forcing them into a shared schema would produce a very wide, sparse table with most columns null for any given row.

### Workflow State

Workflow state (current status, assigned user, previous assignee) is stored on the transaction entity itself. This makes status queries fast and keeps the data model simple.

### Audit Data

Audit records are stored separately in a dedicated `workflow_audit` table. They are never updated, never deleted, and never joined into the main transaction queries. The separation keeps transaction queries clean and the audit log independently queryable.

---

## 5. UI Design Philosophy

### Role-Specific Surfaces, Not a Single Filtered View

Each role sees a genuinely different product, not the same screen with some buttons hidden. Banking users see all transactions and have allocation tools. Business users see only their assigned transactions and have investigation tools. Admin users see system-level views that the other roles never encounter.

This was a deliberate choice over a "hide elements by role" approach because role-specific surfaces are easier to reason about, harder to misconfigure, and produce a cleaner UX for each user type.

### Component Wrapping Strategy

All third-party UI components are wrapped behind Highradius-prefixed internal components before use. Feature code never imports the base library directly.

This gives the team a stable internal API surface. If the underlying component library changes or is replaced, the change happens in one layer without touching feature components. It also allows internal defaults, variant naming, and behaviour to be standardised across the product.

### State Architecture

The frontend has two classes of state:

- **Server state** (transactions, users, audit entries) is owned by the data fetching layer — React Query. It is cached, refetched on staleness, and invalidated on mutations. Components read this state but do not own it.
- **UI state** (open modals, form values, selected rows) is owned by the component that needs it. No global store.

This separation keeps the codebase predictable: data lifecycle decisions (when to refetch, how long to cache) are centralised; UI interaction decisions are localised.

---

## 6. Filtering Design

Filtering is designed to work at two levels:

**Surface-level quick filters** — Status, Ageing, and Business Unit dropdowns that apply common filters immediately without user construction. These are optimised for the 80% case.

**Criteria Search** — A structured filter builder for precise, field-specific queries. The filter is type-aware: the input it presents adapts to the field being filtered (date picker for dates, numeric input for amounts, text for everything else). Operators are constrained by type — you cannot apply "greater than" to a text field.

The design goal is that filters are always transparent to the user — an active filter is always visible as a chip in the toolbar, and clearing it is a single action.

On the backend, filters are resolved through a pipeline that validates visibility (a user cannot filter on a field their role cannot see), coerces the value to the correct type, and composes the result as a JPA Specification — making all filters combinable by design.

---

## 7. Workflow Design

The transaction lifecycle is a linear state machine with one branch:

```
NEW → PROCESSING → IN_REVIEW → SUBMITTED
           ↓
        REJECTED
```

Design principles behind this:

- **Actions are role-gated** — only the right role can trigger each transition. This is enforced at the service layer, not the UI layer.
- **Invalid transitions are rejected, not silently ignored** — attempting to mark complete a transaction that is not yet IN_REVIEW returns an error, not a no-op.
- **Every transition is atomic** — the state update and the audit record are written together or not at all. There is no state where a transaction has moved but the audit has not recorded it.
- **The machine is open for extension** — adding a new transition or a new status requires registering it in the state machine only. The rest of the service layer is untouched.

---

## 8. Ingestion Design

The ingestion pipeline is designed around one principle: **the pipeline has no knowledge of the data it processes**. It reads the DSL to discover field names, types, formatters, and primary keys. It then constructs the transformation and SQL at runtime.

This means adding a new transaction type requires only a new DSL file. No new Java class, no new SQL script, no new pipeline stage.

The pipeline runs with parallel batch processing — rows are partitioned and submitted to a thread pool — because CSV files from banking systems can be large and need to land quickly. Failed rows go to a dead letter queue rather than stopping the batch, so a single malformed row does not block the rest.

---

## 9. Extensibility Considerations

The design is explicitly built to absorb:

| Change | How it is handled |
|---|---|
| New transaction type | New ingestion DSL file + new grid DSL file |
| New field on existing type | Add field to DSL — schema auto-alters at startup |
| New column visible in UI | Update grid DSL — no frontend change |
| New field renderer needed | Register one function in the frontend renderer registry |
| New workflow action | Register one transition in the state machine |
| New tenant | Isolated DSL config directory — no schema change |

The one area intentionally not extensible without code today is **roles**. The three roles are currently hardcoded in the route guards and workflow validations. If the client expects roles to expand or change, this would need to move into the DSL layer — which is a design question for the upcoming meeting.

---

## 10. What the POC Validated

The current POC established that:

- The DSL-driven table renders correctly across all four transaction types
- The workflow transitions work end-to-end from Assign through to Mark Complete
- The criteria search correctly filters by field and operator type
- The split modal correctly validates balance before submission
- The audit trail records all actions and displays them in the detail panel

What the POC does **not yet have** — and what the production build will address:

- Spring Security integration (roles are currently passed in request params)
- Dead letter queue persistence for failed ingestion rows
- Formatter coverage for Cashbook, Partial, and CC/SUP types (only Bank is fully implemented)
- @mention notifications
- Attachment upload/download

---

## 11. Clarifications Needed from Client

**1. Criteria Search — single criterion or multi-criterion?**  
The current design supports one active filter at a time. Should production allow users to combine multiple criteria simultaneously (e.g. Amount > 10,000 AND Status = NEW AND BU = Finance)? This changes the UI model from a single chip to a filter bar, and the backend query builder from a single Specification to a composed chain.

**2. Search at scale — what are the latency expectations?**  
Global text search today uses database LIKE queries. For datasets in the millions, this will not meet sub-second expectations. Do you need fast full-text search across narrative and description fields? If yes, we should plan for PostgreSQL full-text indexes or a dedicated search layer from the start, not as a retrofit.

**3. Are three roles the final model?**  
The design currently has Admin, Banking, and Business as fixed roles. Will there be additional roles — Supervisor, Read-Only, External Auditor — in future? If yes, role definitions and their permitted actions should move into the DSL so they can be added without a deployment.

**4. How do split sub-transactions behave?**  
When a Banking user splits a transaction, do the resulting parts each become independent transactions with their own workflow lifecycle, their own audit trail, and their own assignees — or are they allocation records under a single parent transaction? This fundamentally affects the data model and the workflow state machine.

**5. Are @mention notifications in scope?**  
The comments tab supports @username tagging. Does a mention need to trigger a notification — in-app, email, or both? If yes, this requires a notification service, user contact preferences, and potentially integration with an email provider. If not, the comment thread alone is sufficient.

**6. Multi-tenancy — configuration isolation or full data isolation?**  
The DSL layer supports per-tenant config. But should tenant transaction data be stored in the same tables (row-level separation) or in completely separate schemas or databases? Row-level is simpler to operate but harder to isolate for compliance. Schema-per-tenant is stronger for data isolation but more complex to manage. This decision needs to be made before the data model is finalised.

# HighRadius Bankflow Central — Frontend Technical Proposal

**Document Type**: Technical Design Proposal  
**Version**: 1.0  
**Date**: May 2026  
**Platform**: Aviva Recon — Transaction Reconciliation Platform  
**Prepared by**: Poorna Jagadeesh, Krishnam Srivastava

---

## 1. Overview

We are building a web-based transaction reconciliation platform for HighRadius Bankflow Central, internally named **Aviva Recon**. The platform will serve three user types — Banking teams, Business teams, and Administrators — each with a tailored interface and controlled access to workflows.

The core challenge this platform solves: unmatched bank transactions need to be triaged, investigated, and resolved across multiple teams. Aviva Recon will provide a structured, role-driven workflow to manage this end-to-end.

---

## 2. What We Are Building

| Module | Description |
|---|---|
| Authentication & RBAC | Secure login with role-based access across three user types |
| Transaction Workbench | Central list view with filtering, sorting, and bulk actions |
| Transaction Detail Panel | Full detail view with tabbed sections for resolution, activity, and comments |
| Banking Operations | Assign, allocate, split, mark complete, and reopen transactions |
| Business Operations | Investigate and reassign transactions |
| Admin Portal | User management and immutable audit trail |
| DSL Configuration Layer | Server-driven UI structure — columns, permissions, and field types loaded from backend |

---

## 3. Technology Stack

| Layer | Technology | Reason |
|---|---|---|
| UI Framework | React 18 | Concurrent rendering, component model |
| Language | TypeScript | Type safety across all components and API contracts |
| Build Tool | Vite | Fast HMR in development, optimized production builds |
| Routing | React Router v7 | File-based and nested routing with route-level guards |
| Server State | TanStack React Query | Caching, background sync, and pagination with `keepPreviousData` |
| Styling | Tailwind CSS v4 | Utility-first, zero-runtime CSS via Vite plugin |
| Component Library | UntitledUI (wrapped) | Stable internal API via Highradius-prefixed wrapper components |

All UntitledUI base components will be wrapped in `Highradius`-prefixed components (e.g., `HighradiusButton`, `HighradiusTable`). This insulates feature code from library upgrades and enforces a consistent internal API.

---

## 4. Application Architecture

The frontend will follow a layered architecture:

```
┌─────────────────────────────────────────────────┐
│                React Router v7                   │
│      /login | /admin/* | /banking/* | /business/*│
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│                 Context Layer                    │
│   AuthContext (session)  │  DslConfigContext     │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│              Page Components                     │
│  TransactionsPage │ AuditTrail │ UserManagement  │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│            Feature Components                    │
│  UiTable │ TransactionDetail │ Modals │ Search   │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│         Highradius UI Component Library          │
│   Button │ Checkbox │ Select │ Table │ Modal     │
└──────────────────────┬──────────────────────────┘
                       │
          ┌────────────▼────────────┐
          │   Backend (Spring Boot)  │
          │   + Mock Fallback Layer  │
          └─────────────────────────┘
```

**Key principle**: Pages own data fetching. Feature components receive props. UI components are stateless. Contexts handle cross-cutting concerns.

---

## 5. Role-Based Access Control (RBAC)

The platform will enforce RBAC at three levels:

**Route level** — A `Protected` component will guard every route. Unauthenticated users are redirected to `/login`. Users accessing a route outside their role are redirected to their home.

**UI level** — Navigation items, table columns, and action buttons will all be conditional on role. Column visibility and field permissions will also be driven by the DSL (see Section 6).

**Action level** — What a user can do on a transaction depends on both their role and the transaction's current workflow status:

| Action | Admin | Banking | Business |
|---|---|---|---|
| View all transactions | ✓ | ✓ | — |
| View assigned transactions | — | — | ✓ |
| Assign / Allocate | ✓ | ✓ | — |
| Split transaction | — | ✓ | — |
| Investigate | — | — | ✓ |
| Reassign to peer | — | — | ✓ |
| Mark complete / Reopen | ✓ | ✓ | — |
| User management | ✓ | — | — |
| Audit trail | ✓ | — | — |
| Post comments | ✓ | ✓ | ✓ |

---

## 6. DSL-Driven Configuration

One of the defining technical decisions for this platform is a **DSL (Domain Specific Language) configuration layer**. Instead of hardcoding table columns, field types, and permissions in the frontend, these will be fetched from the backend at runtime.

### Why DSL?

- Column layouts, labels, and permissions can change without a frontend deployment
- New transaction types or business units can be onboarded through config alone
- Supports multi-tenancy — each tenant can have isolated column and permission definitions
- Satisfies the non-functional requirement for configurability

### What the DSL Will Control

| Concern | DSL-Driven |
|---|---|
| Which tabs (transaction types) are visible per role | Yes |
| Which columns appear in the table per tab per role | Yes |
| Column labels, alignment, and sortability | Yes |
| Field data type (amount, date, badge, text, etc.) | Yes |
| Read / Write / Hidden permission per field per role | Yes |
| Mandatory vs. optional fields in forms | Yes |

### Column Schema

Each table column will be defined by a `DslColumn` object received from the backend:

```typescript
interface DslColumn {
  fieldId: string;
  label: string;
  fieldType: FieldType;       // drives cell rendering
  sortable: boolean;
  isHeader: boolean;          // visible in table vs. detail-only
  permission: 'READ_ONLY' | 'READ_WRITE' | 'HIDDEN';
  writable: boolean;
  mandatory: boolean;
  source: 'system' | 'manual' | 'tagging' | 'dropdown';
  align?: 'left' | 'right';
}
```

### Field Type Rendering

The `fieldType` property on each column maps to a rendering function. We will maintain a **Column Renderer Registry** — a centralized map from field type to React component:

```
'amount'       → right-aligned, color-coded with DR/CR sign and currency
'badge-status' → colored status chip
'ageing'       → day counter with urgency color dot
'date'         → locale-formatted date
'assignee'     → name with avatar initials
'task-id'      → bold branded reference link
...
```

On startup, the frontend will fetch column definitions from the API, then **enrich** each column by injecting its render function from the registry before passing columns to the table. This means:

- Changing a renderer updates every table that uses that field type in one place
- Adding a new field type requires registering a single function
- Zero frontend changes needed for column config updates from the backend

---

## 7. Transaction Workbench

The transaction list page will be the primary workspace. It will include:

**Tab navigation** — one tab per transaction type (Bank, Cashbook, Partial, CC/SUP). Tabs and their column configurations come from the DSL.

**Toolbar with filters:**
- Global text search (debounced)
- Criteria search builder (see Section 8)
- Quick-access dropdowns: Status, Ageing bucket, Business Unit

**Table features:**
- DSL-driven columns with per-column sort
- Row checkbox selection with indeterminate "select all"
- Bulk action bar when rows are selected (Assign, etc.)
- Skeleton loading rows during fetch
- `keepPreviousData` for smooth pagination — no blank flash on page change

**Data fetching strategy**: TanStack React Query will be used with a query key that includes all active filters, sort, and pagination state. Any filter change automatically triggers a refetch. A mock service layer will act as fallback when the backend is unavailable.

---

## 8. Filtering & Criteria Search

We will build a **Criteria Search** — a modal-based single-criterion filter builder.

Users will select a field from the column list, choose an operator, and provide a value. The input type adapts automatically:
- Date fields → date picker
- Numeric fields (amount, variance) → number input
- Text fields → text input

**Supported operators**: equals, not equals, greater than, less than, ≥, ≤, contains

The active filter will appear as a chip in the toolbar and can be cleared at any time. The filter criterion is passed as part of the React Query key, triggering an automatic refetch.

---

## 9. Transaction Detail View

When a user selects a transaction, a full-panel detail view will open. The layout will have:

**Left sidebar (fixed width):**
- Transaction amount (color-coded by DR/CR)
- Ageing warning if overdue
- Three collapsible metadata sections: Transaction, Assigned To, Others

**Right panel (tabbed):**

| Tab | Content |
|---|---|
| Resolution | Two-column form: Allocation details + Additional info |
| Activity | Chronological action timeline with actor, timestamp, and detail |
| Comments | Threaded comments with @mention tagging |
| Attachments | Document upload/download (planned) |

**Action footer:** Contextual buttons based on role and current workflow status (Assign, Mark Complete, Reopen, Investigate, Reassign).

**Navigation:** Previous / Next buttons to move through the transaction list without closing the panel.

---

## 10. Banking Operations

Banking users will have access to five workflow operations, each as a focused modal:

| Modal | Purpose |
|---|---|
| Assign | Select a business group and assign a preparer |
| Allocate | Allocate a transaction to a specific business user |
| Split | Divide a transaction amount across multiple users with real-time balance tracking |
| Mark Complete | Submit a completion reason (Journal creation, Receipt creation, Manual match) |
| Reopen | Reopen a closed or submitted transaction |

The **Split modal** is the most complex operation: it will render multiple split rows, track the running allocated total against the original amount, and show a color-coded progress bar (green = balanced, orange = remaining, red = over-allocated).

---

## 11. Business User Operations

Business users will have two operations:

**Investigation Modal** — The form adapts to the transaction type:
- Bank / Partial: allocation amount, currency, payer name, return-to-source
- Cashbook / CC-SUP: ledger reference, bank statement date/ref, void/cancel/reverse option with conditional reason field

For transactions in `New` or `Assigned` status, submitting the form will first transition the transaction to `In Progress` before saving the investigation details.

**Reassign Modal** — Live user search (excluding self) with a required reason field. Reason is mandatory to complete reassignment.

---

## 12. Admin Portal

**User Management** — Full CRUD for user accounts. Fields: name, email, role, business unit, department, status. Create and edit via modal form. Delete with confirmation dialog. Filterable by name/email and role.

**Audit Trail** — An immutable log of every action taken on every transaction. Filterable by action type, date range, and search. Action types include: CREATED, ALLOCATED, ASSIGNED, RESOLVED, SPLIT, REASSIGNED, COMPLETED, REOPENED, COMMENT. Each entry shows the actor, timestamp, and a description.

---

## 13. State Management Strategy

| State Type | Approach |
|---|---|
| Server data (transactions, users, audit) | TanStack React Query |
| UI state (modals, forms, selection) | React `useState` co-located in owning component |
| Session and auth | React Context (`AuthContext`) |
| DSL column config | React Context (`DslConfigContext`) |

No global client state library (Redux/Zustand) is planned. React Query handles all server state. Component-local `useState` handles UI state. This keeps the architecture simple and avoids unnecessary abstraction.

---

## 14. Project Structure

```
src/
├── pages/               # Top-level page components
├── components/
│   ├── ui/              # Highradius wrapper components (Button, Table, Input, etc.)
│   ├── auth/            # Login
│   ├── banking/         # Banking operation modals
│   ├── business/        # Business operation modals
│   ├── admin/           # Admin portal pages
│   └── layout/          # AppLayout, TopNav, Sidebar
├── context/             # AuthContext, DslConfigContext
├── config/              # Column renderer registry
├── services/            # API calls + mock fallback layer
├── types/               # Shared TypeScript interfaces
└── utils/               # Formatting helpers
```

---

## 15. Development Approach

- **Mock-first development**: All API calls will fall back to a mock service layer, allowing frontend development to proceed independently of backend readiness.
- **DSL from day one**: Column and tab configuration will be fetched from the API from the start, with mocks matching the expected schema.
- **Type safety**: All API responses, DSL column definitions, and component props will be fully typed in TypeScript.
- **No over-engineering**: We will not add abstractions before they are needed. Three similar blocks of code is better than a premature abstraction.

---

## Appendix — Key Terminology

| Term | Meaning |
|---|---|
| DSL | Domain Specific Language — backend config defining column structure, permissions, and field types |
| RBAC | Role-Based Access Control |
| Enrichment | Injecting React render functions into raw DSL column definitions at runtime |
| FieldType | A string that maps a DSL column to its cell rendering component |
| WorkflowStatus | Lifecycle state of a transaction: New → Assigned → In Progress → Submitted → Closed |
| Mock layer | Client-side fallback data service for development without a live backend |
| BU | Business Unit |
| DR/CR | Debit / Credit |
| Ageing | Days since a transaction was created, used for urgency tracking |

# HighRadius Bankflow Central — Frontend Technical Documentation

**Document Version**: 1.0  
**Date**: May 2026  
**Platform**: Aviva Recon — Transaction Reconciliation Platform  
**Prepared by**: Frontend Engineering Team  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Technology Stack](#2-technology-stack)
3. [Application Architecture](#3-application-architecture)
4. [Project Structure](#4-project-structure)
5. [DSL-Driven Configuration Framework](#5-dsl-driven-configuration-framework)
6. [Role-Based Access Control (RBAC)](#6-role-based-access-control-rbac)
7. [Authentication & Session Management](#7-authentication--session-management)
8. [UI Component Library](#8-ui-component-library)
9. [Transaction List & Rendering Engine](#9-transaction-list--rendering-engine)
10. [Filtering & Criteria Search System](#10-filtering--criteria-search-system)
11. [Transaction Detail View](#11-transaction-detail-view)
12. [Banking Operations](#12-banking-operations)
13. [Business User Operations](#13-business-user-operations)
14. [Admin Portal Features](#14-admin-portal-features)
15. [State Management & Data Flow](#15-state-management--data-flow)
16. [Routing & Navigation](#16-routing--navigation)
17. [Type System](#17-type-system)
18. [Performance & Accessibility](#18-performance--accessibility)
19. [Build & Development Configuration](#19-build--development-configuration)

---

## 1. Executive Summary

Aviva Recon is a web-based transaction reconciliation platform built for **HighRadius Bankflow Central**. It provides structured workflows for Banking teams, Business teams, and Administrators to manage, investigate, and resolve unmatched bank transactions through a role-specific interface.

The frontend is a **React 18 single-page application (SPA)** with a server-driven configuration layer (DSL) that controls UI structure, column visibility, field rendering, and workflow state transitions — without requiring frontend code changes for configuration updates.

### Key Capabilities Delivered

| Capability | Description |
|---|---|
| Role-Based UI | Three distinct role interfaces: Admin, Banking, Business |
| DSL-Driven Tables | Columns, field types, and permissions loaded dynamically from backend |
| Transaction Lifecycle | Full support for Allocate → Investigate → Complete → Reopen cycle |
| Transaction Splitting | Banking users can divide one transaction into multiple allocations |
| Criteria Search | Single-criterion search builder with type-aware operators |
| Audit Trail | Immutable admin-visible log of all actions with filtering |
| User Management | Admin CRUD for all user accounts with role and status control |
| Comment System | Threaded comments with @tagging for cross-role communication |

---

## 2. Technology Stack

| Category | Technology | Version |
|---|---|---|
| UI Framework | React | 18.3.1 |
| Language | TypeScript | 5.x |
| Build Tool | Vite | 5.4.2 |
| Routing | React Router | v7 |
| Data Fetching | TanStack React Query | 5.100.9 |
| Styling | Tailwind CSS | 4.2.4 |
| Base UI Components | UntitledUI | 0.0.22 |
| Icons | @untitledui/icons | 0.0.22 |
| Module Resolution | ESM via Vite bundler | — |

### Design Decisions

**React 18** was selected for its concurrent rendering capabilities and the `useTransition` API, which allows UI state transitions to remain responsive during heavy rendering cycles.

**TanStack React Query** manages all server-state (transactions, user lists, audit entries) with built-in caching, background refetching, and `keepPreviousData` for seamless pagination transitions.

**Tailwind CSS v4** provides a utility-first approach to styling with the Vite plugin for zero-runtime CSS extraction, ensuring minimal production CSS bundle size.

**UntitledUI** serves as the base component library. All UntitledUI components are wrapped in Highradius-prefixed components to provide a stable internal API and allow library upgrades without impacting consuming code.

---

## 3. Application Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        Browser (SPA)                              │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    React Router v7                           │  │
│  │  /login  |  /admin/*  |  /banking/*  |  /business/*         │  │
│  └───────────────────┬─────────────────────────────────────────┘  │
│                       │                                            │
│  ┌────────────────────▼────────────────────────────────────────┐  │
│  │                  Context Layer                               │  │
│  │   AuthContext (user session)  │  DslConfigContext (UI config)│  │
│  └────────────────────┬────────────────────────────────────────┘  │
│                        │                                           │
│  ┌─────────────────────▼───────────────────────────────────────┐  │
│  │               Page Components                                │  │
│  │  TransactionsPage  │  AuditTrail  │  UserManagement          │  │
│  └────────────┬────────────────────────────────────────────────┘  │
│               │                                                    │
│  ┌────────────▼────────────────────────────────────────────────┐  │
│  │          Feature Components                                  │  │
│  │  UiTable  │ TransactionDetail  │ Modals  │ CriteriaSearch    │  │
│  └────────────┬────────────────────────────────────────────────┘  │
│               │                                                    │
│  ┌────────────▼────────────────────────────────────────────────┐  │
│  │       Highradius UI Component Library (wrappers)             │  │
│  │  Button  │ Checkbox  │ Select  │ Table  │ Input  │ Modal      │  │
│  └────────────┬────────────────────────────────────────────────┘  │
│               │                                                    │
│  ┌────────────▼────────────────────────────────────────────────┐  │
│  │              UntitledUI Base Library                         │  │
│  └─────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                         │
              ┌──────────▼──────────┐
              │   Backend API Layer  │
              │  (Java Spring Boot)  │
              │  + Fallback to Mock  │
              └─────────────────────┘
```

### Layered Architecture Principles

1. **Page layer** — orchestrates data fetching and passes data downward
2. **Feature components** — receive data as props, own local UI state
3. **UI components** — stateless, purely presentational
4. **Context layer** — cross-cutting concerns (auth, DSL config)

---

## 4. Project Structure

```
src/
├── pages/
│   └── TransactionsPage.tsx         # Main transaction list page
│
├── components/
│   ├── ui/                          # Highradius wrapper components
│   │   ├── HighradiusButton.tsx
│   │   ├── HighradiusCheckbox.tsx
│   │   ├── HighradiusSelect.tsx
│   │   ├── HighradiusTable.tsx
│   │   ├── HighradiusInput.tsx
│   │   ├── HighradiusTextarea.tsx
│   │   ├── HighradiusDialog.tsx
│   │   ├── HighradiusModal.tsx
│   │   ├── HighradiusAvatar.tsx
│   │   └── controls.tsx             # Backward-compat barrel re-exports
│   │
│   ├── auth/
│   │   └── Login.tsx                # Login page with demo credentials
│   │
│   ├── banking/                     # Banking-team operation modals
│   │   ├── AllocationModal.tsx
│   │   ├── AssignModal.tsx
│   │   ├── MarkCompleteModal.tsx
│   │   ├── ReopenModal.tsx
│   │   └── SplitModal.tsx
│   │
│   ├── business/                    # Business-team operation modals
│   │   ├── InvestigationModal.tsx
│   │   └── ReassignModal.tsx
│   │
│   ├── admin/                       # Admin portal pages
│   │   ├── AuditTrail.tsx
│   │   └── UserManagement.tsx
│   │
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   └── TopNav.tsx
│   │
│   ├── untitleduicomponents/        # Base UntitledUI library
│   │
│   ├── CriteriaSearch.tsx           # Search/filter builder
│   ├── Sidebar.tsx                  # Left navigation
│   ├── TransactionDetail.tsx        # Transaction detail panel
│   └── UiTable.tsx                  # DSL-driven data table
│
├── context/
│   ├── AuthContext.tsx              # User session context
│   └── DslConfigContext.tsx         # Dynamic UI configuration context
│
├── config/
│   └── columnRenderers.tsx          # Field type → React renderer registry
│
├── services/
│   ├── api.ts                       # Spring Boot API calls
│   └── mockApi.ts                   # Fallback mock data layer
│
├── types/
│   └── index.ts                     # Shared TypeScript interfaces
│
├── data/
│   └── mockData.ts                  # Static mock transactions/users
│
└── utils/
    └── helpers.ts                   # Formatting utilities
```

---

## 5. DSL-Driven Configuration Framework

One of the core architectural differentiators of this platform is the **DSL (Domain Specific Language) configuration layer**. Rather than hardcoding table columns, field types, permissions, and rendering rules into component code, these definitions are loaded dynamically from the backend configuration API at runtime.

### 5.1 What the DSL Controls

| Concern | Controlled By DSL |
|---|---|
| Which tabs (transaction types) are visible | Yes |
| Which columns appear per tab per role | Yes |
| Column labels and alignment | Yes |
| Field data type (date, amount, badge, etc.) | Yes |
| Column sortability | Yes |
| Read/Write/Hidden permission per field per role | Yes |
| Mandatory vs. optional fields | Yes |

### 5.2 DSL Column Schema

Each column in the system is represented by the `DslColumn` interface:

```typescript
interface DslColumn {
  fieldId: string;         // Unique field identifier (e.g., "taskId", "amount")
  key: string;             // Property key on the Transaction object
  dataKey: string;         // Resolved data key (may differ from key)
  label: string;           // Display label in table header
  fieldType: FieldType;    // Rendering type — drives cell renderer selection
  sortable: boolean;       // Whether column is sortable
  isHeader: boolean;       // Whether column appears in table (vs. detail-only)
  permission: 'READ_ONLY' | 'READ_WRITE' | 'HIDDEN';
  writable: boolean;       // Editable in forms
  mandatory: boolean;      // Required in forms
  description: string;     // Tooltip or help text
  source: 'system' | 'tagging' | 'manual' | 'manual-banking' | 'manual-supervisor' | 'dropdown';
  subKey?: string;         // Nested property accessor
  align?: 'left' | 'right';
  render?: (tx: Transaction) => React.ReactNode;  // Injected by enrichColumns()
}
```

### 5.3 Field Types

The `FieldType` union defines all supported rendering modes:

| Field Type | Rendering Behavior |
|---|---|
| `task-id` | Bold branded link-style text |
| `badge-status` | Colored status badge (e.g., New, In Progress, Closed) |
| `badge-type` | Transaction type chip (Bank, Cashbook, Partial, CC/SUP) |
| `badge-drcr` | Debit/Credit indicator with sign |
| `amount` | Right-aligned, sign-colored amount with currency code |
| `plain-amount` | Right-aligned plain number |
| `unallocated` | Unallocated amount with fallback display |
| `variance` | Variance field with right-align |
| `alloc-amount` | Allocated amount |
| `ageing` | Days counter with color-coded urgency dot |
| `date` | Locale-formatted date string |
| `text` | Default left-aligned text |
| `text-sub` | Two-line text with secondary label |
| `mono` | Monospace font for IDs/references |
| `narrative` | Truncated long text with ellipsis |
| `truncated-text` | Truncated text |
| `currency-badge` | Currency code as pill badge |
| `assignee` | Assignee name with avatar initials |
| `match-id` | Match reference ID |
| `default` | Plain string fallback |

### 5.4 Column Renderer Registry

All field-type-to-React-component mappings live in a central registry at `src/config/columnRenderers.tsx`:

```typescript
// Registry pattern
const COLUMN_RENDERERS: Record<string, RendererFn> = {
  'task-id':     (tx)      => <span className="font-medium text-brand-600">{tx.taskId}</span>,
  'amount':      (tx, col) => <AmountCell tx={tx} col={col} />,
  'ageing':      (tx)      => <AgeingCell tx={tx} />,
  'badge-status':(tx)      => <StatusBadge status={tx.workflowStatus} />,
  // ... all field types
  'default':     (tx, col) => <span>{String(tx[col.dataKey ?? col.key] ?? '')}</span>,
};
```

**Enrichment** — The DSL config context calls `enrichColumns()` after fetching column definitions, injecting the `render` function into each `DslColumn` object before passing it to the table:

```typescript
export function enrichColumns(dslColumns: DslColumn[]): DslColumn[] {
  return dslColumns.map(col => ({
    ...col,
    render: (tx: Transaction) => {
      const renderer = COLUMN_RENDERERS[col.fieldType] ?? COLUMN_RENDERERS['default'];
      return renderer(tx, col);
    },
  }));
}
```

This pattern ensures:
- Rendering logic is centralized — changing a renderer updates every table column using that type
- New field types can be added by registering one entry in the registry
- Column config changes (labels, visibility, permissions) require only backend DSL changes, zero frontend deployments

### 5.5 DslConfigContext

`src/context/DslConfigContext.tsx` provides the configuration to all components:

```typescript
interface DslConfigContextValue {
  tabs: Tab[];                                // Available transaction type tabs
  columnConfigs: Record<string, DslColumn[]>; // Columns per tab type
  loading: boolean;
  error: string;
}
```

**Loading sequence:**

```
App mounts
   │
   ▼
DslConfigContext.Provider mounts
   │
   ├─→ API: GET /api/transaction-types      (fetch available tabs)
   │         fallback: mock tab list
   │
   ├─→ For each tab type:
   │     API: GET /api/columns?type={type}&role={role}
   │           fallback: mock column config
   │
   └─→ enrichColumns() called on each config
         → injects render() functions
         → columnsConfigs populated
```

---

## 6. Role-Based Access Control (RBAC)

The platform enforces RBAC at three levels: route protection, UI visibility, and action permissions.

### 6.1 Roles

| Role | Description | Home Route |
|---|---|---|
| `admin` | Full system access; user management, audit trail, all transactions | `/admin/transactions` |
| `banking` | Views all bank transactions; allocates, splits, marks complete | `/banking/transactions` |
| `business` | Views assigned transactions only; investigates, reassigns | `/business/transactions` |

### 6.2 Route-Level Protection

A `Protected` higher-order component wraps all authenticated routes:

```typescript
function Protected({ children, roles }: { children: React.ReactNode; roles?: AppRole[] }) {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(currentUser.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
```

Routes are declared with role arrays:

```typescript
<Route path="/admin/*" element={
  <Protected roles={['admin']}><AdminLayout /></Protected>
} />
```

### 6.3 UI-Level Access

UI-level RBAC governs:

- **Sidebar navigation items** — `NAV[role]` shows only relevant links
- **Transaction tabs** — DSL column config filtered by role
- **Action buttons in TransactionDetail** — different buttons rendered per role + status
- **Table columns** — `DslColumn.permission === 'HIDDEN'` columns excluded
- **Form fields** — `DslColumn.writable` controls edit access

### 6.4 Action Matrix

| Action | Admin | Banking | Business |
|---|---|---|---|
| View all transactions | ✓ | ✓ | — |
| View assigned transactions | — | — | ✓ |
| Assign transaction | ✓ | ✓ | — |
| Split transaction | — | ✓ | — |
| Investigate transaction | — | — | ✓ |
| Reassign to peer | — | — | ✓ |
| Mark complete | ✓ | ✓ | — |
| Reopen transaction | ✓ | ✓ | — |
| Manage users | ✓ | — | — |
| View audit trail | ✓ | — | — |
| Post comments | ✓ | ✓ | ✓ |

---

## 7. Authentication & Session Management

### 7.1 Login Flow

Authentication is handled by `src/components/auth/Login.tsx` and `src/context/AuthContext.tsx`.

```
User submits credentials
        │
        ▼
AuthContext.login(email, password)
        │
        ├─→ API: POST /api/auth/login
        │         (with { email, password })
        │
        │   On success: store JWT token
        │   On failure: fallback to mock USERS array
        │
        ▼
User object persisted to localStorage
(password field stripped before storage)
        │
        ▼
Router redirects to role-appropriate home
```

### 7.2 AuthContext

```typescript
interface AuthContextValue {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}
```

**Session persistence**: On mount, `AuthContext` reads from `localStorage` to restore session across browser refreshes. On logout, local storage is cleared and the router redirects to `/login`.

### 7.3 Login Screen Features

- Email / password form with real-time validation
- Password visibility toggle
- **Demo credential buttons** for rapid testing (Admin, Banking, Business personas)
- Error display for invalid credentials
- Branded hero section with gradient background

---

## 8. UI Component Library

All UI components follow a **wrapper-first** strategy: UntitledUI base components are never imported directly in feature code. Every component has a `Highradius`-prefixed wrapper that forms the stable internal API.

### 8.1 Component Catalog

#### HighradiusButton

```typescript
interface HighradiusButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isDisabled?: boolean;
  isLoading?: boolean;
  onPress?: () => void;
}
```

| Variant | Maps To (UntitledUI) | Visual |
|---|---|---|
| `primary` | `primary` | Filled brand color |
| `secondary` | `secondary` | Outlined |
| `ghost` | `tertiary` | Text only |
| `danger` | `primary-destructive` | Filled red |

Loading state renders a spinner icon and disables the button automatically.

---

#### HighradiusCheckbox

```typescript
interface HighradiusCheckboxProps {
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
}
```

Supports the `indeterminate` state for the "select all" header checkbox — when some (but not all) rows in a table are selected.

---

#### HighradiusSelect

```typescript
interface HighradiusSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
  label?: string;
}
```

Renders a native `<select>` styled with Tailwind. Accepts either `options` array or React children for maximum flexibility.

---

#### HighradiusTable

A set of semantic table primitives:

| Export | Renders |
|---|---|
| `HighradiusTable` | `<table>` with base styling |
| `HighradiusTableHeader` | `<thead>` |
| `HighradiusTableBody` | `<tbody>` |
| `HighradiusTableRow` | `<tr>` with hover state |
| `HighradiusTableHead` | `<th>` with sort cursor |
| `HighradiusTableCell` | `<td>` with padding |

---

#### HighradiusInput / HighradiusTextarea

Standard form input components with:
- Label above (uppercase, 12px, `text-gray-500`)
- Focus ring using `focus:ring-2 focus:ring-brand-500`
- Error state with red border and message below
- Required asterisk indicator

---

#### HighradiusDialog / HighradiusModal

Two overlay patterns:
- **Dialog** — confirmation dialogs, small centered overlays
- **Modal** — full workflow modals, larger, scrollable content area

Both:
- Fixed positioning with `backdrop-filter: blur(4px)` overlay
- Close on Escape key and backdrop click
- Header + content + footer layout zones

---

#### HighradiusAvatar

Renders user initials in a colored circle as an avatar. Used throughout for assignee display and the navigation sidebar user chip.

---

#### controls.tsx — Backward Compatibility Barrel

```typescript
// src/components/ui/controls.tsx
export { HighradiusButton as UiButton } from './HighradiusButton';
export { HighradiusCheckbox as UiCheckbox } from './HighradiusCheckbox';
export { HighradiusInput as UiTextField } from './HighradiusInput';
export { HighradiusModal as UiModal } from './HighradiusModal';
export { HighradiusDialog as UiDialog } from './HighradiusDialog';
```

This re-export file allows older component references to `UiButton`, `UiTextField`, etc. to continue working without changes.

---

## 9. Transaction List & Rendering Engine

### 9.1 TransactionsPage Overview

`src/pages/TransactionsPage.tsx` is the main transaction list page. It is the most data-intensive component, orchestrating:

- Tab navigation (transaction type switching)
- Column configuration loading from DSL
- Filtering and search state
- Pagination and sorting
- Row selection with bulk actions
- Detail panel opening

### 9.2 State Model

```typescript
// Pagination
const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(20);

// Sorting
const [sortKey, setSortKey] = useState<string>('');
const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

// Filtering
const [search, setSearch] = useState('');
const [statusFilter, setStatusFilter] = useState('');
const [ageingFilter, setAgeingFilter] = useState('');
const [buFilter, setBuFilter] = useState('');
const [savedSearch, setSavedSearch] = useState<SavedSearch | null>(null);

// Selection
const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
const [selectedTxIndex, setSelectedTxIndex] = useState<number | null>(null);

// UI
const [showBulkAssign, setShowBulkAssign] = useState(false);
const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
```

### 9.3 Data Fetching

Transactions are fetched using TanStack React Query. The query key includes all filter/sort/pagination parameters so changes automatically trigger a refetch:

```typescript
const { data, isLoading } = useQuery({
  queryKey: [
    'transactions', activeTab, page, pageSize,
    search, statusFilter, ageingFilter, buFilter,
    sortKey, sortDir, savedSearch, currentUser?.id
  ],
  queryFn: () => fetchTransactions({
    type: activeTab,
    page, pageSize,
    search, statusFilter, ageingFilter, buFilter,
    sortKey, sortDir,
    savedSearch,
    requestedFields,     // derived from visible DSL columns
    userId: currentUser?.id,
    role: currentUser?.role,
  }),
  enabled: !!currentUser && !!activeTab,
  placeholderData: keepPreviousData,  // prevents blank flash on page change
  staleTime: 30_000,
});
```

**Resilience pattern**: The service layer attempts the real API first and silently falls back to mock data on any network or server error:

```typescript
async function fetchTransactions(opts: FetchOptions) {
  try {
    return await getTransactionsApi(opts);
  } catch {
    return getTransactionsMock(opts);
  }
}
```

### 9.4 UiTable Component

`src/components/UiTable.tsx` is a pure data table that receives DSL-enriched columns and renders them:

```typescript
interface UiTableProps {
  transactions: Transaction[];
  columns: DslColumn[];             // DSL columns with injected render()
  onSelect: (tx: Transaction, index: number) => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  onSort: (key: string) => void;
  page: number;
  pageSize: number;
  totalPages: number;
  totalResults: number;
  loading?: boolean;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
}
```

**Cell rendering logic:**

```typescript
// For each cell, call the DSL-injected render function if present
const cellContent = col.render
  ? col.render(tx)
  : String(tx[col.dataKey ?? col.key] ?? '');
```

**Loading state**: When `loading` is true, the table renders skeleton rows — placeholder rows with animated gray bars where data would appear.

**Empty state**: When `transactions` is empty and not loading, a centered empty-state illustration and message replaces the table body.

**Sort indicators**: Each sortable column header renders a double-chevron icon. The active sort column shows a single directional arrow (up or down).

**Pagination footer:**

```
┌─────────────────────────────────────────────────────────────────┐
│  Rows per page: [20 ▼]    Showing 1-20 of 143 results          │
│                           [◀] [1] [2] [3] ... [8] [▶]          │
└─────────────────────────────────────────────────────────────────┘
```

### 9.5 Toolbar Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ [Tab: Bank] [Tab: Cashbook] [Tab: Partial] [Tab: CC/SUP]             │
├──────────────────────────────────────────────────────────────────────┤
│ [🔍 Search...]  [+ Filter]  │ Status ▼  │ Ageing ▼  │ BU ▼          │
│                             │         Bulk: [Assign] [Other ▼]       │
└──────────────────────────────────────────────────────────────────────┘
```

- **Global search** — full-text search across transaction fields, debounced
- **+ Filter** — opens the CriteriaSearch modal for saved field-level filters
- **Status dropdown** — quick-filter by workflow status
- **Ageing dropdown** — quick-filter by age bucket (0-5d, 5-10d, 10d+)
- **Business Unit dropdown** — filter by BU (banking/admin only)
- **Bulk action bar** — appears when rows are selected; shows count and action buttons

---

## 10. Filtering & Criteria Search System

### 10.1 Overview

`src/components/CriteriaSearch.tsx` provides a structured single-criterion filter builder. Users construct filters by selecting a field, an operator, and a value. The filter is applied to the transaction query and can be saved for reuse.

### 10.2 Supported Operators

| Operator Code | Display Label | Applies To |
|---|---|---|
| `EQ` | equals | All types |
| `NEQ` | not equals | All types |
| `GT` | greater than | Numeric, Date |
| `LT` | less than | Numeric, Date |
| `GTE` | ≥ | Numeric, Date |
| `LTE` | ≤ | Numeric, Date |
| `CONTAINS` | contains | Text |

### 10.3 Type-Aware Input Rendering

The value input rendered in the filter form adapts to the field's data type:

```typescript
const NUMERIC_FIELD_TYPES = new Set([
  'amount', 'unallocated', 'variance', 'alloc-amount', 'plain-amount'
]);
const DATE_FIELD_TYPES = new Set(['date']);

// In render:
if (DATE_FIELD_TYPES.has(selectedColumn.fieldType)) {
  return <input type="date" ... />;
}
if (NUMERIC_FIELD_TYPES.has(selectedColumn.fieldType)) {
  return <input type="number" step="0.01" ... />;
}
return <input type="text" ... />;
```

### 10.4 SavedSearch Interface

```typescript
interface SavedSearch {
  id: string;
  name: string;
  fieldId: string;
  fieldLabel: string;
  operator: string;
  operatorLabel: string;
  value: string | number;
  displayValue: string;
}
```

### 10.5 Filter Lifecycle

```
User clicks [+ Filter]
      │
      ▼
CriteriaSearch modal opens
      │
User selects field → operator → value
      │
      ▼
onSave(SavedSearch) called
      │
      ▼
savedSearch state updated in TransactionsPage
      │
      ▼
React Query key changes → refetch triggered
      │
      ▼
Active filter chip displayed in toolbar
      │
User clicks [✕ Clear] on chip
      │
      ▼
savedSearch = null → query reset
```

### 10.6 Quick Filters

Three quick-access dropdown filters are always visible in the toolbar:

**Status Filter** — Options derived from `workflowStatus` values:
`All | New | Assigned | In Progress | Submitted | Closed`

**Ageing Filter** — Age bucket groupings:
`All | 0–5 days | 5–10 days | 10+ days`

**Business Unit Filter** (Admin/Banking only):
Populated from DSL or API business unit list.

All three filters work in combination with the criteria search and global text search.

---

## 11. Transaction Detail View

### 11.1 Overview

`src/components/TransactionDetail.tsx` is a full-screen modal panel that displays all information about a single transaction and provides contextual action buttons based on the user's role and the transaction's current status.

### 11.2 Layout Structure

```
┌────────────────────────────────────────────────────────────────┐
│  [← Prev]  Transaction TXN-0042   [Next →]          [✕ Close] │
├──────────────┬─────────────────────────────────────────────────┤
│              │  [Resolution] [Activity] [Comments] [Attachments]│
│   Left       ├─────────────────────────────────────────────────┤
│   Sidebar    │                                                  │
│   (280px)    │            Tab Content Area                      │
│              │            (scrollable)                          │
│  ▸ Transaction│                                                  │
│  ▸ Assigned  ├─────────────────────────────────────────────────┤
│  ▸ Others    │  [Mark Complete]  [Reopen]  [Assign]             │
└──────────────┴─────────────────────────────────────────────────┘
```

### 11.3 Left Sidebar — Transaction Metadata

The left sidebar displays three collapsible sections of key-value pairs:

| Section | Fields |
|---|---|
| Transaction | Task ID, Type, Currency, Amount, Date, DR/CR |
| Assigned To | Assignee name, Business Unit, Department |
| Others | Narrative, Match ID, Status from system |

**Amount display** — The total amount is shown prominently at the top with:
- Green color for CR (credit) transactions
- Red color for DR (debit) transactions
- Currency code below the amount

**Ageing indicator** — If the transaction is older than 10 days, an orange warning badge is shown.

### 11.4 Tabs

#### Resolution Tab

Two-column layout for allocation and metadata fields:

```
┌───────────────────────────┬───────────────────────────┐
│  Allocation Details        │  Additional Information   │
│  ─────────────────────    │  ─────────────────────    │
│  Allocation Amount         │  Ledger Reference         │
│  Allocated Business Unit   │  Bank Statement Ref       │
│  Payer Name                │  Bank Statement Date      │
│  Return to Source          │  Notes                    │
└───────────────────────────┴───────────────────────────┘
```

Field visibility is determined by transaction type and DSL column permissions.

#### Activity Tab

A chronological timeline of all actions on the transaction:

```
● ALLOCATED    Jun 3, 2025 09:14
  Allocated to John Smith (Business Unit A)

● COMMENT      Jun 3, 2025 11:30
  "Please review the allocation details"

● REASSIGNED   Jun 4, 2025 14:02
  Reassigned from Jane Doe to Mark Johnson
  Reason: Incorrect business unit
```

Each entry includes:
- Action type icon (colored per action category)
- Timestamp
- Actor name and role
- Action-specific detail

#### Comments Tab

A threaded comment interface:
- Displays existing comments with author, timestamp, and message body
- New comment input at the bottom with Post button
- Supports `@username` mentions for tagging

#### Attachments Tab

Placeholder section for document upload/download capability (infrastructure ready for backend integration).

### 11.5 Navigation Between Transactions

The detail view includes Previous / Next navigation buttons to move through the list of transactions without closing the modal. These reference the `selectedIds` index maintained in `TransactionsPage`.

### 11.6 Action Buttons — Role & Status Matrix

Action buttons rendered in the detail footer depend on both the user's role and the transaction's current `workflowStatus`:

| Button | Shown When |
|---|---|
| **Assign** | Banking/Admin + status is New or unassigned |
| **Mark Complete** | Banking/Admin + status is Submitted |
| **Reopen** | Banking/Admin + status is Closed/Submitted |
| **Investigate** | Business + status is Assigned/In Progress |
| **Reassign** | Business + any assigned status |

---

## 12. Banking Operations

All banking operations are implemented as focused modal dialogs. Each modal follows a consistent UX pattern:
- Amount display banner at the top (contextual reference)
- Form fields specific to the operation
- Validation before submission
- Cancel / Confirm button footer

### 12.1 Assign Modal

`src/components/banking/AssignModal.tsx`

Allows banking users to assign a transaction to a banking or business user.

**Fields:**
- Business group dropdown
- Primary preparer search (live search against user directory)
- Current vs. new preparer comparison display

**Flow:**
1. Select business group (filters user list)
2. Search for target user by name or email
3. View current → new preparer arrow display
4. Confirm assignment

---

### 12.2 Allocation Modal

`src/components/banking/AllocationModal.tsx`

Allows banking users to allocate a transaction to a specific business user.

**Fields:**
- User search with 250ms debounce
- Notes (optional)

**API call**: `PATCH /api/transactions/{id}/allocate`

---

### 12.3 Split Modal

`src/components/banking/SplitModal.tsx`

The most complex banking operation — allows splitting a single transaction amount across multiple business users or accounts.

**Split Row Model:**
```typescript
interface SplitRow {
  id: string;
  amount: number | '';
  assignedUserId: string;
  assignedUserName: string;
  notes: string;
}
```

**Balance Tracking:**

```
Total Amount: $10,000.00
─────────────────────────────────────────────────────────────
Split 1:  $4,000.00    [User: Alice Chen]    [Notes: Q2 inv]
Split 2:  $3,500.00    [User: Bob Kumar]     [Notes: ─]
Split 3:  $2,500.00    [User: ─ Unassigned]  [Notes: ─]
─────────────────────────────────────────────────────────────
Allocated: $10,000.00  ██████████████████████  Balanced ✓
```

Visual states of the progress bar:
- **Green** — Exactly balanced (total allocated = transaction amount)
- **Orange** — Remaining amount still to allocate
- **Red** — Over-allocated (exceeds transaction amount)

**"Use Remaining"** button fills the current split's amount with the unallocated remainder automatically.

**Validation**: All splits must total exactly to the original transaction amount before the form can be submitted.

---

### 12.4 Mark Complete Modal

`src/components/banking/MarkCompleteModal.tsx`

Marks a submitted transaction as fully resolved.

**Required field:** Reason for completion (radio button selection):
- Journal creation
- Receipt creation
- Manual match

**API call**: `PATCH /api/transactions/{id}/complete`

---

### 12.5 Reopen Modal

`src/components/banking/ReopenModal.tsx`

Reopens a completed or submitted transaction.

- Confirmation dialog with explanation text
- Informs user that reopening will return the transaction to assigned status

**API call**: `PATCH /api/transactions/{id}/reopen`

---

## 13. Business User Operations

### 13.1 Investigation Modal

`src/components/business/InvestigationModal.tsx`

The primary workflow action for business users — allows them to submit investigation details for a transaction assigned to them.

**Type-Specific Field Rendering:**

The form adapts dynamically based on the transaction's `type` field:

| Transaction Type | Available Fields |
|---|---|
| Bank / Partial | Allocation amount, Currency, Payer name, Return to source (Y/N), Notes |
| Cashbook / CC-SUP | Ledger reference, Bank statement date, Bank statement ref, Void/Cancel/Reverse toggle with reason, Notes |

**Void/Cancel/Reverse Logic:**
When "Void / Cancel / Reverse" is toggled on for Cashbook/CC-SUP transactions, an additional required reason textarea appears.

**Investigation Start:**
For transactions in `New` or `Assigned` status, the modal first calls `startInvestigation` before the main form submit, transitioning the transaction to `In Progress`.

**API call**: `PATCH /api/transactions/{id}/investigate`

---

### 13.2 Reassign Modal

`src/components/business/ReassignModal.tsx`

Allows business users to reassign a transaction to another business user.

**Fields:**
- User search (live search with 250ms debounce)
- Reason for reassignment (required textarea)

**Constraints:**
- Current user is excluded from the selectable user list
- Reason field must be non-empty

**API call**: `PATCH /api/transactions/{id}/reassign`

---

## 14. Admin Portal Features

### 14.1 User Management

`src/components/admin/UserManagement.tsx`

Full CRUD interface for managing platform user accounts.

**User Fields:**

```typescript
interface UserForm {
  name: string;
  email: string;
  password: string;       // Required on create, hidden on edit
  role: 'admin' | 'banking' | 'business';
  businessUnit: string;
  department: string;
  status: 'active' | 'inactive';
}
```

**Table Columns:**
- Name with avatar initials
- Email address
- Role badge (color-coded per role)
- Business Unit
- Status (Active / Inactive pill)
- Last login timestamp
- Actions (Edit, Delete)

**Filtering:**
- Full-text search by name or email
- Filter by role dropdown

**Delete confirmation:** A dialog box confirms deletion before calling the API, preventing accidental removals.

---

### 14.2 Audit Trail

`src/components/admin/AuditTrail.tsx`

Provides admins with an immutable, comprehensive log of all actions taken on transactions across the platform.

**Supported Action Types:**

| Action | Icon Color | Meaning |
|---|---|---|
| CREATED | Blue | Transaction entered the system |
| ALLOCATED | Purple | Transaction allocated to business unit |
| ASSIGNED | Indigo | Assigned to specific user |
| RESOLVED | Green | Investigation submitted |
| SPLIT | Yellow | Transaction split |
| REASSIGNED | Orange | Peer reassignment |
| COMPLETED | Teal | Marked complete |
| REOPENED | Pink | Reopened for revision |
| COMMENT | Gray | Comment posted |

**Filter Controls:**
- Search by transaction ID or user name
- Filter by action type
- Date range (from / to)

**Table Columns:**
- Timestamp
- Action type (color-coded badge)
- Transaction ID (linked)
- Actor (name + role)
- Description (free-text summary)

**Pagination**: Standard page navigation with page size control.

---

## 15. State Management & Data Flow

### 15.1 Server State — TanStack React Query

All data that originates from the backend is managed through React Query. Key configurations:

| Query | Key Pattern | Stale Time |
|---|---|---|
| Transactions list | `['transactions', type, page, size, filters...]` | 30 seconds |
| Transaction types (tabs) | `['transactionTypes', role]` | Infinity |
| DSL column configs | `['columns', type, role]` | Infinity |
| Users list | `['users', search, role, page]` | 60 seconds |
| Audit entries | `['auditTrail', search, action, dates, page]` | 0 |

**`keepPreviousData`** is enabled on the main transactions query so the previous page's data remains visible while the next page loads, preventing blank flash states.

**Mutations** use `useMutation` with `queryClient.invalidateQueries` on success to automatically refresh affected queries.

### 15.2 Client State — React `useState`

Local UI state (modal open/close, form values, selected rows, pagination) is managed with `useState` co-located in the component that owns it. No global client state store (Redux/Zustand) is used — React Query's server state + component-local state covers all needs.

### 15.3 Context State

Two React contexts are provided at the application root:

| Context | Provides | Used By |
|---|---|---|
| `AuthContext` | `currentUser`, `login`, `logout` | All components needing user identity |
| `DslConfigContext` | `tabs`, `columnConfigs`, `loading` | `TransactionsPage`, `UiTable` |

### 15.4 Data Flow Diagram

```
Backend API / Mock
        │
        ▼
React Query cache (per query key)
        │
        ▼
DslConfigContext ──────────────────┐
        │                          │
        ▼                          ▼
TransactionsPage          Tab list (Sidebar)
  │    │
  │    ├──→ UiTable (columns + data)
  │    │         │
  │    │         └──→ HighradiusTable (render)
  │    │
  │    └──→ CriteriaSearch (filter events)
  │
  └──→ TransactionDetail (selected tx)
            │
            ├──→ AssignModal / SplitModal (banking)
            └──→ InvestigationModal / ReassignModal (business)
```

---

## 16. Routing & Navigation

### 16.1 Route Map

| Path | Component | Roles |
|---|---|---|
| `/login` | `Login` | Public |
| `/` | Role redirect | All authenticated |
| `/admin/transactions` | `TransactionsPage` | admin |
| `/admin/user-management` | `UserManagement` | admin |
| `/admin/audit-trail` | `AuditTrail` | admin |
| `/banking/transactions` | `TransactionsPage` | banking |
| `/business/transactions` | `TransactionsPage` | business |

All authenticated routes are wrapped in `AppLayout` which renders the Sidebar and TopNav.

### 16.2 Sidebar Navigation

`src/components/Sidebar.tsx` renders role-specific navigation items:

**Admin navigation:**
- Dashboard
- All Transactions
- User Management
- Audit Trail

**Banking navigation:**
- Transactions (expandable)
  - Bank
  - Cashbook
  - Partial
  - CC/SUP

**Business navigation:**
- My Transactions

**User chip at the bottom** displays the logged-in user's avatar, name, and role badge. A logout button ends the session.

---

## 17. Type System

The full TypeScript type system is defined in `src/types/index.ts`.

### Core Types

```typescript
type AppRole = 'admin' | 'banking' | 'business' | 'supervisor';

type FieldType =
  | 'task-id' | 'badge-status' | 'badge-type' | 'badge-drcr'
  | 'ageing' | 'text' | 'text-sub' | 'date' | 'mono'
  | 'amount' | 'plain-amount' | 'unallocated' | 'variance'
  | 'alloc-amount' | 'currency-badge' | 'narrative'
  | 'truncated-text' | 'assignee' | 'match-id' | 'default';

type WorkflowStatus =
  | 'New' | 'Assigned' | 'In Progress'
  | 'Submitted' | 'Closed' | 'Reopened';

interface User {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  businessUnit: string | null;
  department: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin: string | null;
  avatar: string;
}

interface Transaction {
  id: string;
  taskId: string;
  type: string;
  workflowStatus: WorkflowStatus;
  statusFromSystem?: string;
  currency: string;
  drCr: 'DR' | 'CR';
  totalAmount?: number;
  amount?: number;
  date?: string;
  assignedToUserId?: string;
  assignedToName?: string;
  narrative?: string;
  description?: string;
  [key: string]: unknown;   // Dynamic fields from DSL
}

interface DslColumn { ... }     // See Section 5.2

interface SavedSearch { ... }   // See Section 10.4

interface FilterCriterion {
  fieldId: string;
  fieldLabel: string;
  operator: string;
  operatorLabel: string;
  value: string | number | (string | number)[];
  displayValue: string;
}

interface Tab {
  id: string;
  label: string;
  type: string;
}

interface AuditEntry {
  id: string;
  transactionId: string;
  action: string;
  actorId: string;
  actorName: string;
  actorRole: AppRole;
  timestamp: string;
  description: string;
  metadata?: Record<string, unknown>;
}
```

---

## 18. Performance & Accessibility

### 18.1 Performance Optimizations

| Technique | Applied In | Benefit |
|---|---|---|
| `keepPreviousData` | Transaction queries | No blank flash on page change |
| `staleTime: 30_000` | Transaction list | Avoids unnecessary refetches on tab focus |
| `staleTime: Infinity` | DSL column configs, tabs | Fetched once per session |
| Debounced search (250ms) | User search in modals | Reduces API calls during typing |
| Debounced global search | TransactionsPage toolbar | Reduces query re-runs |
| Skeleton loading rows | UiTable | Perceived performance improvement |
| Tailwind CSS Vite plugin | Build | Zero-runtime CSS extraction |

### 18.2 Accessibility

| Feature | Implementation |
|---|---|
| Keyboard navigation | Tab through all form inputs; Enter submits forms |
| Escape key | Closes all open modals and dialogs |
| ARIA labels | Buttons with icon-only content carry `aria-label` |
| Semantic HTML | `<table>`, `<thead>`, `<tbody>`, `<th scope>` used in tables |
| Focus management | Modal focus trapped within overlay while open |
| Color + icon | Status indicators use both color and icon (not color alone) |
| Error messages | Inline below fields, not just color-coded |

---

## 19. Build & Development Configuration

### 19.1 Build Tool — Vite

```javascript
// vite.config.js
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  build: {
    target: 'es2020'
  }
});
```

Path alias `@/` maps to `./src/`, allowing clean absolute imports throughout the codebase.

### 19.2 TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "paths": { "@/*": ["./src/*"] },
    "strict": false,
    "jsx": "react-jsx"
  }
}
```

### 19.3 Development Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build (TypeScript check + Vite bundle) |
| `npm run preview` | Serve the production build locally |

### 19.4 Environment & API Configuration

The application is designed to work with or without a backend:
- In development without a backend, all API calls fall back to the mock service layer
- The mock layer returns realistic paginated data with filtering support
- Switching to a live backend requires only updating the base URL in `src/services/api.ts`

---

## Appendix A — Component Responsibility Summary

| Component | Layer | DSL-Driven | Modal | Key Responsibility |
|---|---|---|---|---|
| `TransactionsPage` | Page | Yes | No | Orchestrate transaction list, filters, selection |
| `UiTable` | Feature | Yes | No | DSL-column driven data grid |
| `TransactionDetail` | Feature | No | Yes | Single transaction view with tabs and actions |
| `CriteriaSearch` | Feature | No | Yes | Criteria-based filter builder |
| `Sidebar` | Layout | No | No | Role-aware navigation |
| `Login` | Auth | No | No | Credential form with demo shortcuts |
| `AssignModal` | Banking | No | Yes | Assign transaction to user |
| `SplitModal` | Banking | No | Yes | Split amount across multiple users |
| `AllocationModal` | Banking | No | Yes | Allocate transaction |
| `MarkCompleteModal` | Banking | No | Yes | Complete a transaction |
| `ReopenModal` | Banking | No | Yes | Reopen a closed transaction |
| `InvestigationModal` | Business | No | Yes | Submit investigation details |
| `ReassignModal` | Business | No | Yes | Peer reassignment |
| `AuditTrail` | Admin | No | No | Immutable action log |
| `UserManagement` | Admin | No | No | User CRUD |

---

## Appendix B — Glossary

| Term | Definition |
|---|---|
| DSL | Domain Specific Language — the backend-driven configuration that defines column structure, types, and permissions |
| RBAC | Role-Based Access Control — restricting features and data access based on user role |
| Enrichment | The process of injecting React renderer functions into raw DSL column definitions |
| WorkflowStatus | The current lifecycle state of a transaction (New → Assigned → In Progress → Submitted → Closed) |
| FieldType | A string identifier that maps a DSL column to a specific cell rendering component |
| Mock layer | A client-side data simulation service used when the backend API is unavailable |
| BU | Business Unit — an organizational grouping used for filtering and allocation routing |
| DR/CR | Debit / Credit — the direction of a bank transaction |
| Ageing | The number of days since a transaction was created, used for urgency tracking |
| Saved Search | A named, reusable filter criterion stored in component state |

# Bankflow Central — Design Documentation

> Source of truth for UI design, layouts, component specs, and wrapper strategy.
> All implementation must use UntitledUI components via Highradius wrapper abstractions.

---

## Table of Contents

1. [Application Overview](#1-application-overview)
2. [Global Layout](#2-global-layout)
3. [Color System](#3-color-system)
4. [Typography](#4-typography)
5. [Component Catalog & Wrapper Strategy](#5-component-catalog--wrapper-strategy)
6. [Screen: Transaction List (Table View)](#6-screen-transaction-list-table-view)
7. [Screen: Transaction Detail Panel (Slide-in)](#7-screen-transaction-detail-panel-slide-in)
8. [Modals & Dialogs](#8-modals--dialogs)
9. [User Role Differences](#9-user-role-differences)
10. [Workflow Flows](#10-workflow-flows)

---

## 1. Application Overview

**Product name**: Bankflow Central (Apollo tenant)
**Purpose**: Transaction reconciliation and processing for banking and business analyst users.

### Two User Roles

| Role | View Label | Primary Actions |
|---|---|---|
| Banking User (Manager) | "All Bank Transactions" / "All Cashbook Transactions" / "All CC/SUP Transactions" / "All Partial Matches" | Assign, Mark Complete, Reopen |
| Business User (Analyst) | "Assigned to me" | Submit for review, Reject, Reassign |

---

## 2. Global Layout

### 2.1 Top Header Bar

```
┌─────────────────────────────────────────────────────────────────┐
│  🟧 Record To Report    │     Apollo (italic, teal)    │ 🟠 highradius │
└─────────────────────────────────────────────────────────────────┘
```

| Element | Description |
|---|---|
| Left | Orange squares icon + "Record To Report" text (dark, regular weight) |
| Center | "Apollo" — client/tenant name in **teal/cyan italic** (~24px) |
| Right | HighRadius branding: orange icon + "highradius" text |
| Background | White |
| Border | 1px bottom separator (light gray) |
| Height | ~56px |

### 2.2 Page Header (below top bar)

```
Transactions / Bank                    ← breadcrumb (small, gray)
All Bank Transactions  ▼               ← page title (bold, large) with dropdown chevron
```

| Element | Style |
|---|---|
| Breadcrumb | 12px, gray, "/" separator, clickable links in blue |
| Page Title | 20–22px, bold, dark gray/black, followed by `▼` dropdown to switch view type |
| Page Title Dropdown | Switches between: All Bank Transactions / All Cashbook Transactions / All CC/SUP transactions / All Partial Matches / Assigned to me |

### 2.3 Filter / Toolbar Row

```
[ 🔍 Search... ] [Status ▼] [Ageing ▼] [Business Unit ▼] [+]   |   [↕] [🔄] [⋮]
```

| Element | Component | Notes |
|---|---|---|
| Search | `HighradiusSearchInput` | Full search text input with search icon |
| Status | `HighradiusSelect` | Dropdown filter |
| Ageing | `HighradiusSelect` | Dropdown filter |
| Business Unit | `HighradiusSelect` | Dropdown filter |
| `+` button | `HighradiusButton` variant=ghost | Adds additional filter |
| Sort icon (`↕`) | Icon button | Column sort |
| Refresh icon (`🔄`) | Icon button | Reload data |
| Ellipsis (`⋮`) | Icon button | More options |

### 2.4 Multi-Selection Action Bar

Replaces the filter row when 1+ rows are selected:

```
1 Transaction selected out of 500  |  Select all  |  Clear selection  |  [Assign banking user] [Assign business user] [Mark as complete] [More ▼]
```

| Element | Style |
|---|---|
| Count text | Bold count ("1 Transaction"), regular rest |
| "Select all" | Blue text link |
| "Clear selection" | Blue text link |
| Action buttons | Outlined/secondary buttons |
| "More" | Secondary button with dropdown chevron |

### 2.5 Pagination Footer

```
                         Page size: [ 20 ▼ ]   1 to 8 of 8   [⟨⟨] [⟨] [Page 1 of 1] [⟩] [⟩⟩]
```

| Element | Notes |
|---|---|
| Page size selector | Dropdown (options: 20, 50, 100) |
| Record count | "1 to N of M" |
| Navigation | First, Prev, Page indicator, Next, Last — disabled state when at boundaries |

---

## 3. Color System

### 3.1 Semantic Colors

| Token | Hex (approx) | Usage |
|---|---|---|
| `color-brand-primary` | `#0066FF` / `#1570EF` | Primary buttons, active links, checkboxes, active tab underline |
| `color-brand-teal` | `#00B8C4` | "Apollo" header text |
| `color-orange-brand` | `#F04E23` | HighRadius logo, Record to Report icon |
| `color-text-primary` | `#101828` | Body text, labels, table cell values |
| `color-text-secondary` | `#667085` | Breadcrumb, placeholder text, table header labels |
| `color-text-link` | `#1570EF` | Transaction ID links, clickable Match IDs, @mentions |
| `color-border` | `#E4E7EC` | Table borders, input borders, dividers |
| `color-bg-page` | `#FFFFFF` | Page background |
| `color-bg-table-header` | `#F9FAFB` | Table `<thead>` background |
| `color-bg-row-selected` | `#EFF8FF` | Selected table row highlight (light blue) |
| `color-bg-overlay` | `rgba(0,0,0,0.4)` | Modal/dialog backdrop |

### 3.2 Status Badge Colors

| Status | Badge Background | Badge Text | Notes |
|---|---|---|---|
| New | `#F2F4F7` (light gray) | `#344054` (dark gray) | Neutral |
| Submitted | `#EFF8FF` (light blue) | `#1570EF` (blue) | Informational |
| Closed | `#ECFDF3` (light green) | `#027A48` (green) | Success |
| In Review | `#FFFAEB` (light amber) | `#B54708` (dark amber) | Warning |
| Rejected | `#FEF3F2` (light red) | `#B42318` (dark red) | Danger |
| Processing | `#EFF8FF` (light blue) | `#175CD3` (medium blue) | Active/processing |

### 3.3 Ageing Indicator Colors

| Ageing | Icon | Text color |
|---|---|---|
| Any days overdue | Orange clock `⏰` | `#F79009` (amber/orange) |
| Days text | — | Same amber/orange |

---

## 4. Typography

| Context | Size | Weight | Color |
|---|---|---|---|
| "Apollo" header | 24px | Italic, regular | Teal `#00B8C4` |
| Page title | 20–22px | Bold (700) | `#101828` |
| Breadcrumb | 12px | Regular | `#667085` |
| Table header cell | 12px | Medium (500) | `#667085` |
| Table body cell | 14px | Regular | `#101828` |
| Transaction ID link | 14px | Regular | `#1570EF`, underlined |
| Detail panel — txn ID | 24px | Bold | `#101828` |
| Detail panel — amount | 20px | Semibold | `#101828` |
| Detail panel — section header (e.g. "Transaction") | 14px | Semibold | `#101828` |
| Detail panel — field label | 12px | Regular | `#667085` |
| Detail panel — field value | 14px | Regular | `#101828` |
| Tab label (active) | 14px | Semibold | `#101828` |
| Tab label (inactive) | 14px | Regular | `#667085` |
| Modal title | 16–18px | Semibold | `#101828` |
| Button text | 14px | Medium | White (primary), `#344054` (secondary) |
| Activity feed — username | 14px | Semibold | `#101828` |
| Activity feed — timestamp | 12px | Regular | `#667085` |

---

## 5. Component Catalog & Wrapper Strategy

> **Rule**: Never import UntitledUI components directly. Always use the Highradius wrapper from `src/components/ui/`. Changes to styling/behavior happen in one place.

### 5.1 Already-Created Wrappers

| Wrapper File | Exports | Source UntitledUI Component |
|---|---|---|
| `ui/HighradiusButton.jsx` | `HighradiusButton` | `base/buttons/button` |
| `ui/HighradiusCheckbox.jsx` | `HighradiusCheckbox` | `base/checkbox/checkbox` |
| `ui/HighradiusTable.jsx` | `HighradiusTable`, `HighradiusTableHeader`, `HighradiusTableBody`, `HighradiusTableRow`, `HighradiusTableHead`, `HighradiusTableCell` | `application/table/table` |

### 5.2 Wrappers To Create

| Wrapper File | Exports | Source UntitledUI Component | Usage in App |
|---|---|---|---|
| `ui/HighradiusBadge.jsx` | `HighradiusBadge` | `base/badges/badges` | Status, Ageing, Type indicators |
| `ui/HighradiusInput.jsx` | `HighradiusInput` | `base/input/input` | Resolution form fields |
| `ui/HighradiusSelect.jsx` | `HighradiusSelect` | `base/dropdown/dropdown` | Filter bar dropdowns, Assign modal group picker |
| `ui/HighradiusSearchInput.jsx` | `HighradiusSearchInput` | `base/input/input` (with search icon) | Filter bar search, modal preparer search |
| `ui/HighradiusModal.jsx` | `HighradiusModal` | React Aria Dialog | Centered confirm dialogs (Assign, Mark Complete, Reopen, Reject) |
| `ui/HighradiusTabs.jsx` | `HighradiusTabs`, `HighradiusTab`, `HighradiusTabPanel` | React Aria Tabs | Detail panel tab navigation |
| `ui/HighradiusRadio.jsx` | `HighradiusRadioGroup`, `HighradiusRadio` | `base/radio-buttons/radio-buttons` | Mark Complete reason selection |
| `ui/HighradiusTextarea.jsx` | `HighradiusTextarea` | `base/input/input` (multiline) | Comment input, Reject comment |
| `ui/HighradiusAvatar.jsx` | `HighradiusAvatar` | `base/avatar/avatar` | Activity feed, Comments user icons |

### 5.3 Wrapper Props Contract

Every wrapper must pass through all UntitledUI props plus accept these standardized ones:

#### HighradiusButton
```jsx
// variants: 'primary' | 'secondary' | 'ghost' | 'danger'
// size: 'sm' | 'md' | 'lg'
// leftIcon, rightIcon: ReactNode
// isDisabled: boolean
// isLoading: boolean
<HighradiusButton variant="primary" size="md" leftIcon={<CheckIcon />}>
  Mark completed
</HighradiusButton>
```

#### HighradiusBadge
```jsx
// status: 'new' | 'submitted' | 'closed' | 'in-review' | 'rejected' | 'processing'
// OR custom color/text
// size: 'sm' | 'md'
<HighradiusBadge status="in-review" />
<HighradiusBadge status="new" />
```

#### HighradiusSelect
```jsx
// options: Array<{ label: string, value: string }>
// placeholder: string
// value, onChange
// isSearchable: boolean
<HighradiusSelect
  options={businessGroups}
  placeholder="Search business group"
  isSearchable
/>
```

#### HighradiusModal
```jsx
// isOpen: boolean
// onClose: () => void
// title: string
// size: 'sm' | 'md' | 'lg'
// children: ReactNode (body content)
// footer: ReactNode (action buttons)
<HighradiusModal
  isOpen={isOpen}
  onClose={handleClose}
  title="Assign transaction"
  footer={<> <HighradiusButton variant="secondary">Cancel</HighradiusButton>
              <HighradiusButton variant="primary">Assign</HighradiusButton> </>}
>
  {/* modal body */}
</HighradiusModal>
```

#### HighradiusTabs
```jsx
<HighradiusTabs defaultTab="resolution">
  <HighradiusTab id="resolution">Resolution</HighradiusTab>
  <HighradiusTab id="activity">Activity</HighradiusTab>
  <HighradiusTabPanel id="resolution">...</HighradiusTabPanel>
  <HighradiusTabPanel id="activity">...</HighradiusTabPanel>
</HighradiusTabs>
```

---

## 6. Screen: Transaction List (Table View)

### 6.1 Table Variants by Transaction Type

Each view type uses a different column set:

#### Bank Transactions
| # | Column | Notes |
|---|---|---|
| 1 | Checkbox | `HighradiusCheckbox` — select row |
| 2 | Transaction ID | Blue link, sortable |
| 3 | Ageing | Clock icon + days text (orange), sortable |
| 4 | Status | `HighradiusBadge`, sortable |
| 5 | Business Unit | Text, sortable |
| 6 | Bank account | Long account number text, sortable |
| 7 | Date | MM/DD/YYYY, sortable |
| 8 | Currency | 3-letter code (USD, CAD…), sortable |
| 9 | Amount | Numeric, right-aligned, sortable |
| 10 | Type | "Credit" or "Debit" text, sortable |
| 11 | Assigned to | User icon + email address, sortable |

#### Cashbook Transactions
Same as Bank but **no Type column**. Has Business Unit instead of Source.

#### CC/SUP Transactions
Same as Bank but **Source column replaces Business Unit** (values: Credit card, Bank, Epay).

#### Partial Matches
| # | Column | Notes |
|---|---|---|
| 1 | Checkbox | |
| 2 | Match ID | Blue link (numeric ID like 25894360) |
| 3 | Ageing | Clock + days |
| 4 | Status | Badge |
| 5 | Business Unit | Text |
| 6 | Bank account | Account number |
| 7 | Date | Date |
| 8 | Currency | Currency code |
| 9 | (empty) | Spacer column with sort icon |
| 10 | Variance Amount | Numeric, right-aligned |
| 11 | Assigned to | User icon + email |

#### Analyst "Assigned to me" View
Same as Bank but **no Assigned to column** (they are the assignee).

### 6.2 Column Header Anatomy

```
┌─────────────────────────────────────┐
│ ≡ Transaction ID  ↕                 │
└─────────────────────────────────────┘
```

- `≡` icon: Column filter/options handle
- Column label: gray text
- `↕` arrows: Sort indicator (shows ↑ when ascending, ↓ when descending)
- All columns are sortable

### 6.3 Row Anatomy (Normal State)

```
[ ☐ ] | AC23-9012 | ⏰ 30 days | [New]    | EFFIC-7896-3214 | 7589-2478-9632-1043 | 10/04/2024 | USD | 1,500 | Credit | 👤 palki@apollo.com
```

- Row height: ~48px
- Row border: 1px bottom, `color-border`
- Row hover: subtle background highlight (light gray)
- Selected row: `color-bg-row-selected` (light blue tint), checkbox becomes filled blue

### 6.4 Multi-Select State

When any checkbox is checked:
1. Row background: `color-bg-row-selected`
2. Filter row is replaced by selection action bar
3. Header checkbox becomes filled/indeterminate

Selection action bar:
```
[N] Transaction[s] selected out of [M]  [Select all]  [Clear selection]  |  [Assign banking user]  [Assign business user]  [Mark as complete]  [More ▼]
```

---

## 7. Screen: Transaction Detail Panel (Slide-in)

The detail panel opens as a right-side overlay — the table behind it narrows/dims.

### 7.1 Panel Header

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  4 of 8 Transaction Details    < Previous    Next >          [↗] [✕]         │
├──────────────────────────────────────────────────────────────────────────────┤
│  Transactions / Bank                                                          │
│  All Bank Transactions ▼                                                      │
├──────────────────────────────────────────────────────────────────────────────┤
│  DE12-0123    [In Review]  ⏰ 15 Days overdue      [✓ Mark completed] [Assign] [⋮] │
└──────────────────────────────────────────────────────────────────────────────┘
```

| Element | Detail |
|---|---|
| Navigation | "N of M Transaction Details" + `< Previous` / `Next >` links |
| Expand icon `↗` | Opens transaction in full page |
| Close `✕` | Closes detail panel, returns to table |
| Transaction ID | Bold, large (~24px) |
| Status badge | Inline after transaction ID |
| Ageing badge | Inline — clock icon + "N Days overdue" in orange |
| Primary action | Context-dependent (see section 9) |
| Secondary action | "Assign" button |
| Tertiary | `⋮` ellipsis for more options |

### 7.2 Panel Body Layout (Two-Column Split)

```
┌─────────────────────────────────┬────────────────────────────────────────────┐
│  LEFT PANEL (~35% width)        │  RIGHT PANEL (~65% width)                  │
│  Transaction info + Assignment  │  Tabs: Resolution / Activity / Comments /   │
│                                 │  Attachments (+ Linked Transactions for PM) │
└─────────────────────────────────┴────────────────────────────────────────────┘
```

### 7.3 Left Panel — Transaction Info

```
Transaction Amount
-303301.17 CAD                   ← large, semibold

▼ Transaction                    ← collapsible section header
  ERP Trxn ID       543484
  Business Unit     ACS
  Entity & Nominal  2401004088
  Bank Account      200000 - 83243184
  Transaction date  DE12-0123
  Narrative         00002 1010339

▼ Assigned to                    ← collapsible section header
  Current owner    Syed Afridee S
  Business group   Retail-Large
  Business user    Alden Mane
  Banking group    Banking Group 01
  Banking user     Syed Afridee S

▼ Others                         ← collapsible section header
  (additional fields)
```

| Element | Style |
|---|---|
| Transaction Amount | 20px, semibold, dark |
| Currency code | Same size, follows amount |
| Section chevron `▼/▶` | Toggles collapse |
| Section header text | 14px semibold |
| Field label | 12px, gray, min-width ~120px |
| Field value | 14px, dark |
| Row spacing | ~8px between fields |

### 7.4 Right Panel — Tab Navigation

```
[Resolution] [Activity•] [Comments•] [Attachments]   ← tabs
─────────────                                         ← orange active underline
```

- Active tab: orange/brand-colored bottom border (~2px), semibold text
- Notification dot `•`: Small orange dot on tab when there is unread activity or comments
- Tabs available:
  - **Regular transactions**: Resolution | Activity | Comments | Attachments
  - **Partial Matches**: Resolution | Linked Transactions | Activity | Comments | Attachments

### 7.5 Resolution Tab Layout

Two-column form grid:

```
┌─────────────────────────────────────┬─────────────────────────────────────────┐
│  Allocation                         │  Additional info                        │
│                                     │                                         │
│  Allocation details *               │  Responsible team *                     │
│  [                              ]   │  [                                    ] │
│                                     │                                         │
│  Allocation currency *  Alloc amt * │  Additional info (From bank) *          │
│  [          ]  [                 ]  │  [                                    ] │
│                                     │                                         │
│  System allocation reference        │  Additional info (From other sources) * │
│  [                              ]   │  [                                    ] │
│                                     │                                         │
│  Payer                              │  (Completion reason * — when applicable)│
│  [                              ]   │  [                                    ] │
│                                     │                                         │
│  Return to source                   │                                         │
│  [                              ]   │                                         │
└─────────────────────────────────────┴─────────────────────────────────────────┘
```

- Required fields marked with red asterisk `*`
- Empty state: blank input (white border)
- Filled state: value shown in input (read-only text when submitted/reviewed, editable when processing)
- Disabled/locked state (Rejected): inputs appear muted/grayed out, labels also grayed

Field inventory:
| Field | Column | Required | Notes |
|---|---|---|---|
| Allocation details | Left | Yes | Full-width text input |
| Allocation currency | Left | Yes | Half-width |
| Allocation amount | Left | Yes | Half-width |
| System allocation reference | Left | No | Full-width |
| Payer | Left | No | Full-width |
| Return to source | Left | No | Full-width |
| Responsible team | Right | Yes | Full-width |
| Additional info (From bank) | Right | Yes | Full-width |
| Additional info (From other sources) | Right | Yes | Full-width |
| Completion reason | Right | Yes | Only shown after submission/review |

### 7.6 Linked Transactions Tab (Partial Matches Only)

A nested table showing the sub-transactions linked to this match:

```
Toolbar: [🔄] [↑] [▼]                    1-4 of 4   [<] [>]
─────────────────────────────────────────────────────────────
[ ☐ ]  Transaction ID   Date         (col)   Amount     Source
[ ☐ ]  TX-PART-808-A    04-07-2026           GBP 1,000  Oracle fusion
[ ☐ ]  TX-PART-808-B    04-07-2026           -GBP 990   Oracle fusion
[ ☐ ]  TX-PART-808-C    04-07-2026           GBP 0      Oracle fusion
[ ☐ ]  TX-PART-808-D    04-07-2026           GBP 0      Oracle fusion
```

| Column | Notes |
|---|---|
| Checkbox | For selecting sub-transactions |
| Transaction ID | Text (prefixed with TX-PART-) |
| Date | DD-MM-YYYY |
| (empty status col) | Sort-only column |
| Amount | Right-aligned, negative values for credits |
| Source | Data source system name |

### 7.7 Activity Tab

```
[ All users ▼ ]   [ All activities ▼ ]

● P  Palki Nanda  Just now
     Submitted the transaction for review

● P  Palki Nanda  10:45, 24 Apr 2026
     Updated the transaction details

● N  Nikhil Sahu  16:45, 21 Apr 2026
     Assigned the transaction to Retail-Large business group

● S  System  14:18, 20 Apr 2026
     Transaction was ingested and has been marked as New
```

| Element | Style |
|---|---|
| Filter dropdowns | `HighradiusSelect`, inline, compact |
| User avatar | Colored circle with initial letter, ~32px |
| Username | 14px semibold |
| Timestamp | 12px gray |
| Action text | 14px regular, inline links (group names, statuses) in blue |
| System entry avatar | Gray circle with system icon |

### 7.8 Comments Tab

```
[ All users ▼ ]   [ All activities ▼ ]

● P  Palki Nanda  Just now
     Thanks !

● N  Nikhil Sahu  16:45, 21 Apr 2026
     Looks good to me!

● J  Joaquin Alvarez  15:45, 21 Apr 2026
     Hey I've sent everything off now. All done.

● P  Palki Nanda  10:45, 20 Apr 2026
     We should ask @Joaquin about this
─────────────────────────────────────────────────────
[ Add a comment...                                ↑ ]
```

| Element | Style |
|---|---|
| Comment list | Same as activity feed layout |
| @mentions | Blue linked text |
| Comment input | Full-width `HighradiusTextarea`, bottom of panel |
| Send button | Blue circle with `↑` arrow icon, inside input |

### 7.9 Attachments Tab

```
[🔴 PDF]  File name  1.6MB        Palki Nanda · 30 Apr 2026  [⋮]
[🔴 PDF]  File name  1.6MB        Palki Nanda · 30 Apr 2026  [⋮]
[🔴 PDF]  File name  1.6MB        Palki Nanda · 30 Apr 2026  [⋮]
[🔴 PDF]  File name  1.6MB        Palki Nanda · 30 Apr 2026  [⋮]

┌────────────────────────────────────────────────────┐
│   Drag and drop files here or Browse your files    │
└────────────────────────────────────────────────────┘
```

| Element | Style |
|---|---|
| File icon | Red PDF icon (32px) |
| File name | 14px semibold |
| File size | 14px gray |
| Uploader + date | 12px gray, "Name · Date" format |
| `⋮` menu | Ellipsis icon for delete/download |
| Drop zone | Dashed border, centered text, "Browse" is blue link |

---

## 8. Modals & Dialogs

All modals are centered overlays with backdrop. Use `HighradiusModal`.

### 8.1 Assign Transaction Modal

**Trigger**: "Assign" button in detail panel header, or "Assign business user" in bulk action bar.

```
┌────────────────────────────────────────────────┐
│  Assign transaction                        [✕] │
├────────────────────────────────────────────────┤
│  Select business group                         │
│  [ Search business group...              ▼ ]   │
│    (dropdown list when open:)                  │
│    Retail-Largepha                             │
│    Business Group Beta                         │
│    Banking Group Zulu                          │
│    Banking Group Kilo                          │
│                                                │
│  [ 🔍 Search primary preparer              ]   │
│                                                │
│  Current Preparer          New Preparer        │
│  👤  -                  →  👤  palki@apollo.com │
│                                                │
│            [Cancel]           [Assign]         │
└────────────────────────────────────────────────┘
```

| State | "Assign" button |
|---|---|
| No group selected | Disabled (grayed) |
| Group selected, no preparer yet | Shows first preparer from group; Assign becomes enabled |
| Group + preparer confirmed | Assign button active/blue |

**Fields**:
- `Select business group` — `HighradiusSelect` with search, shows list on open
- `Search primary preparer` — `HighradiusSearchInput`, filters preparers in group
- Current Preparer / New Preparer — display only, shows user icon + name/email with `→` arrow between

### 8.2 Mark Transaction as Complete Modal

**Trigger**: "Mark completed" button in detail panel header.

```
┌────────────────────────────────────────────────┐
│  Mark transaction as complete?             [✕] │
├────────────────────────────────────────────────┤
│  Select a reason for closing this transaction *│
│                                                │
│  ○ Journal creation                            │
│  ○ Receipt creation                            │
│  ○ Manual match                                │
│                                                │
│            [Cancel]      [Mark completed]      │
└────────────────────────────────────────────────┘
```

| State | "Mark completed" button |
|---|---|
| No option selected | Disabled |
| Option selected | Active blue, selected row gets blue border/highlight |

**Fields**:
- `HighradiusRadioGroup` with three `HighradiusRadio` options
- Selected radio: blue filled circle, row gets blue border highlight

### 8.3 Reopen Transaction Modal

**Trigger**: "Reopen" button (visible when transaction is in Submitted state for Banking Manager).

```
┌────────────────────────────────────────────────┐
│  Reopen transaction?                       [✕] │
├────────────────────────────────────────────────┤
│  Restarting the transaction will kick off the  │
│  process again and assign it back to the       │
│  original bank representative. Are you sure    │
│  you want to proceed?                          │
│                                                │
│            [Cancel]           [Reopen]         │
└────────────────────────────────────────────────┘
```

- No form fields — pure confirmation dialog
- "Reopen" button: blue primary, always active

### 8.4 Reject Transaction Modal

**Trigger**: "Reject" button in detail panel header (Business Analyst only).

```
┌────────────────────────────────────────────────┐
│ ⚠️  Reject transaction AC23-9012           [✕] │
├────────────────────────────────────────────────┤
│  This action will send the transaction back    │
│  to the Banking user and the transaction will  │
│  be marked as rejected.                        │
│                                                │
│  Comment (optional)                            │
│  ┌──────────────────────────────────────────┐  │
│  │                                          │  │
│  │                                          │  │
│  └──────────────────────────────────────────┘  │
│                                                │
│            [Cancel]           [Reject]         │
└────────────────────────────────────────────────┘
```

- Warning icon `⚠️` in modal title (amber/orange)
- "Reject" button: blue primary (not red — matches design)
- Comment textarea: `HighradiusTextarea`, optional

---

## 9. User Role Differences

### 9.1 Banking Manager (Manager)

| Aspect | Detail |
|---|---|
| View scope | Sees ALL transactions across all business groups |
| Table title | "All Bank Transactions" / "All Cashbook Transactions" / etc. |
| Primary CTA — New/In Review | **✓ Mark completed** (blue) |
| Primary CTA — Submitted | **↺ Reopen** (blue) |
| Secondary CTA | **Assign** |
| Bulk actions | Assign banking user, Assign business user, Mark as complete, More |
| No "Submit for review" or "Reject" actions |

### 9.2 Business User / Analyst

| Aspect | Detail |
|---|---|
| View scope | Sees only transactions "Assigned to me" |
| Table title | "Assigned to me" with dropdown |
| No "Assigned to" column (they are the assignee) |
| Primary CTA — Processing | **✓ Submit for review** (blue) |
| Secondary CTA 1 | **Reject** |
| Secondary CTA 2 | **Assign** (to reassign to another preparer) |
| Bulk actions | Not shown in analyst view |
| After reject | Status changes to "Rejected", all Resolution fields become read-only/muted |

### 9.3 Context-Dependent CTA Table

| Status | Manager sees | Analyst sees |
|---|---|---|
| New | Mark completed + Assign | Submit for review + Reject + Assign |
| Processing | Mark completed + Assign | Submit for review + Reject + Assign |
| In Review | Mark completed + Assign | (read-only, no primary action) |
| Submitted | Reopen + Assign | (read-only) |
| Closed | (read-only) | (read-only) |
| Rejected | Mark completed + Assign | Submit for review + Reject + Assign |

---

## 10. Workflow Flows

### 10.1 Banking Manager: Navigating to Transactions

1. Land on table view → default shows "All Bank Transactions"
2. Click title dropdown (`▼`) → select view: Bank / Cashbook / CC/SUP / Partial Matches
3. Each view loads with correct column set
4. Use filter bar: Status / Ageing / Business Unit dropdowns to narrow results
5. Use search input for free-text search
6. Click any Transaction ID link → opens detail panel on right

### 10.2 Banking Manager: Assigning a Business User & Preparer

1. Open transaction detail panel (click Transaction ID)
2. In panel header, click **Assign** button
3. "Assign transaction" modal appears
4. Select business group from searchable dropdown
5. Once group selected: preparer search appears, "New Preparer" populates automatically with first match
6. Confirm → click **Assign** (now enabled)
7. Panel "Assigned to" section updates: Business group, Business user, Banking group values filled in

### 10.3 Banking Manager: Reviewing a Transaction

1. Open transaction (status: "In Review")
2. View Resolution tab — fields are pre-filled (read-only or editable)
3. Click **✓ Mark completed** in header
4. "Mark transaction as complete?" modal appears
5. Select radio option (Journal creation / Receipt creation / Manual match)
6. Click **Mark completed** (enabled once option selected)
7. Transaction status updates accordingly

### 10.4 Banking Manager: Reopening a Transaction

1. Open transaction with status "Submitted"
2. Primary CTA shows **↺ Reopen** instead of Mark completed
3. Click **Reopen**
4. Confirmation modal: "Reopen transaction?" with warning text
5. Click **Reopen** in modal → status reverts, transaction assigned back to original bank rep

### 10.5 Banking Manager: Assigning Multiple Transactions

1. Check individual row checkboxes (or "Select all" link)
2. Selection bar replaces filter bar, shows count "N Transaction selected out of 500"
3. Click **Assign business user** in selection bar
4. Same "Assign transaction" modal appears (applies to all selected)
5. Complete assignment → selection cleared, table refreshes

### 10.6 Business Analyst: Filling in Missing Transaction Details

1. Analyst lands on "Assigned to me" view
2. Clicks transaction → opens detail panel
3. Resolution tab shows empty required fields
4. Fills in all required Allocation fields + Additional info fields
5. Clicks **✓ Submit for review**
6. Transaction status changes from "Processing" → "In Review"
7. Detail panel header updates — Analyst no longer has primary action

### 10.7 Business Analyst: Reassigning a Transaction

1. Open transaction from "Assigned to me"
2. Click **Assign** button in panel header
3. "Assign transaction" modal — same flow as Manager
4. Select new business group → new preparer auto-populated
5. Confirm → transaction reassigned to new preparer

### 10.8 Business Analyst: Rejecting a Transaction

1. Open transaction (status: Processing)
2. Click **Reject** button in panel header
3. "Reject transaction AC23-9012" warning modal appears
4. Optionally add a comment
5. Click **Reject** → transaction status changes to "Rejected"
6. All Resolution tab fields become disabled/grayed (read-only)
7. Transaction is sent back to Banking user

### 10.9 Analyst/Manager: Viewing Partial Matches

1. Navigate to "All Partial Matches" (Manager) — or partial match assigned to analyst
2. Table shows Match ID (numeric, not alphanumeric) instead of Transaction ID
3. Includes "Variance Amount" column instead of Type
4. Click Match ID → detail panel opens
5. Resolution tab + **Linked Transactions** tab (extra tab only in partial matches)
6. Linked Transactions tab shows sub-transaction table (TX-PART-XXX-A/B/C/D)
7. Activity and Comments tabs also available with notification dots when active

---

## Appendix A: Spacing & Sizing

| Token | Value | Usage |
|---|---|---|
| `spacing-xs` | 4px | Icon gaps, tight padding |
| `spacing-sm` | 8px | Between field label and input |
| `spacing-md` | 12px | Between form rows |
| `spacing-lg` | 16px | Between form sections, table cell padding |
| `spacing-xl` | 24px | Section margins |
| `spacing-2xl` | 32px | Panel content padding |
| `border-radius-sm` | 4px | Badge corners |
| `border-radius-md` | 6px | Buttons, inputs |
| `border-radius-lg` | 8px | Modals, panels |
| `border-radius-full` | 9999px | Avatars |

## Appendix B: Icon Usage

All icons from `@untitledui/icons`:

| Icon | Where Used |
|---|---|
| `Eye` | Row hover action (view detail) |
| `FilterLines` | Filter button |
| `UserPlus01` | Assign button |
| `CheckCircle` | Mark completed button |
| `RefreshCw01` | Reopen button, refresh icon |
| `ArrowUp / ArrowDown` | Sort direction indicators |
| `ChevronDown` | Dropdown chevron |
| `X` / `XClose` | Modal close, clear selection |
| `AlertTriangle` | Reject modal warning icon |
| `ArrowRight` | Current → New preparer arrow in Assign modal |
| `User01` | Assigned to column, preparer icons |
| `UploadCloud01` | Linked transactions toolbar |
| `Link01` | Linked transactions |
| `Send01` | Comment submit button |

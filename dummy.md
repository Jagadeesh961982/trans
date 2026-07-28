# BankTransactions Component - Technical Documentation

## Executive Summary

The **BankTransactions** component is a comprehensive transaction management module built for the Aviva Banking UI. It provides a complete suite of features for handling banking transaction workflows, including viewing, editing, allocation, collaboration, and status tracking within a React + Redux + Redux-Saga architecture.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Key Features](#key-features)
3. [Component Structure](#component-structure)
4. [State Management](#state-management)
5. [API Integration](#api-integration)
6. [Redux-Saga Workflow](#redux-saga-workflow)
7. [UI Components](#ui-components)
8. [Type System](#type-system)
9. [Utilities & Helpers](#utilities--helpers)
10. [Technologies Stack](#technologies-stack)

---

## Architecture Overview

The BankTransactions component follows a modular, feature-based architecture with clear separation of concerns:

```text
BankTransactions/
├── BankingTransactionDetailPanel.tsx    (Main Container Component)
├── BankTransactionsApi.ts               (API Layer)
├── transactionSagas.ts                  (Side Effects & Async Logic)
├── actions/
│   └── transactionActions.ts            (Redux Actions)
├── reducers/
│   └── transactionReducer.ts            (State Reducer)
├── types/                               (TypeScript Interfaces)
├── components/                          (UI Sub-components)
├── modals/                              (Dialog Components)
├── tabs/                                (Feature Tabs)
├── constants/                           (Configuration)
├── utils/                               (Helper Functions)
└── style/                               (Styling)
```

### Design Pattern: Redux + Redux-Saga

- **Redux**: Centralized state management
- **Redux-Saga**: Handles all side effects and async operations
- **Action Creators**: Dispatch actions to trigger operations
- **Reducers**: Pure functions that update state
- **Selectors**: Retrieve specific state slices

---

## Key Features

### 1. Transaction Detail View

**Primary Component**: `BankingTransactionDetailPanel.tsx`

**Capabilities**:
- Dynamic form rendering based on server-provided layout configuration
- Real-time field value binding and updates
- Navigation between transactions (Previous/Next buttons)
- Open transaction in new window functionality
- Comprehensive loading and error state handling
- Field-level validation and user feedback

**Data Flow**:
```text
Load Layout Config → Render Dynamic Form → Bind Transaction Data → Enable Field Editing
```

---

### 2. Workflow State Management

**Available Workflow Actions**:
- **Mark Complete**: Final approval and completion
- **Reopen**: Undo completion for further editing
- **Submit for Review**: Route transaction for approval
- **Reject**: Send back with rejection reason
- **Reassign**: Transfer to another user or group

**Implementation**:
- Modal-based workflows for each action
- Redux actions: `WORKFLOW_ACTION_REQUEST`, `WORKFLOW_ACTION_SUCCESS`, `WORKFLOW_ACTION_FAILURE`
- Debounced submissions to prevent duplicate requests
- Success/error feedback to users

**Modals**:
- `MarkCompleteModal.tsx` - Completion workflow
- `ReopenModal.tsx` - Reopen workflow
- `SubmitForReviewModal.tsx` - Review submission
- `RejectModal.tsx` - Rejection with comments
- `AssignModal.tsx` - User/group reassignment
- `AssignBankingUserModal.tsx` - Banking manager assignment

---

### 3. Transaction Assignment

**Features**:
- Assign transactions to individual users or business groups
- IAM (Identity & Access Management) integration
- Role-based user filtering
- Real-time assignment confirmation

**API Endpoints**:
- `fetchIamGroups()` - Retrieve available organizational groups
- `fetchGroupUsers(groupId)` - Get users within a group
- `searchAllUsers()` - Search across organization

**Redux Flow**:
```text
User Clicks Assign → Show Modal → Select User/Group → ASSIGN_TRANSACTION_REQUEST 
→ API Call → ASSIGN_TRANSACTION_SUCCESS → Update Transaction Owner
```

---

### 4. Collaboration Features

#### **4.1 Comments Tab** (`CommentsTab.tsx`)

**Features**:
- Add and view transaction comments
- Delete own comments
- User mention support with search
- Comment attribution with user names and timestamps
- Real-time comment synchronization

**Redux Actions**:
- `FETCH_COMMENTS_REQUEST` - Load existing comments
- `ADD_COMMENT_REQUEST` - Post new comment
- `DELETE_COMMENT_REQUEST` - Remove comment

**Mention Support**: Integrated with `MentionInput.tsx` component for @ mentions

---

#### **4.2 Attachments Tab** (`AttachmentsTab.tsx`)

**Features**:
- Upload files to transactions
- View attachment list with metadata
- Delete unnecessary attachments
- AWS S3 integration for secure storage
- File type and size validation

**Redux Actions**:
- `FETCH_ATTACHMENTS_REQUEST` - Load attachments list
- `ADD_ATTACHMENT_REQUEST` - Upload new file
- `DELETE_ATTACHMENT_REQUEST` - Remove attachment

**Storage**: AWS S3 with signed URLs for secure access

---

#### **4.3 Activity/Audit Log Tab** (`ActivityTab.tsx`)

**Features**:
- Complete audit trail of transaction modifications
- User action logging with timestamps
- Field-level change tracking
- Status change history
- Assignment history

**Redux Actions**:
- `FETCH_ACTIVITY_REQUEST` - Retrieve audit log

**Use Case**: Compliance and transaction history review

---

#### **4.4 User Mentions** (`MentionInput.tsx`)

**Features**:
- Real-time user search as you type
- Display user name and email
- User avatar with initials
- Mention notification to tagged users

**Integration**: Works seamlessly with Comments Tab

---

### 5. Multiple Allocation Management

**Component**: `MultipleAllocationTab.tsx`

**Purpose**: Handle bulk transaction allocations to multiple GL accounts or cost centers

**Sub-Components**:

**a) AlertsSection**
- Display validation warnings
- Show allocation conflicts or errors
- Alert users to required actions

**b) DropzoneSection**
- Drag-and-drop CSV/Excel file upload
- File format validation
- Upload progress tracking

**c) TableSection**
- Display allocation rows in table format
- Edit individual allocation entries
- Delete specific allocations
- Inline validation feedback

**Features**:
- CSV/Excel bulk upload support
- Download S3 template for proper format
- Row-level editing capabilities
- Duplicate detection
- GL account validation

**Redux Actions**:
- `FETCH_ALLOCATION_ROWS_REQUEST` - Load existing allocations
- `UPLOAD_ALLOCATION_FILE_REQUEST` - Process CSV upload
- `DELETE_ALLOCATION_REQUEST` - Remove allocation row
- `FETCH_S3_TEMPLATE_URL_REQUEST` - Get template download link

---

### 6. Linked Transactions Tab

**Component**: `LinkedTransactionsTab.tsx`

**Features**:
- Display related/linked transactions
- Cross-transaction relationship navigation
- Link management

**Redux Actions**:
- `FETCH_LINKED_TRANSACTIONS_REQUEST` - Retrieve linked transactions

**Use Case**: Transaction reconciliation and relationship mapping

---

### 7. Dynamic Field Management

**Components**:
- `CustomTextField.tsx` - Input fields with validation
- `CustomDropdown.tsx` - Dropdown selects with filtering

**Features**:
- Real-time field validation
- Error message display
- Dropdown filtering and search
- Required field enforcement
- Debounced updates (500ms) to reduce API calls

**Redux Actions**:
- `UPDATE_FIELDS_REQUEST` - Save field changes
- `UPDATE_FIELDS_SUCCESS` - Confirm save
- `UPDATE_FIELDS_FAILURE` - Handle errors

---

## Component Structure

### Main Components

| Component | Purpose |
|-----------|---------|
| `BankingTransactionDetailPanel.tsx` | Main container component orchestrating all sub-components |
| `TopNavBar.tsx` | Header with transaction info and navigation |
| `SummaryLeftPanel.tsx` | Quick view of key transaction details |
| `TabsRightPanel.tsx` | Tab container for comments, attachments, activity, etc. |
| `ActionSubHeader.tsx` | Action buttons for workflow transitions |

### Modal Components

| Modal | Purpose |
|-------|---------|
| `MarkCompleteModal.tsx` | Mark transaction as complete |
| `ReopenModal.tsx` | Reopen completed transaction |
| `SubmitForReviewModal.tsx` | Submit for manager review |
| `RejectModal.tsx` | Reject with reason |
| `AssignModal.tsx` | Reassign to user/group |
| `AssignBankingUserModal.tsx` | Assign banking manager |

### Tab Components

| Tab | Purpose |
|-----|---------|
| `CommentsTab.tsx` | Collaboration via comments |
| `AttachmentsTab.tsx` | File attachments |
| `ActivityTab.tsx` | Audit log |
| `LinkedTransactionsTab.tsx` | Related transactions |
| `MultipleAllocationTab.tsx` | GL allocations |

---

## State Management

### Redux Reducer: `transactionReducer.ts`

**State Shape**:
```typescript
{
  // Configuration
  componentSysName: string                    // Component identifier
  layoutConfig: LayoutConfig | null           // Dynamic form schema
  activeTransaction: BankingTransaction | null // Current transaction data

  // Activity/Audit Log
  activities: Activity[]                      // Transaction history
  isLoadingActivities: boolean
  activitiesError: string | null

  // Comments
  comments: Comment[]                         // Transaction comments
  isLoadingComments: boolean
  isAddingComment: boolean
  commentsError: string | null

  // Attachments
  attachments: Attachment[]                   // Transaction files
  isLoadingAttachments: boolean
  isUploadingAttachment: boolean
  attachmentsError: string | null

  // Workflow Operations
  isSubmitting: boolean                       // Workflow action in progress
  workflowSuccess: boolean                    // Action succeeded
  workflowError: string | null                // Action error message

  // Assignment Operations
  isAssigning: boolean                        // Assignment in progress
  assignSuccess: boolean                      // Assignment succeeded
  assignError: string | null                  // Assignment error

  // Field Updates
  updateSuccess: boolean                      // Field update status
  updateError: string | null

  // Allocations
  allocationRows: AllocationRow[]             // GL allocations
  isUploadingAllocation: boolean
  allocationError: string | null

  // IAM Data
  iamGroups: IAMGroup[]                       // Organization groups
  groupUsers: User[]                          // Users in selected group
  mentionUsers: User[]                        // Searchable users for mentions
  isLoadingBankingUsers: boolean
}
```

### Redux Actions: `transactionActions.ts`

**Action Types Defined** (40+ actions):
- Layout fetching
- Transaction CRUD
- Workflow operations
- Comments management
- Attachments management
- Activity logging
- Assignment operations
- IAM integration
- Allocation management
- Field updates

**Action Naming Convention**: `<FEATURE>_<REQUEST|SUCCESS|FAILURE|RESET>`

---

## API Integration

### API Layer: `BankTransactionsApi.ts`

**Microservices Integrated**:

#### **1. IAM Service** - User & Group Management
```typescript
fetchIamGroups()                    // Get all organizational groups
fetchGroupUsers(groupId)            // Get users in a specific group
```

#### **2. BankFlow Service** - Transaction Operations
```typescript
fetchLayout(componentSysName)       // Get form configuration
fetchTransaction(transactionId)     // Get transaction details
updateTransaction(payload)          // Update transaction fields
executeWorkflow(transactionId, action) // Execute workflow action
```

#### **3. Anomaly Service** - User Search & Analytics
```typescript
searchAllUsers()                    // Search all users for mentions
```

#### **4. S3 Service** - File Management
```typescript
uploadAttachment(file)              // Upload to S3
getS3TemplateUrl()                  // Get allocation template
```

#### **5. PMS Service** - Project Management
```typescript
// (Integrated for workflow management)
```

### HTTP Client

**Configuration**: `networkUtils.ts`
- Custom Axios instance with auth headers
- Base URL configuration from environment
- Request/response interceptors

---

## Redux-Saga Workflow

### Saga Implementation: `transactionSagas.ts`

**Pattern**: `takeLatest` with debouncing for performance

### Main Saga Flows

#### **1. Layout Fetching Flow**
```text
FETCH_LAYOUT_REQUEST 
→ Get componentSysName from URL
→ API: fetchLayout()
→ FETCH_LAYOUT_SUCCESS: Store layout config
→ Trigger transaction fetch
```

#### **2. Transaction Fetching Flow**
```text
FETCH_TRANSACTION_REQUEST
→ API: fetchTransaction(transactionId)
→ FETCH_TRANSACTION_SUCCESS: Store in state
→ Auto-trigger related data (activity, comments, attachments)
```

#### **3. Field Update Flow (Debounced)**
```text
UPDATE_FIELDS_REQUEST
→ Debounce 500ms
→ Validate fields
→ API: updateTransaction()
→ UPDATE_FIELDS_SUCCESS: Update state
→ Refresh activity log
```

#### **4. Workflow Action Flow**
```text
WORKFLOW_ACTION_REQUEST
→ Validate inputs
→ API: executeWorkflow()
→ WORKFLOW_ACTION_SUCCESS: Close modal
→ Refresh transaction data
→ Show confirmation toast
```

#### **5. Comment Management Flow**
```text
ADD_COMMENT_REQUEST
→ API: createComment()
→ ADD_COMMENT_SUCCESS: Add to list
→ Refresh activity log
→ Clear input field

DELETE_COMMENT_REQUEST
→ API: deleteComment()
→ DELETE_COMMENT_SUCCESS: Remove from list
→ Refresh activity log
```

#### **6. Attachment Flow**
```text
ADD_ATTACHMENT_REQUEST
→ Upload to S3 with signed URL
→ API: createAttachment()
→ ADD_ATTACHMENT_SUCCESS: Update list
→ Show success notification

DELETE_ATTACHMENT_REQUEST
→ API: deleteAttachment()
→ DELETE_ATTACHMENT_SUCCESS: Remove from list
```

#### **7. Allocation Upload Flow**
```text
UPLOAD_ALLOCATION_FILE_REQUEST
→ Parse CSV file
→ Validate rows
→ API: bulkCreateAllocations()
→ UPLOAD_ALLOCATION_SUCCESS: Refresh table
→ Show summary (X rows uploaded)
→ Refresh activity log
```

#### **8. IAM Data Fetching**
```text
FETCH_IAM_GROUPS_REQUEST
→ API: fetchIamGroups()
→ Cache in state

FETCH_GROUP_USERS_REQUEST
→ API: fetchGroupUsers(groupId)
→ Store users for assignment modal

FETCH_MENTION_USERS_REQUEST
→ API: searchAllUsers()
→ Used for comment mentions
```

### Saga Utilities

**Helper Functions**:
- `getFieldConfigBySysName()` - Deep search layout for field config
- `findFieldByDisplayName()` - Match display name to system name
- Error handling with try-catch
- Loading state management
- Optimistic updates where applicable

---

## UI Components

### Custom Components

#### **CustomTextField**
- Text input with optional validation
- Error message display
- Placeholder and label support
- Required field indicator
- onChange callback with debouncing

#### **CustomDropdown**
- Dropdown select with search/filter
- Multi-select option support
- Lazy loading for large datasets
- Custom option rendering
- Error state handling

### Styling

**File**: `BankingTransactionDetailsPanel.styles.tsx`

**Technologies**: Styled-components with Material-UI theme integration

**Key Styles**:
- Responsive layout
- Modal animations
- Tab transitions
- Loading spinners
- Error boundaries

---

## Type System

### TypeScript Interfaces

#### **Core Types** (`types/transaction.ts`)
```typescript
interface BankingTransaction {
  id: number
  TASKIDFYLFFD: number
  UNIQUEIDENTE9DWVO: number
  BUSINESSUNIZTYYUH: string
  BANKACCOUNTO38MB8: string
  ACCOUNTCURRUE9IGL: string
  DATE9I9RXF: string
  TOTALTRANSAKJLRNG: number
  DR_CRKKTIHJ: string
  TRANSACTIONQBFEJL: string
  ASSIGNEDTO7SZZMX: string
  STATUS: string
  multipleAllocations?: boolean
}
```

#### **Related Types**
- `Comment` - Comment with user, timestamp, content
- `Attachment` - File metadata with S3 URL
- `Activity` - Audit log entry with action and user
- `LinkedTransaction` - Related transaction reference
- `AllocationRow` - GL account allocation detail
- `Business` - Business entity information
- `User` - User profile with email and name

**Note**: Transaction field names use hashed system names from DSL configuration (e.g., `DATE9I9RXF` = Date field)

---

## Utilities & Helpers

### Formatting Utilities (`utils/formatters.ts`)

**Functions**:
- `formatDateLong()` - Format date to readable string
- `emailToDisplayName()` - Convert email to display format
- `getInputPropsFromLayout()` - Extract field properties from layout config
- `formatCurrency()` - Format amounts with currency symbol

### Status Utilities (`utils/statusUtils.tsx`)

**Functions**:
- `normalizeStatus()` - Convert status to display format
- `getStatusColor()` - Get color for status badge
- `getStatusIcon()` - Get icon for status
- `isWorkflowActionAllowed()` - Check if action valid for current status

**Statuses Supported**:
- Draft
- In Review
- Pending Approval
- Completed
- Rejected
- Reopened

### Validation Utilities (`utils/validation.ts`)

**Validators**:
- Email validation
- Required field check
- Custom regex patterns
- Date range validation
- Amount validation (numeric, > 0)
- File size validation

### Activity Utilities (`utils/activityUtils.ts`)

**Functions**:
- `formatActivityMessage()` - Human-readable activity description
- `getActivityIcon()` - Get icon for activity type
- `groupActivitiesByDate()` - Group activities by date

### Attachment Utilities (`utils/attachmentUtils.ts`)

**Functions**:
- `getFileIcon()` - Get icon for file type
- `formatFileSize()` - Convert bytes to readable format
- `validateFileUpload()` - Check file size and type
- `getDownloadUrl()` - Generate S3 download link

### Comment Utilities (`utils/commentUtils.ts`)

**Functions**:
- `parseMentions()` - Extract @mentions from text
- `formatCommentContent()` - Add links to mentions
- `getCommentTimestamp()` - Format comment time

---

## Configuration Constants

### Status Configuration (`constants/statusConfig.ts`)

**Defines**:
- Valid transaction statuses
- Status labels and descriptions
- Allowed status transitions
- Status-specific UI properties

### Avatar Colors (`constants/avatar_color.ts`)

**Defines**:
- Color palette for user avatars
- Deterministic color assignment based on user ID

---

## Bulk Actions

### TransactionBulkActionDialog

**Features**:
- Select multiple transactions
- Apply action to all selected
- Batch reassignment
- Bulk status updates
- Progress tracking
- Success/failure summary

---

## Technologies Stack

### Frontend Framework
- **React** 18+ with TypeScript
- **Hooks**: useState, useEffect, useMemo, useCallback
- **Context**: Redux context for state

### State Management
- **Redux**: Centralized store
- **Redux-Saga**: Side effects and async operations
- **Redux Injection**: Dynamic reducer/saga injection for code splitting

### UI Components
- **HighRadius Base Components**: Enterprise UI library
- **Material-UI**: Icons and base components
- **Styled-Components**: CSS-in-JS styling

### HTTP Client
- **Axios**: API requests with interceptors
- **Custom Interceptors**: Auth headers, error handling

### File Upload
- **Dropzone**: Drag-and-drop file upload
- **AWS S3**: Cloud file storage with signed URLs

### Development Tools
- **TypeScript**: Type safety
- **ESLint**: Code linting
- **Prettier**: Code formatting

---

## Data Flow Diagram

```text
User Interface
    ↓
React Components (BankingTransactionDetailPanel)
    ↓
Redux Actions (transactionActions.ts)
    ↓
Redux-Saga (transactionSagas.ts)
    ↓
API Layer (BankTransactionsApi.ts)
    ↓
Microservices (IAM, BankFlow, S3, etc.)
    ↓
Redux Store (transactionReducer.ts)
    ↓
React Re-render
```

---

## Performance Optimizations

1. **Debounced Field Updates**: 500ms delay prevents excessive API calls
2. **Redux Selector Memoization**: useMemo for computed state
3. **Component Lazy Loading**: Dynamic saga/reducer injection
4. **Saga Debouncing**: Prevent duplicate rapid requests
5. **Optimistic Updates**: Immediate UI feedback
6. **Large Dataset Pagination**: Allocation table with virtual scrolling

---

## Error Handling

**Strategy**: Try-catch in sagas with user-friendly error messages

**Error States**:
- Network failures → Retry with exponential backoff
- Validation errors → Field-level error display
- Authorization errors → Redirect to login
- Business logic errors → Modal with error message

**User Feedback**:
- Loading spinners during operations
- Toast notifications for success/failure
- Error modals for critical issues
- Field-level validation messages

---

## Security Considerations

1. **Signed S3 URLs**: Secure file access
2. **API Authentication**: Token-based with interceptors
3. **Input Validation**: Client and server-side
4. **User Authorization**: Role-based action restrictions
5. **Audit Trail**: Complete activity logging
6. **CSRF Protection**: Token handling via interceptors

---

## Testing Strategy

**Unit Tests**: Component logic and utilities
**Integration Tests**: Saga workflows with mock API
**E2E Tests**: Full user workflows

**Test Coverage Areas**:
- Redux actions and reducers
- Saga workflows
- API integration
- Component rendering
- Error scenarios
- User interactions

---

## Future Enhancements

1. **Real-time Collaboration**: WebSocket for live updates
2. **Advanced Search**: Full-text search across transactions
3. **Custom Reports**: Export transaction data
4. **Workflow Automation**: Rule-based automatic actions
5. **Mobile Optimization**: Responsive design refinement
6. **Performance Metrics**: Saga execution monitoring

---

## Deployment Considerations

1. **Environment Configuration**: API hosts via .env
2. **Feature Flags**: Enable/disable features per environment
3. **Error Tracking**: Sentry integration for production monitoring
4. **Analytics**: Track user actions and workflow completion
5. **Caching Strategy**: Browser and API response caching

---

## Support & Maintenance

**Code Organization**: Modular structure allows easy feature addition
**Documentation**: Inline comments in complex saga flows
**Type Safety**: TypeScript catches errors at compile time
**Error Logs**: Comprehensive logging for debugging
**Version Control**: Git history tracks all changes

---

## Conclusion

The BankTransactions component represents a production-grade transaction management system with comprehensive features for collaboration, workflow management, and data integrity. The Redux + Redux-Saga architecture provides scalability, maintainability, and clear data flow patterns suitable for enterprise applications.

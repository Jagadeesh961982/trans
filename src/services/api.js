const API_BASE = 'https://kn64c2ks-8081.inc1.devtunnels.ms';

const ROLE_MAP = {
  banking:    'BANKING_USER',
  business:   'BUSINESS_USER',
  admin:      'ADMIN_USER',
  supervisor: 'SUPERVISOR',
};

// fieldId → mock data property (only entries where they differ)
const FIELD_ID_TO_DATA_KEY = {
  uniqueIdentifierErp:            'erpId',
  entityAndNominal:               'entity',
  totalTransactionAmount:         'totalAmount',
  openUnallocatedValue:           'unallocatedValue',
  bankReference:                  'bankRef',
  customerReference:              'customerRef',
  additionalInfoFromBank:         'additionalInfo',
  transactionOriginationCurrency: 'originCurrency',
  additionalInfoFromOtherSources: 'otherInfo',
  allocationCurrencyAmount:       'allocationAmount',
  systemAllocationReference:      'sysAllocRef',
  transactionStatusUserUpdated:   'statusUserUpdated',
  transactionStatusFromSystem:    'statusFromSystem',
};

const FIELD_ID_TO_FIELD_TYPE = {
  taskId:                         'task-id',
  ageingDays:                     'ageing',
  type:                           'badge-type',
  workflowStatus:                 'badge-status',
  transactionStatusFromSystem:    'badge-status',
  drCr:                           'badge-drcr',
  businessUnit:                   'text-sub',
  date:                           'date',
  valueDate:                      'date',
  bankStatementDate:              'date',
  totalTransactionAmount:         'amount',
  amount:                         'amount',
  openUnallocatedValue:           'unallocated',
  varianceAmount:                 'variance',
  accountAmount:                  'plain-amount',
  allocationCurrencyAmount:       'alloc-amount',
  accountCurrency:                'currency-badge',
  allocationCurrency:             'currency-badge',
  transactionOriginationCurrency: 'currency-badge',
  currency:                       'currency-badge',
  narrative:                      'narrative',
  description:                    'narrative',
  additionalInfoFromBank:         'truncated-text',
  additionalInfoFromOtherSources: 'truncated-text',
  allocationDetails:              'truncated-text',
  returnToSource:                 'truncated-text',
  assignedTo:                     'assignee',
  matchIdRef:                     'match-id',
  uniqueIdentifierErp:            'mono',
  bankReference:                  'mono',
  customerReference:              'mono',
  bankCode:                       'mono',
  bankAccount:                    'mono',
  transactionRef:                 'mono',
  ledgerRef:                      'mono',
  bankStatementRef:               'mono',
  systemAllocationReference:      'mono',
  documentNumber:                 'mono',
  entityAndNominal:               'mono',
};

const FIELD_ID_SUB_KEY = { businessUnit: 'entity' };

// Which fieldIds show as visible header columns by default
const DEFAULT_HEADER_FIELDS = {
  Bank:          new Set(['taskId', 'ageingDays', 'transactionStatusFromSystem', 'businessUnit', 'bankAccount', 'date', 'accountCurrency', 'totalTransactionAmount', 'drCr', 'assignedTo']),
  Cashbook:      new Set(['taskId', 'ageingDays', 'transactionStatusFromSystem', 'businessUnit', 'bankCode', 'date', 'amount', 'currency', 'assignedTo']),
  Partial:       new Set(['taskId', 'ageingDays', 'transactionStatusFromSystem', 'businessUnit', 'bankAccount', 'matchIdRef', 'varianceAmount', 'assignedTo']),
  CC_SUP_OTHERS: new Set(['taskId', 'ageingDays', 'transactionStatusFromSystem', 'businessUnit', 'bankAccount', 'date', 'currency', 'amount', 'assignedTo']),
};

function deriveSource(col) {
  if (col.type === 'searchable_dropdown' || col.type === 'dropdown') return 'dropdown';
  if (col.fieldPermission === 'READ_WRITE') return 'manual';
  return 'system';
}

function transformColumns(columns, transactionType) {
  const rightAlign = new Set(['amount', 'unallocated', 'variance', 'plain-amount', 'alloc-amount']);
  const headerSet  = DEFAULT_HEADER_FIELDS[transactionType] ?? new Set();

  return columns
    .filter(col => col.fieldPermission !== 'HIDDEN')
    .map(col => {
      const dataKey   = FIELD_ID_TO_DATA_KEY[col.fieldId] ?? col.fieldId;
      const fieldType = FIELD_ID_TO_FIELD_TYPE[col.fieldId] ?? (col.type === 'number' ? 'plain-amount' : 'text');
      const subKey    = FIELD_ID_SUB_KEY[col.fieldId];
      return {
        fieldId:     col.fieldId,
        key:         col.fieldId,
        dataKey,
        label:       col.label,
        fieldType,
        sortable:    ['string', 'number', 'date', 'enum'].includes(col.type),
        isHeader:    col.showHeader === 'Y' || headerSet.has(col.fieldId),
        permission:  col.fieldPermission,
        writable:    col.fieldPermission === 'READ_WRITE',
        mandatory:   col.mandatoryToUpdate === 'Y',
        description: col.description ?? '',
        source:      deriveSource(col),
        ...(subKey                    ? { subKey }          : {}),
        ...(rightAlign.has(fieldType) ? { align: 'right' } : {}),
      };
    });
}

// Build a flat row object from the backend's positional cell array.
// Each cell at index i corresponds to requestedFieldIds[i]; the value is cell.label.
// Keys are converted from fieldId → dataKey so the rendering pipeline can find them.
function transformRows(rawRows, requestedFieldIds) {
  return rawRows.map(row =>
    Object.fromEntries(
      row.map((cell, i) => {
        const fid     = requestedFieldIds[i] ?? '';
        const dataKey = FIELD_ID_TO_DATA_KEY[fid] ?? fid;
        return [dataKey, cell.label];
      })
    )
  );
}

// POST /api/grid/data
// fieldIds must be the ordered list from the column config (same order as requested).
// Optional filters (search, type, workflowStatus, assignedToUserId) are forwarded to
// the backend; the backend silently ignores any it does not yet support.
export async function getTransactions({
  page = 1, limit = 10, search = '', identifier = '',
  workflowStatus = '', assignedToUserId = '',
  fields = [], appRole, filters = [],
} = {}) {
  const dslRole = ROLE_MAP[appRole] ?? 'BANKING_USER';
  const apiFilters = filters.map(f => ({ fieldId: f.fieldId, operator: f.operator, value: f.value }));
  const body = {
    role: dslRole,
    fieldIds: fields,
    ...(apiFilters.length ? { filters: apiFilters } : {}),
    identifier,
    page,
    size: limit,
    ...(search           ? { search }           : {}),
    ...(identifier             ? { identifier }             : {}),
    ...(workflowStatus   ? { workflowStatus }   : {}),
    ...(assignedToUserId ? { assignedToUserId } : {}),
  };

  const res = await fetch(`${API_BASE}/api/grid/data`, {
    method:      'POST',
    headers:     { 'Content-Type': 'application/json' },
    credentials: 'include',
    body:        JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Data fetch failed: ${res.status}`);
  const json = await res.json();

  return {
    data:       transformRows(json.data ?? [], fields),
    total:      json.totalElements ?? 0,
    page:       json.page          ?? page,
    totalPages: json.totalPages    ?? 1,
  };
}

export async function getTransactionTypes() {
  const res = await fetch(`${API_BASE}/api/transactions`);
  if (!res.ok) throw new Error(`Transaction types fetch failed: ${res.status}`);
  return res.json(); // [{label, identifier}, ...]
}

export async function getColumnConfig(transactionType, appRole) {
  const dslRole = ROLE_MAP[appRole] ?? 'ADMIN_USER';
  const url = `${API_BASE}/api/grid/columns?role=${dslRole}&identifier=${encodeURIComponent(transactionType)}`;
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error(`Column config fetch failed: ${res.status}`);
  const data = await res.json();
  return transformColumns(data.columns ?? [], transactionType);
}

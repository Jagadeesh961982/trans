import { TRANSACTIONS, USERS } from '../data/mockData';

let store = TRANSACTIONS.map(t => ({ ...t, comments: [...t.comments], auditLog: [...t.auditLog], splitChildren: [...t.splitChildren] }));
let usersStore = USERS.map(u => ({ ...u }));

// ─── Role map: app role → DSL permission key ─────────────────────────────────
const ROLE_MAP = {
  banking:    'BANKING_USER',
  business:   'BUSINESS_USER',
  admin:      'ADMIN_USER',
  supervisor: 'SUPERVISOR',
};

// ─── fieldId → mock data property (only entries where they differ) ────────────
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

// ─── fieldId → frontend renderer type ────────────────────────────────────────
const FIELD_ID_TO_FIELD_TYPE = {
  taskId:                         'task-id',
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

// ─── Sub-key map for 'text-sub' renderer (secondary line content) ─────────────
const FIELD_ID_SUB_KEY = { businessUnit: 'entity' };

// ─── Default visible columns per type (showHeader:"N" in all DSL JSONs) ───────
const DEFAULT_HEADER_FIELDS = {
  Bank:     new Set(['taskId', 'workflowStatus', 'dataSource', 'businessUnit', 'bankAccount', 'date', 'totalTransactionAmount', 'drCr', 'narrative', 'assignedTo']),
  Cashbook: new Set(['taskId', 'workflowStatus', 'dataSource', 'businessUnit', 'bankCode', 'date', 'amount', 'currency', 'assignedTo']),
  Partial:  new Set(['taskId', 'workflowStatus', 'businessUnit', 'bankAccount', 'matchIdRef', 'varianceAmount', 'assignedTo']),
  'CC/SUP': new Set(['taskId', 'workflowStatus', 'businessUnit', 'bankAccount', 'date', 'currency', 'amount', 'assignedTo']),
};

// ─── DSL configs per transaction type (mirrors bank_grid_view_flow.json) ──────
const TRANSACTION_DSL = {
  Bank: [
    { label: 'Task Id',                            fieldId: 'taskId',                         type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Type',                               fieldId: 'type',                           type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Unique Identifier (ERP)',            fieldId: 'uniqueIdentifierErp',            type: 'string',   description: 'Mapped from ERP / LiveCube Explorer.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Data Source',                        fieldId: 'dataSource',                     type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Business Unit',                      fieldId: 'businessUnit',                   type: 'string',   description: 'Auto-filled by the tagging engine.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Entity and Nominal',                 fieldId: 'entityAndNominal',               type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Account',                       fieldId: 'bankAccount',                    type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Account Currency',                   fieldId: 'accountCurrency',                type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Code',                          fieldId: 'bankCode',                       type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Date',                               fieldId: 'date',                           type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Total Transaction Amount',           fieldId: 'totalTransactionAmount',         type: 'number',   description: 'Full transaction amount as received from the bank.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Open / Unallocated Value',           fieldId: 'openUnallocatedValue',           type: 'number',   description: 'Remaining unallocated portion.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'DR / CR',                            fieldId: 'drCr',                           type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Reference',                     fieldId: 'bankReference',                  type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Narrative',                          fieldId: 'narrative',                      type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Customer Reference',                 fieldId: 'customerReference',              type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'TRN Type',                           fieldId: 'trnType',                        type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Additional Info from Bank',          fieldId: 'additionalInfoFromBank',         type: 'textarea', description: 'Free-text for Banking Users to capture info from bank.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Origination Currency',   fieldId: 'transactionOriginationCurrency', type: 'string',   description: 'Supervisors can enter manually.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'HIDDEN', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Payer Name',                         fieldId: 'payerName',                      type: 'string',   description: 'Payer name. Manually entered or auto-populated.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Additional Info from Other Sources', fieldId: 'additionalInfoFromOtherSources', type: 'textarea',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Details',                 fieldId: 'allocationDetails',              type: 'textarea', description: 'Core reconciliation details.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Currency',                fieldId: 'allocationCurrency',             type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Currency Amount',         fieldId: 'allocationCurrencyAmount',       type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Responsible Team',                   fieldId: 'responsibleTeam',                type: 'dropdown', description: 'Business team responsible for this transaction.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Assigned To',                        fieldId: 'assignedTo',                     type: 'searchable_dropdown', description: 'Business User assigned to investigate.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'System Allocation Reference',        fieldId: 'systemAllocationReference',      type: 'string',   description: 'Oracle Receipt Number entered by Banking Users.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'HIDDEN', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (User)',           fieldId: 'transactionStatusUserUpdated',   type: 'enum',     description: 'User-editable status label. Does not drive workflow.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (System)',         fieldId: 'transactionStatusFromSystem',    type: 'enum',     description: 'Authoritative status from workflow engine.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Return to Source',                   fieldId: 'returnToSource',                 type: 'textarea', description: 'Reason for returning transaction to source.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Document Number',                    fieldId: 'documentNumber',                 type: 'string',   description: 'Auto-populated after Journal/Receipt creation.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
  ],

  Cashbook: [
    { label: 'Task Id',                     fieldId: 'taskId',                       type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Type',                        fieldId: 'type',                         type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Status',                      fieldId: 'workflowStatus',               type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction ID',              fieldId: 'transactionId',                type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Data Source',                 fieldId: 'dataSource',                   type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Business Unit',               fieldId: 'businessUnit',                 type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Account',                fieldId: 'bankAccount',                  type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Code',                   fieldId: 'bankCode',                     type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Date',            fieldId: 'date',                         type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Ref',             fieldId: 'transactionRef',               type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Description',                fieldId: 'description',                  type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Currency',                    fieldId: 'currency',                     type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Amount',                      fieldId: 'amount',                       type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Account Amount',              fieldId: 'accountAmount',                type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'DR / CR',                    fieldId: 'drCr',                         type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Value Date',                  fieldId: 'valueDate',                    type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Method',          fieldId: 'transactionMethod',            type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Type',            fieldId: 'transactionType',              type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Source',                      fieldId: 'source',                       type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Policy/Claim/Invoice No.',    fieldId: 'ledgerRef',                    type: 'string',  description: 'Policy/Claim/Invoice Number or Ledger Allocation Reference.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Statement Date',         fieldId: 'bankStatementDate',            type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Statement Ref',          fieldId: 'bankStatementRef',             type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Void / Cancel / Reverse',     fieldId: 'voidCancelReverse',            type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Assigned To',                fieldId: 'assignedTo',                   type: 'searchable_dropdown', mandatoryToUpdate: 'Y',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (User)',    fieldId: 'transactionStatusUserUpdated', type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (System)',  fieldId: 'transactionStatusFromSystem',  type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
  ],

  Partial: [
    { label: 'Task Id',                    fieldId: 'taskId',                       type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Type',                       fieldId: 'type',                         type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Status',                     fieldId: 'workflowStatus',               type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Business Unit',              fieldId: 'businessUnit',                 type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Account',               fieldId: 'bankAccount',                  type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Match ID / Ref',             fieldId: 'matchIdRef',                   type: 'string',   description: 'Match ID linking bank and cashbook entries.',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Variance Amount',            fieldId: 'varianceAmount',               type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Date',                       fieldId: 'date',                         type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Total Transaction Amount',   fieldId: 'totalTransactionAmount',       type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Reference',             fieldId: 'bankReference',                type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Narrative',                  fieldId: 'narrative',                    type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Details',         fieldId: 'allocationDetails',            type: 'textarea', description: 'Core reconciliation details.', mandatoryToUpdate: 'Y',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Currency',        fieldId: 'allocationCurrency',           type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Allocation Amount',          fieldId: 'allocationCurrencyAmount',     type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Assigned To',               fieldId: 'assignedTo',                   type: 'searchable_dropdown', mandatoryToUpdate: 'Y',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Return to Source',           fieldId: 'returnToSource',               type: 'textarea',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (System)', fieldId: 'transactionStatusFromSystem',  type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
  ],

  'CC/SUP': [
    { label: 'Task Id',                     fieldId: 'taskId',                       type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Type',                        fieldId: 'type',                         type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Status',                      fieldId: 'workflowStatus',               type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction ID',              fieldId: 'transactionId',                type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Data Source',                 fieldId: 'dataSource',                   type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Business Unit',               fieldId: 'businessUnit',                 type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Account',                fieldId: 'bankAccount',                  type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Date',            fieldId: 'date',                         type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Currency',                    fieldId: 'currency',                     type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Amount',                      fieldId: 'amount',                       type: 'number',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Type',            fieldId: 'transactionType',              type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Method',          fieldId: 'transactionMethod',            type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Policy/Claim/Invoice No.',    fieldId: 'ledgerRef',                    type: 'string',  description: 'Policy/Claim/Invoice Number or Ledger Reference.',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Statement Date',         fieldId: 'bankStatementDate',            type: 'date',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Bank Statement Ref',          fieldId: 'bankStatementRef',             type: 'string',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Assigned To',                fieldId: 'assignedTo',                   type: 'searchable_dropdown', mandatoryToUpdate: 'Y',
      fieldPermissions: { BANKING_USER: 'READ_WRITE', BUSINESS_USER: 'READ_WRITE', SUPERVISOR: 'READ_WRITE', ADMIN_USER: 'READ_ONLY' } },
    { label: 'Transaction Status (System)',  fieldId: 'transactionStatusFromSystem',  type: 'enum',
      fieldPermissions: { BANKING_USER: 'READ_ONLY', BUSINESS_USER: 'READ_ONLY', SUPERVISOR: 'READ_ONLY', ADMIN_USER: 'READ_ONLY' } },
  ],
};

// Fields always returned regardless of the `fields` param — needed for RBAC,
// detail view seeding, rendering helpers, and normalization shims.
// All values here are dataKey names (mock data properties after normalize()).
const ALWAYS_INCLUDE = new Set([
  'id', 'type', 'workflowStatus', 'taskId', 'isSplitParent',
  'currency', 'drCr', 'entity', 'accountCurrency',
  'assignedToUserId', 'assignedToName', 'assignedToBU',
  'narrative', 'description',
  'totalAmount', 'amount',
  'statusFromSystem', 'assignedTo', 'responsibleTeam', 'statusUserUpdated',
  'transactionId', 'matchIdRef', 'varianceAmount',
]);

const delay = (ms = 300) => new Promise(r => setTimeout(r, ms));

const paginate = (arr, page, limit) => {
  const total = arr.length;
  const totalPages = Math.ceil(total / limit) || 1;
  return { data: arr.slice((page - 1) * limit, page * limit), total, page, limit, totalPages };
};

// Normalize new schema → old display field names so existing column defs keep working
const normalize = t => {
  const statusMap = { UNMATCHED: 'Pending', ALLOCATED: 'Processing', IN_PROGRESS: 'Processing', RESOLVED: 'Completed', SPLIT: 'Completed' };
  return {
    ...t,
    // existing column compat
    statusFromSystem: statusMap[t.workflowStatus] || 'Pending',
    assignedTo: t.assignedToName || null,
    responsibleTeam: t.assignedToBU || null,
    statusUserUpdated: (t.updatedAt || t.date || '').slice(0, 10),
    // cashbook / CC-SUP compat
    transactionId: t.transactionId ?? t.erpId,
    transactionRef: t.transactionRef ?? t.bankRef,
    description: t.description ?? t.narrative,
    amount: t.amount ?? t.totalAmount,
    accountAmount: t.accountAmount ?? t.totalAmount,
    valueDate: t.valueDate ?? t.date,
    transactionMethod: t.transactionMethod ?? t.trnType ?? null,
    transactionType: t.transactionType ?? t.trnType ?? null,
    source: t.source ?? t.dataSource,
    additionalInfo: t.additionalInfo ?? null,
    otherInfo: t.otherInfo ?? null,
    originCurrency: t.originCurrency ?? t.transactionOriginationCurrency ?? null,
    sysAllocRef: t.sysAllocRef ?? t.allocationReference ?? null,
    returnToSource: t.returnToSource ?? null,
    documentNumber: t.documentNumber ?? null,
    // partial compat
    matchIdRef: t.matchIdRef ?? t.bankRef,
    varianceAmount: t.varianceAmount ?? t.unallocatedValue,
    cbDataSource: t.cbDataSource ?? t.dataSource,
    transactionDate: t.transactionDate ?? t.date,
    accountCurrency: t.accountCurrency ?? t.currency,
    policyClaimId: t.policyClaimId ?? null,
    additionalRef: t.additionalRef ?? null,
    ledgerRef: t.ledgerRef ?? t.allocationReference ?? null,
    bankStatementDate: t.bankStatementDate ?? null,
    bankStatementRef: t.bankStatementRef ?? t.bankRef ?? null,
    voidCancelReverse: t.voidCancelReverse ?? null,
    reason: t.reason ?? null,
  };
};

const matches = (t, q) => {
  if (!q) return true;
  const s = q.toLowerCase();
  return [t.id, t.taskId, t.narrative, t.payerName, t.bankRef, t.customerRef, t.bankAccount, t.trnType, t.entity, t.type, t.assignedToName, t.erpId, t.businessUnit, t.assignedToBU, t.dataSource, t.currency]
    .some(v => (v || '').toLowerCase().includes(s));
};

const newAudit = (action, userId, userName, details) => ({
  id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  action, userId, userName, details, timestamp: new Date().toISOString(),
});

// ─── DSL API ──────────────────────────────────────────────────────────────────

function deriveSource(f) {
  const { BANKING_USER: b, BUSINESS_USER: bu, SUPERVISOR: s } = f.fieldPermissions;
  if (f.type === 'searchable_dropdown' || f.type === 'dropdown') return 'dropdown';
  if (b === 'READ_WRITE' && bu !== 'READ_WRITE' && s !== 'READ_WRITE') return 'manual-banking';
  if (s === 'READ_WRITE' && b !== 'READ_WRITE') return 'manual-supervisor';
  if (b === 'READ_WRITE' || bu === 'READ_WRITE' || s === 'READ_WRITE') return 'manual';
  return 'system';
}

export async function getColumnConfig(transactionType, appRole) {
  await delay(80);
  const dslKey     = ROLE_MAP[appRole] ?? 'ADMIN_USER';
  const fields     = TRANSACTION_DSL[transactionType];
  if (!fields) return [];
  const headerSet  = DEFAULT_HEADER_FIELDS[transactionType] ?? new Set();
  const rightAlign = new Set(['amount', 'unallocated', 'variance', 'plain-amount', 'alloc-amount']);

  return fields
    .filter(f => (f.fieldPermissions[dslKey] ?? 'READ_ONLY') !== 'HIDDEN')
    .map(f => {
      const permission = f.fieldPermissions[dslKey] ?? 'READ_ONLY';
      const dataKey    = FIELD_ID_TO_DATA_KEY[f.fieldId] ?? f.fieldId;
      const fieldType  = FIELD_ID_TO_FIELD_TYPE[f.fieldId] ?? (f.type === 'number' ? 'plain-amount' : 'text');
      const subKey     = FIELD_ID_SUB_KEY[f.fieldId];
      return {
        fieldId:     f.fieldId,
        key:         f.fieldId,   // UiTable uses col.key for React identity & visibility set
        dataKey,
        label:       f.label,
        fieldType,
        sortable:    ['string', 'number', 'date', 'enum'].includes(f.type),
        isHeader:    headerSet.has(f.fieldId),
        permission,
        writable:    permission === 'READ_WRITE',
        mandatory:   f.mandatoryToUpdate === 'Y',
        description: f.description ?? '',
        source:      deriveSource(f),
        ...(subKey            ? { subKey }          : {}),
        ...(rightAlign.has(fieldType) ? { align: 'right' } : {}),
      };
    });
}

const ROLE_HIERARCHY_DSL = {
  identifier: 'roleHierarchy',
  peerAllocationRule: 'ALLOCATE_TO_PEER_ONLY_IF_COMMENT_PROVIDED',
  roles: {
    admin:        { canAllocateTo: { subordinates: ['bankingUser', 'businessUser'], peers: ['admin'] },       canReceiveFrom: ['admin'] },
    bankingUser:  { canAllocateTo: { subordinates: ['businessUser'],                peers: ['bankingUser'] }, canReceiveFrom: ['admin'] },
    businessUser: { canAllocateTo: { subordinates: [],                              peers: ['businessUser'] },canReceiveFrom: ['admin', 'bankingUser'] },
  },
};

export async function getRoleHierarchy() {
  await delay(50);
  return ROLE_HIERARCHY_DSL;
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function getTransactions({ page = 1, limit = 10, search = '', workflowStatus = '', type = '', assignedToUserId = '', dateFrom = '', dateTo = '', fields } = {}) {
  await delay();
  let filtered = store.filter(t => {
    if (workflowStatus && t.workflowStatus !== workflowStatus) return false;
    if (type && t.type !== type) return false;
    if (assignedToUserId && t.assignedToUserId !== assignedToUserId) return false;
    if (dateFrom && t.date < dateFrom) return false;
    if (dateTo && t.date > dateTo) return false;
    return matches(t, search);
  });
  filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const result = paginate(filtered, page, limit);
  // fields param carries fieldIds; map them to dataKeys for projection against normalized data
  const fieldDataKeys = fields?.length
    ? new Set([...ALWAYS_INCLUDE, ...fields.map(fid => FIELD_ID_TO_DATA_KEY[fid] ?? fid)])
    : null;
  return {
    ...result,
    data: result.data.map(t => {
      const n = normalize(t);
      if (!fieldDataKeys) return n;
      return Object.fromEntries(Object.entries(n).filter(([k]) => fieldDataKeys.has(k)));
    }),
  };
}

export async function getTransactionById(id) {
  await delay(200);
  const t = store.find(t => t.id === id);
  if (!t) throw new Error('Transaction not found');
  return normalize(t);
}

export async function allocateTransaction(id, { assignedToUserId, notes }, currentUser) {
  await delay(400);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  const user = usersStore.find(u => u.id === assignedToUserId);
  if (!user) throw new Error('User not found');
  store[idx] = {
    ...store[idx],
    workflowStatus: 'ALLOCATED',
    assignedToUserId, assignedToName: user.name, assignedToBU: user.businessUnit,
    updatedAt: new Date().toISOString(),
    comments: notes ? [...store[idx].comments, { id: `cmt-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, text: notes, mentions: [], timestamp: new Date().toISOString() }] : store[idx].comments,
    auditLog: [...store[idx].auditLog, newAudit('ALLOCATED', currentUser.id, currentUser.name, `Allocated to ${user.name} (${user.businessUnit})${notes ? ` – ${notes}` : ''}`)],
  };
  return normalize(store[idx]);
}

export async function splitTransaction(id, { splits }, currentUser) {
  await delay(500);
  const pidx = store.findIndex(t => t.id === id);
  if (pidx === -1) throw new Error('Transaction not found');
  const parent = store[pidx];
  const children = splits.map((s, i) => {
    const user = usersStore.find(u => u.id === s.assignedToUserId);
    return {
      ...parent, id: `${parent.id}-S${i + 1}`, taskId: `${parent.taskId}-S${i + 1}`,
      totalAmount: s.amount, unallocatedValue: s.amount, workflowStatus: 'ALLOCATED',
      assignedToUserId: s.assignedToUserId, assignedToName: user?.name || '', assignedToBU: user?.businessUnit || '',
      allocationDetails: null, allocationCurrency: null, allocationAmount: null, allocationReference: null,
      isSplitParent: false, splitChildren: [], splitFromId: parent.id,
      comments: s.notes ? [{ id: `cmt-${Date.now()}-${i}`, userId: currentUser.id, userName: currentUser.name, text: s.notes, mentions: [], timestamp: new Date().toISOString() }] : [],
      auditLog: [newAudit('SPLIT_CREATED', currentUser.id, currentUser.name, `Sub-tx from ${parent.id}. Amount: ${s.amount} ${parent.currency}. Assigned: ${user?.name}`)],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
  });
  store[pidx] = { ...parent, workflowStatus: 'SPLIT', isSplitParent: true, splitChildren: children.map(c => c.id), updatedAt: new Date().toISOString(), auditLog: [...parent.auditLog, newAudit('SPLIT', currentUser.id, currentUser.name, `Split into ${splits.length} sub-transactions`)] };
  store = [...store, ...children];
  return { parent: normalize(store[pidx]), children: children.map(normalize) };
}

export async function startInvestigation(id, currentUser) {
  await delay(300);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  store[idx] = { ...store[idx], workflowStatus: 'IN_PROGRESS', updatedAt: new Date().toISOString(), auditLog: [...store[idx].auditLog, newAudit('IN_PROGRESS', currentUser.id, currentUser.name, 'Investigation started')] };
  return normalize(store[idx]);
}

export async function submitInvestigation(id, fields, currentUser) {
  await delay(400);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  const { notes, allocationAmount, ...rest } = fields;
  const comment = notes ? [{ id: `cmt-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, text: notes, mentions: [], timestamp: new Date().toISOString() }] : [];
  const txType = store[idx].type;
  const auditDetail = (txType === 'Bank' || txType === 'Partial')
    ? `Resolved. Amount: ${allocationAmount} ${rest.allocationCurrency || store[idx].currency}`
    : `Resolved. Ref: ${rest.ledgerRef || '—'}`;
  store[idx] = {
    ...store[idx],
    workflowStatus: 'RESOLVED',
    ...rest,
    ...(allocationAmount !== undefined ? { allocationAmount: parseFloat(allocationAmount) } : {}),
    unallocatedValue: 0,
    updatedAt: new Date().toISOString(),
    comments: [...store[idx].comments, ...comment],
    auditLog: [...store[idx].auditLog, newAudit('RESOLVED', currentUser.id, currentUser.name, auditDetail)],
  };
  return normalize(store[idx]);
}

export async function reassignTransaction(id, { assignedToUserId, reason }, currentUser) {
  await delay(400);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  const user = usersStore.find(u => u.id === assignedToUserId);
  if (!user) throw new Error('User not found');
  const prev = store[idx].assignedToName;
  store[idx] = {
    ...store[idx], workflowStatus: 'ALLOCATED', assignedToUserId, assignedToName: user.name, assignedToBU: user.businessUnit, updatedAt: new Date().toISOString(),
    comments: [...store[idx].comments, { id: `cmt-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, text: `Reassigned to ${user.name}. Reason: ${reason}`, mentions: [assignedToUserId], timestamp: new Date().toISOString() }],
    auditLog: [...store[idx].auditLog, newAudit('REASSIGNED', currentUser.id, currentUser.name, `Reassigned from ${prev} to ${user.name}. Reason: ${reason}`)],
  };
  return normalize(store[idx]);
}

export async function addComment(id, { text, mentions = [] }, currentUser) {
  await delay(200);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  const comment = { id: `cmt-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, text, mentions, timestamp: new Date().toISOString() };
  store[idx] = { ...store[idx], comments: [...store[idx].comments, comment], updatedAt: new Date().toISOString(), auditLog: [...store[idx].auditLog, newAudit('COMMENT', currentUser.id, currentUser.name, 'Comment added')] };
  return comment;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getBusinessUsers({ search = '' } = {}) {
  await delay(200);
  return usersStore
    .filter(u => u.role === 'business' && u.status === 'active')
    .filter(u => !search || [u.name, u.email, u.businessUnit, u.department].some(v => (v || '').toLowerCase().includes(search.toLowerCase())))
    .map(({ password: _, ...u }) => u);
}

export async function getAllUsers({ page = 1, limit = 20, search = '', role = '', status = '' } = {}) {
  await delay(300);
  let list = usersStore.filter(u => {
    if (role && u.role !== role) return false;
    if (status && u.status !== status) return false;
    if (search) { const q = search.toLowerCase(); return [u.name, u.email, u.department].some(v => (v || '').toLowerCase().includes(q)); }
    return true;
  });
  const result = paginate(list, page, limit);
  return { ...result, data: result.data.map(({ password: _, ...u }) => u) };
}

export async function createUser(data) {
  await delay(400);
  if (usersStore.find(u => u.email === data.email)) throw new Error('Email already exists');
  const user = { id: `usr-${Date.now()}`, ...data, createdAt: new Date().toISOString(), lastLogin: null, avatar: (data.name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) };
  usersStore.push(user);
  const { password: _, ...safe } = user;
  return safe;
}

export async function updateUser(id, data) {
  await delay(300);
  const idx = usersStore.findIndex(u => u.id === id);
  if (idx === -1) throw new Error('User not found');
  usersStore[idx] = { ...usersStore[idx], ...data };
  const { password: _, ...safe } = usersStore[idx];
  return safe;
}

export async function deleteUser(id) {
  await delay(300);
  usersStore = usersStore.filter(u => u.id !== id);
  return { success: true };
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export async function getDashboardMetrics() {
  await delay(400);
  const byStatus = ['UNMATCHED', 'ALLOCATED', 'IN_PROGRESS', 'RESOLVED', 'SPLIT'].reduce((acc, s) => { acc[s] = store.filter(t => t.workflowStatus === s).length; return acc; }, {});
  const byType = ['Bank', 'Cashbook', 'Partial', 'CC/SUP'].map(type => ({ type, count: store.filter(t => t.type === type).length }));
  const resolved = store.filter(t => t.workflowStatus === 'RESOLVED');
  const avgDays = resolved.length ? (resolved.reduce((s, t) => s + (new Date(t.updatedAt) - new Date(t.createdAt)) / 86400000, 0) / resolved.length).toFixed(1) : 0;
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date('2026-04-27'); d.setDate(d.getDate() - (6 - i)); const ds = d.toISOString().slice(0, 10); return { date: ds, count: store.filter(t => t.date === ds).length }; });
  return { byStatus, byType, totalTransactions: store.length, totalAmount: store.reduce((s, t) => s + t.totalAmount, 0), avgResolutionDays: avgDays, last7Days: last7 };
}

export async function getAuditTrail({ page = 1, limit = 15, search = '', action = '', dateFrom = '', dateTo = '' } = {}) {
  await delay(300);
  let entries = [];
  store.forEach(txn => txn.auditLog.forEach(e => entries.push({ ...e, transactionId: txn.id, taskId: txn.taskId, transactionType: txn.type, amount: txn.totalAmount, currency: txn.currency })));
  entries = entries.filter(e => {
    if (action && e.action !== action) return false;
    if (dateFrom && e.timestamp < dateFrom) return false;
    if (dateTo && e.timestamp > dateTo + 'T23:59:59Z') return false;
    if (search) { const q = search.toLowerCase(); return [e.transactionId, e.taskId, e.userName, e.details, e.action].some(v => (v || '').toLowerCase().includes(q)); }
    return true;
  });
  entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return paginate(entries, page, limit);
}

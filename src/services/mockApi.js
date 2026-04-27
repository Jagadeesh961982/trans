import { TRANSACTIONS, USERS } from '../data/mockData';

let store = TRANSACTIONS.map(t => ({ ...t, comments: [...t.comments], auditLog: [...t.auditLog], splitChildren: [...t.splitChildren] }));
let usersStore = USERS.map(u => ({ ...u }));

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

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function getTransactions({ page = 1, limit = 10, search = '', workflowStatus = '', type = '', assignedToUserId = '', dateFrom = '', dateTo = '' } = {}) {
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
  return { ...result, data: result.data.map(normalize) };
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

export async function submitInvestigation(id, { allocationDetails, allocationCurrency, allocationAmount, allocationReference, notes }, currentUser) {
  await delay(400);
  const idx = store.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  const comment = notes ? [{ id: `cmt-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, text: notes, mentions: [], timestamp: new Date().toISOString() }] : [];
  store[idx] = {
    ...store[idx], workflowStatus: 'RESOLVED', allocationDetails, allocationCurrency, allocationAmount: parseFloat(allocationAmount), allocationReference, unallocatedValue: 0, updatedAt: new Date().toISOString(),
    comments: [...store[idx].comments, ...comment],
    auditLog: [...store[idx].auditLog, newAudit('RESOLVED', currentUser.id, currentUser.name, `Resolved. Ref: ${allocationReference}. Amount: ${allocationAmount} ${allocationCurrency}`)],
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

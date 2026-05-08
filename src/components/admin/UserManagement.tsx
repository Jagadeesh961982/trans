import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit01, Trash01, SearchLg, XClose, CheckCircle } from '@untitledui/icons';
import Header from '../Header';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';
import { HighradiusSelect } from '../ui/HighradiusSelect';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import { HighradiusTable, HighradiusTableHeader, HighradiusTableBody, HighradiusTableRow, HighradiusTableHead, HighradiusTableCell } from '../ui/HighradiusTable';
import { HighradiusAvatar } from '../ui/HighradiusAvatar';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/mockApi';
import type { User } from '../../types';

const ROLES    = ['admin', 'banking', 'business'] as const;
const BUS      = ['BU-1','BU-2','BU-3','BU-4','BU-5','BU-6','BU-7','BU-8','BU-9','BU-10'];
const ROLE_LABEL: Record<string, string> = { admin: 'Admin', banking: 'Banking', business: 'Business' };
const STATUS_CFG: Record<string, string> = {
  active:   'bg-green-50 text-green-700 ring-green-600/20',
  inactive: 'bg-gray-100 text-gray-500 ring-gray-400/20',
};

interface UserForm {
  name: string;
  email: string;
  password: string;
  role: string;
  businessUnit: string;
  department: string;
  status: string;
}

const EMPTY_FORM: UserForm = {
  name: '', email: '', password: '', role: 'business', businessUnit: 'BU-1', department: '', status: 'active',
};

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
  editUser: User | null;
}

function UserModal({ isOpen, onClose, onSaved, editUser }: UserModalProps) {
  const [form, setForm]     = useState<UserForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  useEffect(() => {
    if (!isOpen) { setForm(EMPTY_FORM); setError(''); return; }
    if (editUser) setForm({
      name: editUser.name, email: editUser.email, password: '',
      role: editUser.role, businessUnit: editUser.businessUnit ?? 'BU-1',
      department: editUser.department ?? '', status: editUser.status,
    });
  }, [isOpen, editUser]);

  const set = (k: keyof UserForm, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return; }
    if (!editUser && !form.password.trim()) { setError('Password is required for new users.'); return; }
    setSaving(true); setError('');
    try {
      if (editUser) await updateUser(editUser.id, form as any);
      else          await createUser(form as any);
      onSaved?.();
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editUser ? 'Edit User' : 'Add User'}</h2>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></HighradiusButton>
        </div>

        <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
          <HighradiusInput label="Full Name *" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('name', e.target.value)} placeholder="Jane Smith" />
          <HighradiusInput label="Email Address *" type="email" value={form.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('email', e.target.value)} placeholder="jane@aviva.com" />
          {!editUser && <HighradiusInput label="Password *" type="password" value={form.password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('password', e.target.value)} placeholder="••••••••" />}
          <HighradiusInput label="Department" value={form.department} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('department', e.target.value)} placeholder="e.g. Finance & Reconciliation" />

          <div className="flex gap-3">
            <HighradiusSelect label="Role" value={form.role} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('role', e.target.value)} className="flex-1">
              {ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </HighradiusSelect>
            <HighradiusSelect label="Business Unit" value={form.businessUnit} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('businessUnit', e.target.value)} className="flex-1">
              <option value="">— None —</option>
              {BUS.map(b => <option key={b}>{b}</option>)}
            </HighradiusSelect>
          </div>

          {editUser && (
            <HighradiusSelect label="Status" value={form.status} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </HighradiusSelect>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleSave} variant="primary" isDisabled={saving} className="flex-1">
            <CheckCircle className="w-4 h-4" />
            {saving ? 'Saving…' : editUser ? 'Save Changes' : 'Create User'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}

export default function UserManagement() {
  const [users, setUsers]           = useState<User[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading]       = useState(false);
  const [showModal, setShowModal]   = useState(false);
  const [editUser, setEditUser]     = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const LIMIT = 10;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers({ page, limit: LIMIT, search, role: roleFilter });
      setUsers(res.data as User[]); setTotal(res.total);
    } finally { setLoading(false); }
  }, [page, search, roleFilter, refreshKey]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, roleFilter]);

  const handleDelete = async (id: string) => {
    await deleteUser(id);
    setDeleteConfirm(null);
    setRefreshKey(k => k + 1);
  };

  const totalPages = Math.ceil(total / LIMIT) || 1;

  return (
    <div className="flex flex-col h-full">
      <Header title="User Management" subtitle="Manage roles, permissions, and user access" />

      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Toolbar */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <SearchLg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <HighradiusInput
                  value={search}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                  placeholder="Search users…"
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <HighradiusSelect
                value={roleFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
              >
                <option value="">All Roles</option>
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </HighradiusSelect>
            </div>
            <HighradiusButton onPress={() => { setEditUser(null); setShowModal(true); }} variant="primary">
              <Plus className="w-4 h-4" /> Add User
            </HighradiusButton>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <HighradiusTable className="w-full text-sm">
              <HighradiusTableHeader>
                <HighradiusTableRow className="border-b border-gray-200 bg-gray-50">
                  {['User', 'Role', 'Business Unit', 'Department', 'Status', 'Last Login', 'Actions'].map(h => (
                    <HighradiusTableHead key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</HighradiusTableHead>
                  ))}
                </HighradiusTableRow>
              </HighradiusTableHeader>
              <HighradiusTableBody className="divide-y divide-gray-100">
                {loading ? (
                  <HighradiusTableRow><HighradiusTableCell colSpan={7} className="px-6 py-12 text-center text-sm text-gray-400">Loading users…</HighradiusTableCell></HighradiusTableRow>
                ) : users.length === 0 ? (
                  <HighradiusTableRow><HighradiusTableCell colSpan={7} className="px-6 py-12 text-center text-sm text-gray-400">No users found</HighradiusTableCell></HighradiusTableRow>
                ) : users.map(u => (
                  <HighradiusTableRow key={u.id} className="hover:bg-gray-50 transition-colors">
                    <HighradiusTableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <HighradiusAvatar name={u.name} />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5"><span className="text-sm text-gray-700 capitalize">{ROLE_LABEL[u.role] ?? u.role}</span></HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5"><span className="font-mono text-xs text-gray-600">{u.businessUnit ?? '—'}</span></HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5"><span className="text-sm text-gray-600">{u.department ?? '—'}</span></HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_CFG[u.status] ?? STATUS_CFG.inactive}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                        {u.status}
                      </span>
                    </HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5">
                      <span className="text-sm text-gray-500">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}</span>
                    </HighradiusTableCell>
                    <HighradiusTableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <HighradiusButton onPress={() => { setEditUser(u); setShowModal(true); }} variant="ghost" className="p-1.5 border-0 text-gray-400 hover:text-gray-600">
                          <Edit01 className="w-4 h-4" />
                        </HighradiusButton>
                        <HighradiusButton onPress={() => setDeleteConfirm(u)} variant="ghost" className="p-1.5 border-0 text-gray-400 hover:text-red-500">
                          <Trash01 className="w-4 h-4" />
                        </HighradiusButton>
                      </div>
                    </HighradiusTableCell>
                  </HighradiusTableRow>
                ))}
              </HighradiusTableBody>
            </HighradiusTable>
          </div>

          {/* Pagination */}
          <div className="px-6 py-3.5 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">{users.length}</span> of <span className="font-medium">{total}</span> users
            </p>
            <div className="flex items-center gap-2">
              <HighradiusButton isDisabled={page === 1} onPress={() => setPage(p => p - 1)} className="px-3.5 py-2 text-sm font-medium text-gray-600 disabled:opacity-40">
                Previous
              </HighradiusButton>
              <span className="text-sm text-gray-600 px-2">Page {page} of {totalPages}</span>
              <HighradiusButton isDisabled={page === totalPages} onPress={() => setPage(p => p + 1)} className="px-3.5 py-2 text-sm font-medium text-gray-600 disabled:opacity-40">
                Next
              </HighradiusButton>
            </div>
          </div>
        </div>
      </div>

      <UserModal isOpen={showModal} onClose={() => setShowModal(false)} editUser={editUser} onSaved={() => setRefreshKey(k => k + 1)} />

      <HighradiusDialog isOpen={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null); }}>
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete User</h2>
          <p className="text-sm text-gray-600 mb-5">
            Are you sure you want to delete <span className="font-semibold">{deleteConfirm?.name}</span>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <HighradiusButton onPress={() => setDeleteConfirm(null)} variant="secondary" className="flex-1">Cancel</HighradiusButton>
            <HighradiusButton onPress={() => deleteConfirm && handleDelete(deleteConfirm.id)} variant="danger" className="flex-1">Delete User</HighradiusButton>
          </div>
        </div>
      </HighradiusDialog>
    </div>
  );
}

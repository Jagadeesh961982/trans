import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit01, Trash01, SearchLg, XClose, CheckCircle } from '@untitledui/icons';
import Header from '../Header';
import { UiButton, UiDialog, UiTextField } from '../ui/controls';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/mockApi';
import { Avatar } from '../UiTable';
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
    <UiDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editUser ? 'Edit User' : 'Add User'}</h2>
          <UiButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></UiButton>
        </div>

        <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
          <UiTextField label="Full Name *" value={form.name} onChange={(v: string) => set('name', v)} placeholder="Jane Smith" />
          <UiTextField label="Email Address *" type="email" value={form.email} onChange={(v: string) => set('email', v)} placeholder="jane@aviva.com" />
          {!editUser && <UiTextField label="Password *" type="password" value={form.password} onChange={(v: string) => set('password', v)} placeholder="••••••••" />}
          <UiTextField label="Department" value={form.department} onChange={(v: string) => set('department', v)} placeholder="e.g. Finance & Reconciliation" />

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
              <select value={form.role} onChange={e => set('role', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Business Unit</label>
              <select value={form.businessUnit} onChange={e => set('businessUnit', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                <option value="">— None —</option>
                {BUS.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {editUser && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <UiButton onPress={onClose} variant="secondary" className="flex-1">Cancel</UiButton>
          <UiButton onPress={handleSave} variant="primary" isDisabled={saving} className="flex-1">
            <CheckCircle className="w-4 h-4" />
            {saving ? 'Saving…' : editUser ? 'Save Changes' : 'Create User'}
          </UiButton>
        </div>
      </div>
    </UiDialog>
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
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…"
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                <option value="">All Roles</option>
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </div>
            <UiButton onPress={() => { setEditUser(null); setShowModal(true); }} variant="primary">
              <Plus className="w-4 h-4" /> Add User
            </UiButton>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  {['User', 'Role', 'Business Unit', 'Department', 'Status', 'Last Login', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-400">Loading users…</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-400">No users found</td></tr>
                ) : users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><span className="text-sm text-gray-700 capitalize">{ROLE_LABEL[u.role] ?? u.role}</span></td>
                    <td className="px-4 py-3.5"><span className="font-mono text-xs text-gray-600">{u.businessUnit ?? '—'}</span></td>
                    <td className="px-4 py-3.5"><span className="text-sm text-gray-600">{u.department ?? '—'}</span></td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_CFG[u.status] ?? STATUS_CFG.inactive}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm text-gray-500">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <UiButton onPress={() => { setEditUser(u); setShowModal(true); }} variant="ghost" className="p-1.5 border-0 text-gray-400 hover:text-gray-600">
                          <Edit01 className="w-4 h-4" />
                        </UiButton>
                        <UiButton onPress={() => setDeleteConfirm(u)} variant="ghost" className="p-1.5 border-0 text-gray-400 hover:text-red-500">
                          <Trash01 className="w-4 h-4" />
                        </UiButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-3.5 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">{users.length}</span> of <span className="font-medium">{total}</span> users
            </p>
            <div className="flex items-center gap-2">
              <UiButton isDisabled={page === 1} onPress={() => setPage(p => p - 1)} className="px-3.5 py-2 text-sm font-medium text-gray-600 disabled:opacity-40">
                Previous
              </UiButton>
              <span className="text-sm text-gray-600 px-2">Page {page} of {totalPages}</span>
              <UiButton isDisabled={page === totalPages} onPress={() => setPage(p => p + 1)} className="px-3.5 py-2 text-sm font-medium text-gray-600 disabled:opacity-40">
                Next
              </UiButton>
            </div>
          </div>
        </div>
      </div>

      <UserModal isOpen={showModal} onClose={() => setShowModal(false)} editUser={editUser} onSaved={() => setRefreshKey(k => k + 1)} />

      <UiDialog isOpen={!!deleteConfirm} onOpenChange={open => { if (!open) setDeleteConfirm(null); }}>
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete User</h2>
          <p className="text-sm text-gray-600 mb-5">
            Are you sure you want to delete <span className="font-semibold">{deleteConfirm?.name}</span>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <UiButton onPress={() => setDeleteConfirm(null)} variant="secondary" className="flex-1">Cancel</UiButton>
            <UiButton onPress={() => deleteConfirm && handleDelete(deleteConfirm.id)} variant="danger" className="flex-1">Delete User</UiButton>
          </div>
        </div>
      </UiDialog>
    </div>
  );
}

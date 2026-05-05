import { useState, useEffect } from 'react';
import { userAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Alert, Modal, ConfirmDialog } from '../components/common';
import { Users, Trash2, Edit2, Shield, User, Plus, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';

// ── Create User Form ──────────────────────────────────────────────
const CreateUserForm = ({ onSubmit, loading }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSubmit(form);
  };

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  return (
    <div className="space-y-4">
      {/* Name */}
      <div>
        <label className="label">Full Name *</label>
        <input className={`input ${errors.name ? 'border-red-400' : ''}`}
          value={form.name} onChange={set('name')} placeholder="Jane Doe" />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="label">Email *</label>
        <input type="email" className={`input ${errors.email ? 'border-red-400' : ''}`}
          value={form.email} onChange={set('email')} placeholder="jane@company.com" />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
      </div>

      {/* Password */}
      <div>
        <label className="label">Temporary Password *</label>
        <div className="relative">
          <input type={showPw ? 'text' : 'password'}
            className={`input pr-10 ${errors.password ? 'border-red-400' : ''}`}
            value={form.password} onChange={set('password')} placeholder="Min. 6 characters" />
          <button type="button" onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink transition-colors">
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
        <p className="mt-1 text-xs text-ink-faint">Share this password with the user so they can log in.</p>
      </div>

      {/* Role */}
      <div>
        <label className="label">Role</label>
        <div className="grid grid-cols-2 gap-3">
          {['member', 'admin'].map((r) => (
            <label key={r} className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border-2 cursor-pointer transition-all
              ${form.role === r ? 'border-brand-500 bg-brand-50' : 'border-surface-3 hover:border-surface-3 hover:bg-surface-1'}`}>
              <input type="radio" name="create-role" value={r} checked={form.role === r}
                onChange={set('role')} className="accent-brand-600" />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-ink capitalize">
                  {r === 'admin' ? <Shield className="w-3.5 h-3.5 text-brand-600" /> : <User className="w-3.5 h-3.5 text-ink-muted" />}
                  {r}
                </div>
                <p className="text-xs text-ink-faint mt-0.5">
                  {r === 'admin' ? 'Full access' : 'Project access only'}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary">
          {loading ? <Spinner size="sm" /> : <><Plus className="w-4 h-4" /> Create User</>}
        </button>
      </div>
    </div>
  );
};

// ── Edit User Form ────────────────────────────────────────────────
const EditUserForm = ({ initial, onSubmit, loading }) => {
  const [form, setForm] = useState({ name: initial.name, email: initial.email, role: initial.role });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Full Name</label>
        <input className="input" value={form.name} onChange={set('name')} />
      </div>
      <div>
        <label className="label">Email</label>
        <input type="email" className="input" value={form.email} onChange={set('email')} />
      </div>
      <div>
        <label className="label">Role</label>
        <div className="grid grid-cols-2 gap-3">
          {['member', 'admin'].map((r) => (
            <label key={r} className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border-2 cursor-pointer transition-all
              ${form.role === r ? 'border-brand-500 bg-brand-50' : 'border-surface-3 hover:bg-surface-1'}`}>
              <input type="radio" name="edit-role" value={r} checked={form.role === r}
                onChange={set('role')} className="accent-brand-600" />
              <div className="flex items-center gap-1.5 text-sm font-medium text-ink capitalize">
                {r === 'admin' ? <Shield className="w-3.5 h-3.5 text-brand-600" /> : <User className="w-3.5 h-3.5 text-ink-muted" />}
                {r}
              </div>
            </label>
          ))}
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={() => onSubmit(form)} disabled={loading} className="btn-primary">
          {loading ? <Spinner size="sm" /> : 'Save changes'}
        </button>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────
export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(null); // 'create' | {edit: user} | {delete: user}
  const [saving, setSaving] = useState(false);
  const { user: me } = useAuth();

  const load = () => {
    setLoading(true);
    userAPI.getAll()
      .then(({ data }) => setUsers(data.users))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await userAPI.create(form);
      setModal(null);
      setSuccess(`User "${form.name}" created successfully.`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to create user.');
    } finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await userAPI.update(modal.edit._id, form);
      setModal(null);
      setSuccess('User updated.');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await userAPI.delete(modal.delete._id);
      setModal(null);
      setSuccess('User deleted.');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to delete.');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center py-32"><Spinner size="lg" /></div>;

  const admins = users.filter((u) => u.role === 'admin');
  const members = users.filter((u) => u.role === 'member');

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">User Management</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {users.length} user{users.length !== 1 ? 's' : ''} · {admins.length} admin{admins.length !== 1 ? 's' : ''}, {members.length} member{members.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {error && <Alert message={error} onDismiss={() => setError('')} />}
      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Users', value: users.length, color: 'text-ink', bg: 'bg-surface-2' },
          { label: 'Admins', value: admins.length, color: 'text-brand-700', bg: 'bg-brand-50' },
          { label: 'Members', value: members.length, color: 'text-green-700', bg: 'bg-green-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`card p-4 text-center ${bg}`}>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-ink-muted mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-2 bg-surface-1">
              {['User', 'Email', 'Role', 'Joined', 'Actions'].map((h) => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-ink-muted uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-2">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-surface-1 transition-colors group">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0
                      ${u.role === 'admin' ? 'bg-brand-600' : 'bg-gray-400'}`}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-ink">{u.name}</p>
                      {u._id === me._id && (
                        <p className="text-xs text-brand-600 font-medium">You</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-ink-muted">{u.email}</td>
                <td className="px-5 py-4">
                  <span className={`badge ${u.role === 'admin' ? 'bg-brand-50 text-brand-700' : 'bg-gray-100 text-gray-600'}`}>
                    {u.role === 'admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-4 text-ink-faint text-xs">
                  {format(new Date(u.createdAt), 'MMM d, yyyy')}
                </td>
                <td className="px-5 py-4">
                  {u._id !== me._id && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setModal({ edit: u })}
                        className="btn-ghost p-1.5 rounded-md" title="Edit user">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setModal({ delete: u })}
                        className="btn-ghost p-1.5 rounded-md hover:text-red-500 hover:bg-red-50" title="Delete user">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="py-16 text-center text-sm text-ink-muted">
            No users yet. Click "Add User" to create the first one.
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal open={modal === 'create'} onClose={() => setModal(null)} title="Create New User" maxWidth="max-w-md">
        <CreateUserForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.edit} onClose={() => setModal(null)} title="Edit User" maxWidth="max-w-md">
        {modal?.edit && <EditUserForm initial={modal.edit} onSubmit={handleEdit} loading={saving} />}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!modal?.delete} onClose={() => setModal(null)} onConfirm={handleDelete} loading={saving}
        title="Delete User"
        message={`Permanently delete "${modal?.delete?.name}"? They will lose all access immediately.`}
      />
    </div>
  );
}

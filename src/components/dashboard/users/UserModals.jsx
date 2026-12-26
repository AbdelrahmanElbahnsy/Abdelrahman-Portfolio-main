import { useState, useEffect, useRef } from 'react';
import { UserPlus, Shield, CheckCircle2, Edit2, ShieldAlert, Key, AlertTriangle, X, Calendar, Clock, Lock, Mail, Trash2, LockOpen, RefreshCw, Globe, Fingerprint } from 'lucide-react';
import toast from 'react-hot-toast';
import { CopyButton, UserAvatar } from './shared';
import { ROLE_LABELS, ROLE_DESCRIPTIONS, ROLE_COLORS, getProviderLabel, fmtDate, fmtDateTime, PERMISSIONS_BY_ROLE } from './constants';

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRM ACTION MODAL (replaces window.confirm)
// ─────────────────────────────────────────────────────────────────────────────

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', isDangerous = false, requireEmail = null, targetEmail = '' }) => {
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef(null);

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setInputVal('');
  }

  useEffect(() => {
    if (isOpen) { setTimeout(() => inputRef.current?.focus(), 100); }
  }, [isOpen]);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const canConfirm = !requireEmail || inputVal.trim() === targetEmail;

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#030814]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[440px] bg-[#0d1321] border border-[#1e293b] rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className={`flex items-center gap-3 p-5 border-b ${isDangerous ? 'border-red-500/20 bg-red-500/5' : 'border-[#1e293b]'}`}>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isDangerous ? 'bg-red-500/10' : 'bg-[#1e293b]'}`}>
            {isDangerous ? <Trash2 className="w-4.5 h-4.5 text-red-400" /> : <AlertTriangle className="w-4.5 h-4.5 text-yellow-400" />}
          </div>
          <h2 className={`text-base font-bold ${isDangerous ? 'text-red-400' : 'text-white'}`}>{title}</h2>
          <button onClick={onClose} aria-label="Close" className="ml-auto p-1.5 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-gray-300 leading-relaxed">{message}</p>
          {requireEmail && (
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-2">
                Type <span className="text-white">{targetEmail}</span> to confirm
              </label>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                className="w-full bg-[#030814] border border-[#1e293b] rounded-lg px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-red-500/50 transition-all"
                placeholder={targetEmail}
              />
            </div>
          )}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
            <button
              onClick={() => { if (canConfirm) { onConfirm(); onClose(); } }}
              disabled={!canConfirm}
              className={`px-5 py-2 text-sm font-bold rounded-lg transition-all disabled:opacity-40 ${
                isDangerous
                  ? 'bg-red-500/90 hover:bg-red-500 text-white'
                  : 'bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c]'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// USER DETAILS MODAL
// ─────────────────────────────────────────────────────────────────────────────

const UserDetailsModal = ({ isOpen, onClose, user, currentUserRole, onEdit, onResetPassword, onToggleDisable, onDelete }) => {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const isOwner = user.role === 'owner';
  const isSelf  = user.isCurrentUser;
  const canEdit    = (currentUserRole === 'owner' || currentUserRole === 'admin');
  
  // Specific permissions per action
  const canDisable = canEdit && !isOwner && !isSelf && (currentUserRole === 'owner' || user.role !== 'admin');
  const canDelete  = canEdit && !isOwner && !isSelf && (currentUserRole === 'owner' || user.role !== 'admin');
  const canReset   = canEdit && (currentUserRole === 'owner' || !isOwner) && !user.disabled;
  const perms = PERMISSIONS_BY_ROLE[user.role] || [];

  return (
    <div role="dialog" aria-modal="true" aria-label={`User details: ${user.displayName || user.email}`} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#030814]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[580px] max-h-[92vh] bg-[#0d1321] border border-[#1e293b] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#0d1321]/80 shrink-0">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195] block mb-0.5">USER PROFILE</span>
            <h2 className="text-lg font-bold text-white tracking-tight">Account Details</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">

          {/* Profile Hero */}
          <div className="px-6 py-5 bg-[#0a0f1c]/60 border-b border-[#1e293b]">
            <div className="flex items-start gap-4">
              <UserAvatar user={user} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-white truncate">{user.displayName || <span className="text-gray-500 italic text-base">Unnamed User</span>}</h3>
                  {isSelf && <span className="px-1.5 py-0.5 bg-[#14f195]/10 text-[#14f195] text-[9px] font-mono font-bold uppercase border border-[#14f195]/20 rounded">You</span>}
                </div>
                <p className="text-sm text-gray-400 font-mono break-all">{user.email}</p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest ${ROLE_COLORS[user.role] || ROLE_COLORS.unassigned}`}>
                    {user.role === 'owner' && <Key className="w-3 h-3" />}
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest ${user.disabled ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-[#14f195]/8 text-[#14f195] border-[#14f195]/20'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${user.disabled ? 'bg-red-400' : 'bg-[#14f195]'}`} />
                    {user.disabled ? 'Disabled' : 'Active'}
                  </span>
                  {user.emailVerified
                    ? <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold bg-[#14f195]/8 text-[#14f195] border-[#14f195]/20"><CheckCircle2 className="w-3 h-3" /> Verified</span>
                    : <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold bg-yellow-500/8 text-yellow-400 border-yellow-500/20"><ShieldAlert className="w-3 h-3" /> Unverified</span>
                  }
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 space-y-5">

            {/* 01 / IDENTITY */}
            <section>
              <p className="text-[10px] font-mono font-bold text-[#14f195] uppercase tracking-widest mb-3 flex items-center gap-2"><span className="text-gray-500">01 /</span> Identity</p>
              <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-xl divide-y divide-[#1e293b]">
                <div className="flex items-start gap-3 p-4">
                  <Mail className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-0.5">Email</p>
                    <p className="text-sm text-white font-mono break-all">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <Fingerprint className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-0.5">Firebase UID</p>
                    <div className="flex items-start gap-2 flex-wrap">
                      <p className="text-sm text-white font-mono break-all flex-1 min-w-0">{user.uid}</p>
                      <CopyButton text={user.uid} label="Copy UID" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 02 / ACCESS */}
            <section>
              <p className="text-[10px] font-mono font-bold text-[#14f195] uppercase tracking-widest mb-3 flex items-center gap-2"><span className="text-gray-500">02 /</span> Access & Role</p>
              <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Role</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase ${ROLE_COLORS[user.role] || ROLE_COLORS.unassigned}`}>
                    {user.role === 'owner' && <Key className="w-3 h-3" />}
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Access Level</span>
                  <span className="text-xs text-gray-300 font-medium">{ROLE_DESCRIPTIONS[user.role] || '—'}</span>
                </div>
                <div className="pt-2 border-t border-[#1e293b]">
                  <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2">Granted Permissions</p>
                  {perms.length > 0
                    ? <ul className="space-y-1">{perms.map(p => (
                        <li key={p} className="flex items-center gap-2 text-xs text-gray-300">
                          <CheckCircle2 className="w-3 h-3 text-[#14f195] shrink-0" />{p}
                        </li>
                      ))}</ul>
                    : <p className="text-xs text-gray-500 italic">No elevated permissions.</p>
                  }
                </div>
              </div>
            </section>

            {/* 03 / AUTHENTICATION */}
            <section>
              <p className="text-[10px] font-mono font-bold text-[#14f195] uppercase tracking-widest mb-3 flex items-center gap-2"><span className="text-gray-500">03 /</span> Authentication</p>
              <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-xl divide-y divide-[#1e293b]">
                {[
                  { icon: Globe,       label: 'Auth Provider',   value: getProviderLabel(user.providerData) },
                  { icon: CheckCircle2,label: 'Email Verified',  value: user.emailVerified ? 'Verified' : 'Not Verified' },
                  { icon: Shield,      label: 'Account Status',  value: user.disabled ? 'Disabled' : 'Active' },
                  { icon: Calendar,    label: 'Account Created', value: fmtDate(user.creationTime) },
                  { icon: Clock,       label: 'Last Sign-In',    value: fmtDateTime(user.lastSignInTime) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 p-3.5">
                    <Icon className="w-4 h-4 text-gray-500 shrink-0" />
                    <span className="text-[11px] font-mono text-gray-500 uppercase tracking-wide flex-1">{label}</span>
                    <span className="text-sm text-white font-medium text-right">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 / ACTIONS */}
            {canEdit && (
              <section className="pb-2">
                <p className="text-[10px] font-mono font-bold text-[#14f195] uppercase tracking-widest mb-3 flex items-center gap-2"><span className="text-gray-500">04 /</span> Actions</p>
                <div className="space-y-2">
                  {/* Primary actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button onClick={() => { onClose(); onEdit(user); }}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1e293b] hover:bg-[#293548] text-white text-sm font-bold rounded-xl border border-[#334155] transition-all">
                      <Edit2 className="w-4 h-4" /> Edit User
                    </button>
                    <div className="relative group">
                      <button onClick={() => { onClose(); onResetPassword(user); }}
                        disabled={!canReset}
                        title={user.disabled ? 'Password reset is unavailable while this account is disabled.' : (!canReset ? 'Admins cannot reset the Owner password.' : '')}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1e293b] hover:bg-[#293548] text-white text-sm font-bold rounded-xl border border-[#334155] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                        <RefreshCw className="w-4 h-4 text-yellow-400" /> Send Password Reset
                      </button>
                    </div>
                  </div>
                  {/* Status toggle */}
                  <div className="relative group">
                    <button onClick={() => { onClose(); onToggleDisable(user); }}
                      disabled={!canDisable}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        user.disabled
                          ? 'bg-[#14f195]/8 hover:bg-[#14f195]/15 text-[#14f195] border-[#14f195]/20'
                          : 'bg-yellow-500/8 hover:bg-yellow-500/15 text-yellow-400 border-yellow-500/20'
                      }`}>
                      {user.disabled ? <LockOpen className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      {user.disabled ? 'Enable Account' : 'Disable Account'}
                    </button>
                    {!canDisable && (
                      <p className="text-[10px] text-gray-500 text-center mt-1 font-mono">
                        {isOwner ? 'Owner accounts are protected from being disabled.' : isSelf ? 'You cannot disable your own account.' : 'You do not have permission to disable this user.'}
                      </p>
                    )}
                  </div>
                  {/* Delete — visually separated */}
                  <div className="pt-2 border-t border-[#1e293b]">
                    <button onClick={() => { onClose(); onDelete(user); }}
                      disabled={!canDelete}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl border bg-red-500/8 hover:bg-red-500/15 text-red-400 border-red-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                      <Trash2 className="w-4 h-4" /> Delete User
                    </button>
                    {!canDelete && (
                      <p className="text-[10px] text-gray-500 text-center mt-1 font-mono">
                        {isOwner ? 'Owner accounts are protected from deletion.' : isSelf ? 'You cannot delete your own account.' : 'You do not have permission to delete this user.'}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// ADD USER MODAL — redesigned
// ─────────────────────────────────────────────────────────────────────────────

const AddUserModal = ({ isOpen, onClose, onAdd, isSaving, currentUserRole }) => {
  const [form, setForm] = useState({ email: '', password: '', displayName: '', role: 'viewer' });

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setForm({ email: '', password: '', displayName: '', role: 'viewer' });
  }
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && isOpen && !isSaving) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const availableRoles = currentUserRole === 'owner'
    ? ['admin', 'editor', 'viewer']
    : ['editor', 'viewer']; // admins cannot create admin/owner

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    onAdd(form);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Add New User" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#030814]/80 backdrop-blur-sm" onClick={() => !isSaving && onClose()} />
      <div className="relative w-full max-w-[500px] max-h-[92vh] bg-[#0d1321] border border-[#1e293b] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between p-6 border-b border-[#1e293b] shrink-0">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195] mb-1 block">USER MANAGEMENT</span>
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><UserPlus className="w-5 h-5 text-[#14f195]" /> Add New User</h2>
            <p className="text-sm text-gray-400 mt-1">Create a new authorized account.</p>
          </div>
          <button onClick={onClose} disabled={isSaving} aria-label="Close" className="p-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <form id="add-user-form" onSubmit={handleSubmit} className="space-y-5">
            {[
              { label: 'DISPLAY NAME (OPTIONAL)', name: 'displayName', type: 'text', placeholder: 'e.g. John Doe' },
              { label: 'EMAIL ADDRESS', name: 'email', type: 'email', placeholder: 'user@example.com', required: true },
              { label: 'TEMPORARY PASSWORD', name: 'password', type: 'password', placeholder: 'Min 6 characters', required: true },
            ].map(({ label, name, type, placeholder, required }) => (
              <div key={name}>
                <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">{label}</label>
                <input type={type} required={required} value={form[name]} placeholder={placeholder}
                  onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
                  className="w-full bg-[#030814]/50 border border-[#1e293b] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#14f195]/50 transition-all font-mono" />
              </div>
            ))}
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">ASSIGN ROLE</label>
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                className="w-full bg-[#030814]/50 border border-[#1e293b] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#14f195]/50 transition-all">
                {availableRoles.map(r => (
                  <option key={r} value={r}>{ROLE_LABELS[r]} — {ROLE_DESCRIPTIONS[r]}</option>
                ))}
              </select>
              <p className="text-[11px] text-gray-500 mt-2 font-mono">New users are assigned viewer access by default for safety.</p>
            </div>
          </form>
        </div>
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#1e293b] shrink-0">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold text-gray-400 hover:text-white transition-colors disabled:opacity-50">Cancel</button>
          <button type="submit" form="add-user-form" disabled={isSaving}
            className="px-6 py-2.5 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] text-sm font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-[0_0_15px_rgba(20,241,149,0.2)]">
            {isSaving ? <><div className="w-4 h-4 border-2 border-[#0a0f1c]/30 border-t-[#0a0f1c] rounded-full animate-spin" />Creating...</> : 'Create User'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// EDIT USER MODAL — redesigned
// ─────────────────────────────────────────────────────────────────────────────

const EditUserModal = ({ isOpen, onClose, user, currentUserRole, onSave, isSaving }) => {
  const [form, setForm] = useState({ displayName: '', role: 'viewer', disabled: false });

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen && user) setForm({ displayName: user.displayName || '', role: user.role || 'viewer', disabled: user.disabled || false });
  }

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && isOpen && !isSaving) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !user) return null;

  const isTargetOwner = user.role === 'owner';
  const isSelf = user.isCurrentUser;
  const canEditName = currentUserRole === 'owner' || currentUserRole === 'admin';
  const canEditRole = (currentUserRole === 'owner' && !isTargetOwner) || (currentUserRole === 'admin' && !isTargetOwner && !isSelf && user.role !== 'admin');
  const canDisable  = (currentUserRole === 'owner' && !isTargetOwner && !isSelf) || (currentUserRole === 'admin' && !isTargetOwner && !isSelf && user.role !== 'admin');

  // Available roles for the dropdown depending on the authenticated user's role
  const availableRoles = currentUserRole === 'owner' ? ['admin', 'editor', 'viewer'] : ['editor', 'viewer'];

  return (
    <div role="dialog" aria-modal="true" aria-label={`Edit user: ${user.displayName || user.email}`} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#030814]/80 backdrop-blur-sm" onClick={() => !isSaving && onClose()} />
      <div className="relative w-full max-w-[500px] max-h-[92vh] bg-[#0d1321] border border-[#1e293b] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between p-6 border-b border-[#1e293b] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar user={user} size="sm" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195] block mb-0.5">EDITING USER</span>
              <h2 className="text-lg font-bold text-white truncate">{user.displayName || user.email}</h2>
              <p className="text-xs text-gray-400 font-mono truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} disabled={isSaving} aria-label="Close" className="p-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors shrink-0 disabled:opacity-50 ml-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Warnings */}
          {isTargetOwner && !isSelf && (
            <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <ShieldAlert className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-400">Owner accounts are protected. Administrative actions are restricted.</p>
            </div>
          )}
          {isSelf && (
            <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
              <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-400">You are editing your own account. Role and status changes are locked.</p>
            </div>
          )}

          {/* Display Name */}
          <div>
            <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">Display Name</label>
            <input type="text" value={form.displayName}
              onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))}
              disabled={!canEditName || isSaving}
              placeholder="e.g. John Doe"
              className="w-full bg-[#030814]/50 border border-[#1e293b] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#14f195]/50 transition-all disabled:opacity-50" />
          </div>

          {/* Role */}
          <div>
            <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">Role</label>
            {canEditRole ? (
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} disabled={isSaving}
                className="w-full bg-[#030814]/50 border border-[#1e293b] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#14f195]/50 transition-all disabled:opacity-50">
                {availableRoles.map(r => <option key={r} value={r}>{ROLE_LABELS[r]} — {ROLE_DESCRIPTIONS[r]}</option>)}
              </select>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2.5 bg-[#030814]/50 border border-[#1e293b] rounded-xl opacity-60">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${ROLE_COLORS[user.role] || ROLE_COLORS.unassigned}`}>
                  {user.role === 'owner' && <Key className="w-3 h-3" />}{ROLE_LABELS[user.role] || user.role}
                </span>
                <span className="text-xs text-gray-500">
                  {isTargetOwner ? 'Owner privileges cannot be modified.' : isSelf ? 'You cannot modify your own role.' : 'You lack permission to change this role.'}
                </span>
              </div>
            )}
          </div>

          {/* Account Status */}
          {canDisable && (
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">Account Status</label>
              <label className="flex items-center gap-3 px-4 py-3 bg-[#030814]/50 border border-[#1e293b] rounded-xl cursor-pointer hover:border-gray-600 transition-colors">
                <input type="checkbox" checked={form.disabled} onChange={e => setForm(p => ({ ...p, disabled: e.target.checked }))}
                  disabled={isSaving}
                  className="w-4 h-4 rounded bg-[#1e293b] border-[#334155] text-red-500 focus:ring-red-500/50" />
                <span className={`text-sm font-bold ${form.disabled ? 'text-red-400' : 'text-white'}`}>
                  {form.disabled ? 'Account Disabled — Login Blocked' : 'Account Active — Login Allowed'}
                </span>
              </label>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#1e293b] shrink-0">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold text-gray-400 hover:text-white transition-colors disabled:opacity-50">Cancel</button>
          <button onClick={() => onSave(user.uid, form)} disabled={isSaving || (!canEditRole && !canDisable && !canEditName)}
            className="px-6 py-2.5 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] text-sm font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2">
            {isSaving ? <><div className="w-4 h-4 border-2 border-[#0a0f1c]/30 border-t-[#0a0f1c] rounded-full animate-spin" />Saving...</> : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export { ConfirmModal, UserDetailsModal, AddUserModal, EditUserModal };

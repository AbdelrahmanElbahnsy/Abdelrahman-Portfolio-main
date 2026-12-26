import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Users, UserPlus, CheckCircle2, Search, Edit2, Key, AlertTriangle, X, Filter, Lock, ShieldCheck, Eye, Trash2, MoreVertical, LockOpen, RefreshCw, ChevronDown, UserX, Circle } from 'lucide-react';
import toast from 'react-hot-toast';
import { UserAvatar, TableSkeleton } from './users/shared';
import { ROLE_LABELS, ROLE_COLORS, getProviderLabel, getProviderBadge, fmtDate, fmtDateTime, safeFetchJson } from './users/constants';
import { ConfirmModal, UserDetailsModal, AddUserModal, EditUserModal } from './users/UserModals';

// ─────────────────────────────────────────────────────────────────────────────
// ROW ACTION MENU (⋮)
// ─────────────────────────────────────────────────────────────────────────────

const RowActionMenu = ({ user, currentUserRole, currentUserId, onView, onEdit, onResetPassword, onToggleDisable, onDelete }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const isOwner  = user.role === 'owner';
  const isSelf   = user.uid === currentUserId;
  const canEdit   = currentUserRole === 'owner' || currentUserRole === 'admin';
  const canDisable= canEdit && !isOwner && !isSelf && (currentUserRole === 'owner' || user.role !== 'admin');
  const canDelete = canEdit && !isOwner && !isSelf && (currentUserRole === 'owner' || user.role !== 'admin');
  const canReset  = canEdit && (currentUserRole === 'owner' || !isOwner) && !user.disabled;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} aria-label="More actions" aria-haspopup="true" aria-expanded={open}
        className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-[#1e293b] border border-transparent hover:border-[#334155] transition-all focus-visible:ring-2 focus-visible:ring-[#14f195]/50 outline-none">
        <MoreVertical className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-[#0d1321] border border-[#1e293b] rounded-xl shadow-2xl overflow-hidden z-20 animate-in fade-in zoom-in-95 duration-150">
          <div className="p-1">
            <button onClick={() => { setOpen(false); onView(user); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors text-left">
              <Eye className="w-4 h-4 text-gray-400 shrink-0" /> View Details
            </button>
            {canEdit && (
              <button onClick={() => { setOpen(false); onEdit({ ...user, isCurrentUser: isSelf }); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors text-left">
                <Edit2 className="w-4 h-4 text-blue-400 shrink-0" /> Edit User
              </button>
            )}
            {canReset && (
              <button onClick={() => { setOpen(false); onResetPassword(user); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors text-left">
                <RefreshCw className="w-4 h-4 text-yellow-400 shrink-0" /> Reset Password
              </button>
            )}
            {canDisable && (
              <button onClick={() => { setOpen(false); onToggleDisable(user); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-[#1e293b] rounded-lg transition-colors text-left ${user.disabled ? 'text-[#14f195]' : 'text-yellow-400'}`}>
                {user.disabled ? <LockOpen className="w-4 h-4 shrink-0" /> : <Lock className="w-4 h-4 shrink-0" />}
                {user.disabled ? 'Enable Account' : 'Disable Account'}
              </button>
            )}
            {canDelete && (
              <>
                <div className="my-1 border-t border-[#1e293b]" />
                <button onClick={() => { setOpen(false); onDelete(user); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/8 rounded-lg transition-colors text-left">
                  <Trash2 className="w-4 h-4 shrink-0" /> Delete User
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN USERS MANAGER
// ─────────────────────────────────────────────────────────────────────────────

const UsersManager = ({ currentUserRole }) => {
  const { user } = useAuth();
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [errorState, setErrorState] = useState(null);

  // Filters
  const [search,         setSearch]         = useState('');
  const [roleFilter,     setRoleFilter]     = useState('all');
  const [statusFilter,   setStatusFilter]   = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');
  const [sortBy,         setSortBy]         = useState('role');

  // Modal state
  const [isAddOpen,     setIsAddOpen]     = useState(false);
  const [editingUser,   setEditingUser]   = useState(null);
  const [viewingUser,   setViewingUser]   = useState(null);
  const [isProcessing,  setIsProcessing]  = useState(false);

  // Confirmation modals
  const [confirmDelete,  setConfirmDelete]  = useState(null); // user object
  const [confirmDisable, setConfirmDisable] = useState(null); // user object
  const [confirmReset,   setConfirmReset]   = useState(null); // user object

  // ── Data loading ────────────────────────────────────────────────────────────

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setErrorState(null);
      const token = await user.getIdToken();
      const data = await safeFetchJson('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
      setUsers(data.users || []);
    } catch (err) {
      setErrorState(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── Stats ───────────────────────────────────────────────────────────────────

  const stats = useMemo(() => users.reduce((acc, u) => {
    acc.total++;
    if (!u.disabled) acc.active++; else acc.disabled++;
    if (u.role === 'admin' || u.role === 'owner') acc.admins++;
    if (u.emailVerified) acc.verified++;
    return acc;
  }, { total: 0, active: 0, disabled: 0, admins: 0, verified: 0 }), [users]);

  // ── Filtered + sorted list ──────────────────────────────────────────────────

  const filteredUsers = useMemo(() => {
    let res = users;
    if (search) {
      const q = search.toLowerCase();
      res = res.filter(u =>
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.uid || '').toLowerCase().includes(q)
      );
    }
    if (roleFilter !== 'all') res = res.filter(u => u.role === roleFilter);
    if (statusFilter !== 'all') res = res.filter(u => !!u.disabled === (statusFilter === 'disabled'));
    if (providerFilter !== 'all') {
      res = res.filter(u => {
        const pid = u.providerData?.[0]?.providerId;
        if (providerFilter === 'password') return pid === 'password' || !pid;
        if (providerFilter === 'google')   return pid === 'google.com';
        return pid && pid !== 'password' && pid !== 'google.com';
      });
    }
    const w = { owner: 4, admin: 3, editor: 2, viewer: 1, unassigned: 0 };
    return [...res].sort((a, b) => {
      if (sortBy === 'role')      return (w[b.role] || 0) - (w[a.role] || 0);
      if (sortBy === 'name')      return (a.displayName || a.email || '').localeCompare(b.displayName || b.email || '');
      if (sortBy === 'created')   return (new Date(b.creationTime).getTime() || 0) - (new Date(a.creationTime).getTime() || 0);
      if (sortBy === 'lastSignIn')return (new Date(b.lastSignInTime || 0).getTime()) - (new Date(a.lastSignInTime || 0).getTime());
      return 0;
    });
  }, [users, search, roleFilter, statusFilter, providerFilter, sortBy]);

  // ── Mutations ───────────────────────────────────────────────────────────────

  const withToken = async (fn) => {
    setIsProcessing(true);
    try {
      const token = await user.getIdToken();
      await fn(token);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddUser = async (formData) => {
    await withToken(async (token) => {
      await safeFetchJson('/api/admin/users', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      toast.success('User created successfully');
      setIsAddOpen(false);
      fetchUsers();
    }).catch(err => toast.error(err.message));
  };

  const handleUpdateUser = async (uid, data) => {
    await withToken(async (token) => {
      await safeFetchJson('/api/admin/users', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, ...data }),
      });
      toast.success('User updated successfully');
      setEditingUser(null);
      fetchUsers();
    }).catch(err => toast.error(err.message));
  };

  const executeDelete = async (targetUser) => {
    await withToken(async (token) => {
      await safeFetchJson(`/api/admin/users?uid=${targetUser.uid}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('User deleted successfully');
      fetchUsers();
    }).catch(err => toast.error(err.message));
  };

  const executeToggleDisable = async (targetUser) => {
    await withToken(async (token) => {
      await safeFetchJson('/api/admin/users', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: targetUser.uid, disabled: !targetUser.disabled }),
      });
      toast.success(targetUser.disabled ? 'Account enabled' : 'Account disabled');
      fetchUsers();
    }).catch(err => toast.error(err.message));
  };

  const executeResetPassword = async (targetUser) => {
    const toastId = toast.loading('Sending password reset email...');
    try {
      const { getAuth, sendPasswordResetEmail } = await import('firebase/auth');
      const auth = getAuth();
      await sendPasswordResetEmail(auth, targetUser.email);
      toast.success('Password reset email sent successfully.', { id: toastId });
    } catch (err) {
      console.error('Password reset error:', err);
      toast.error(err.message || 'Failed to send password reset email.', { id: toastId });
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-[#14f195]/10 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-[#14f195]" />
            </div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195]">Identity & Access</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Users & Roles</h2>
          <p className="text-gray-400 text-sm mt-1">Manage platform access, roles, and administrative privileges.</p>
        </div>
        {(currentUserRole === 'owner' || currentUserRole === 'admin') && (
          <button onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(20,241,149,0.2)] shrink-0">
            <UserPlus className="w-4 h-4" /> Add User
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Users',     value: stats.total,    accent: 'text-white',       border: 'border-[#1e293b]' },
          { label: 'Active',          value: stats.active,   accent: 'text-[#14f195]',   border: 'border-[#14f195]/20', glow: true },
          { label: 'Disabled',        value: stats.disabled, accent: 'text-red-400',     border: 'border-red-500/20' },
          { label: 'Admins/Owners',   value: stats.admins,   accent: 'text-purple-400',  border: 'border-purple-500/20' },
          { label: 'Verified Email',  value: stats.verified, accent: 'text-blue-400',    border: 'border-blue-500/20' },
        ].map(({ label, value, accent, border, glow }) => (
          <div key={label} className={`bg-[#0a0f1c] border ${border} rounded-2xl p-4 ${glow ? 'shadow-[0_0_12px_rgba(20,241,149,0.05)]' : ''}`}>
            <p className={`text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5 ${accent}`}>{label}</p>
            <p className={`text-2xl font-black ${accent}`}>{loading ? '—' : value}</p>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl overflow-hidden shadow-xl">

        {/* Toolbar */}
        <div className="p-4 border-b border-[#1e293b] flex flex-col gap-3">
          {/* Search row */}
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#14f195] transition-colors pointer-events-none" />
            <input type="text" placeholder="Search by name, email or UID…" value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#030814] border border-[#1e293b] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#14f195]/50 transition-all font-mono" />
          </div>
          {/* Filters row */}
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: 'Role', value: roleFilter, set: setRoleFilter,
                options: [
                  { value: 'all', label: 'All Roles' },
                  { value: 'owner', label: 'Owner' }, { value: 'admin', label: 'Admin' },
                  { value: 'editor', label: 'Editor' }, { value: 'viewer', label: 'Viewer' },
                  { value: 'unassigned', label: 'Unassigned' },
                ]
              },
              {
                label: 'Status', value: statusFilter, set: setStatusFilter,
                options: [{ value: 'all', label: 'All Status' }, { value: 'active', label: 'Active' }, { value: 'disabled', label: 'Disabled' }]
              },
              {
                label: 'Auth', value: providerFilter, set: setProviderFilter,
                options: [{ value: 'all', label: 'All Providers' }, { value: 'password', label: 'Password' }, { value: 'google', label: 'Google' }, { value: 'other', label: 'Other' }]
              },
              {
                label: 'Sort', value: sortBy, set: setSortBy,
                options: [{ value: 'role', label: 'Sort: Role' }, { value: 'name', label: 'Sort: Name' }, { value: 'created', label: 'Sort: Created' }, { value: 'lastSignIn', label: 'Sort: Last Sign-In' }]
              },
            ].map(({ label, value, set, options }) => (
              <div key={label} className="relative">
                <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                <select value={value} onChange={e => set(e.target.value)} aria-label={`Filter by ${label}`}
                  className="bg-[#030814] border border-[#1e293b] rounded-lg pl-7 pr-7 py-2 text-[11px] font-bold text-gray-300 focus:outline-none focus:border-[#14f195]/50 transition-all appearance-none cursor-pointer hover:border-gray-600">
                  {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
              </div>
            ))}
            {(search || roleFilter !== 'all' || statusFilter !== 'all' || providerFilter !== 'all') && (
              <button onClick={() => { setSearch(''); setRoleFilter('all'); setStatusFilter('all'); setProviderFilter('all'); }}
                className="flex items-center gap-1 px-3 py-2 text-[11px] font-bold text-gray-400 hover:text-white border border-[#1e293b] hover:border-gray-500 rounded-lg transition-all">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto overscroll-x-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
          {loading ? (
            <TableSkeleton />
          ) : errorState ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <AlertTriangle className="w-12 h-12 text-red-500 mb-4 opacity-80" />
              <h3 className="text-lg font-bold text-white mb-2">Connection Error</h3>
              <p className="text-red-400 text-sm max-w-md mb-6 font-mono bg-red-500/10 p-4 rounded-xl border border-red-500/20">{errorState}</p>
              <button onClick={fetchUsers} className="px-6 py-2.5 bg-[#1e293b] hover:bg-[#334155] text-white text-sm font-bold rounded-xl transition-all">
                Retry Request
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <UserX className="w-14 h-14 mb-4 text-gray-600" />
              <h3 className="text-base font-bold text-white mb-1">No users found</h3>
              <p className="text-sm text-gray-500">{search || roleFilter !== 'all' || statusFilter !== 'all' ? 'Try adjusting your search or filter criteria.' : 'No users have been added yet.'}</p>
            </div>
          ) : (
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] bg-[#0d1321]">
                  {['User', 'Role', 'Status', 'Auth', 'Verification', 'Joined', 'Last Sign-In', 'Actions'].map(h => (
                    <th key={h} className={`px-5 py-3.5 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest ${
                      h === 'Joined' ? 'hidden sm:table-cell' : 
                      h === 'Last Sign-In' ? 'hidden lg:table-cell' : 
                      h === 'Verification' ? 'hidden md:table-cell' :
                      h === 'Actions' ? 'text-right' : ''
                    }`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]/50">
                {filteredUsers.map(u => {
                  const isSelf = u.uid === user.uid;
                  return (
                    <tr key={u.uid} className="hover:bg-[#1e293b]/20 transition-colors">
                      {/* User */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={u} size="md" />
                          <div className="min-w-0">
                            <div className="text-white font-bold text-sm flex items-center gap-1.5 flex-wrap">
                              <span className="truncate max-w-[160px]">{u.displayName || <span className="text-gray-500 italic font-normal">Unnamed</span>}</span>
                              {isSelf && <span className="bg-[#14f195]/10 text-[#14f195] text-[9px] px-1.5 py-0.5 rounded font-mono uppercase tracking-widest border border-[#14f195]/20 shrink-0">You</span>}
                            </div>
                            <div className="text-gray-400 text-xs font-mono mt-0.5 truncate max-w-[180px]">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      {/* Role */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest ${ROLE_COLORS[u.role] || ROLE_COLORS.unassigned}`}>
                          {u.role === 'owner' && <Key className="w-3 h-3" />}
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      {/* Status */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${u.disabled ? 'bg-red-500' : 'bg-[#14f195] shadow-[0_0_6px_rgba(20,241,149,0.5)]'}`} />
                          <span className={`text-xs font-bold ${u.disabled ? 'text-red-400' : 'text-[#14f195]'}`}>
                            {u.disabled ? 'Disabled' : 'Active'}
                          </span>
                        </div>
                      </td>
                      {/* Auth Provider */}
                      <td className="px-5 py-3.5">
                        <span className={getProviderBadge(u.providerData)}>
                          {getProviderLabel(u.providerData)}
                        </span>
                      </td>
                      {/* Verification */}
                      <td className="px-5 py-3.5 hidden md:table-cell">
                        {u.emailVerified ? (
                           <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#14f195]">
                             <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Verified
                           </span>
                        ) : (
                           <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-gray-400">
                             <Circle className="w-3.5 h-3.5" aria-hidden="true" /> Unverified
                           </span>
                        )}
                      </td>
                      {/* Joined */}
                      <td className="px-5 py-3.5 hidden sm:table-cell">
                        <span className="text-gray-400 text-xs font-mono whitespace-nowrap">{fmtDate(u.creationTime)}</span>
                      </td>
                      {/* Last Sign-In */}
                      <td className="px-5 py-3.5 hidden lg:table-cell">
                        <span className="text-gray-400 text-xs font-mono whitespace-nowrap">{fmtDateTime(u.lastSignInTime)}</span>
                      </td>
                      {/* Actions */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setViewingUser({ ...u, isCurrentUser: isSelf })} title="View details" aria-label={`View details for ${u.displayName || u.email}`}
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-[#1e293b] border border-transparent hover:border-[#334155] transition-all focus-visible:ring-2 focus-visible:ring-[#14f195]/50 outline-none">
                            <Eye className="w-4 h-4" />
                          </button>
                          {(currentUserRole === 'owner' || currentUserRole === 'admin') && (
                            <button onClick={() => setEditingUser({ ...u, isCurrentUser: isSelf })} title="Edit user" aria-label={`Edit ${u.displayName || u.email}`}
                              className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 border border-transparent hover:border-blue-500/20 transition-all focus-visible:ring-2 focus-visible:ring-blue-500/50 outline-none">
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          <RowActionMenu
                            user={u}
                            currentUserRole={currentUserRole}
                            currentUserId={user.uid}
                            onView={(u) => setViewingUser({ ...u, isCurrentUser: u.uid === user.uid })}
                            onEdit={(u) => setEditingUser(u)}
                            onResetPassword={(u) => setConfirmReset(u)}
                            onToggleDisable={(u) => setConfirmDisable(u)}
                            onDelete={(u) => setConfirmDelete(u)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer count */}
        {!loading && !errorState && filteredUsers.length > 0 && (
          <div className="px-5 py-3 border-t border-[#1e293b] flex items-center justify-between">
            <p className="text-[11px] font-mono text-gray-500">
              Showing <span className="text-white font-bold">{filteredUsers.length}</span> of <span className="text-white font-bold">{users.length}</span> users
            </p>
          </div>
        )}
      </div>

      {/* ── Modals ── */}

      <UserDetailsModal
        isOpen={!!viewingUser}
        onClose={() => setViewingUser(null)}
        user={viewingUser}
        currentUserRole={currentUserRole}
        onEdit={(u) => { setViewingUser(null); setEditingUser(u); }}
        onResetPassword={(u) => { setViewingUser(null); setConfirmReset(u); }}
        onToggleDisable={(u) => { setViewingUser(null); setConfirmDisable(u); }}
        onDelete={(u) => { setViewingUser(null); setConfirmDelete(u); }}
      />

      <AddUserModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddUser}
        isSaving={isProcessing}
        currentUserRole={currentUserRole}
      />

      <EditUserModal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        user={editingUser}
        currentUserRole={currentUserRole}
        onSave={handleUpdateUser}
        isSaving={isProcessing}
      />

      {/* Reset Password Confirm */}
      <ConfirmModal
        isOpen={!!confirmReset}
        onClose={() => setConfirmReset(null)}
        onConfirm={() => executeResetPassword(confirmReset)}
        title="Send Password Reset"
        message={`Send a Firebase password reset email directly to ${confirmReset?.displayName || confirmReset?.email}?`}
        confirmLabel="Send Email"
        isDangerous={false}
      />

      {/* Disable / Enable Confirm */}
      <ConfirmModal
        isOpen={!!confirmDisable}
        onClose={() => setConfirmDisable(null)}
        onConfirm={() => executeToggleDisable(confirmDisable)}
        title={confirmDisable?.disabled ? 'Enable Account' : 'Disable Account'}
        message={confirmDisable?.disabled
          ? `Re-enable login access for ${confirmDisable?.displayName || confirmDisable?.email}? They will immediately be able to sign in.`
          : `Disable login access for ${confirmDisable?.displayName || confirmDisable?.email}? This will prevent the account from authenticating until re-enabled.`
        }
        confirmLabel={confirmDisable?.disabled ? 'Enable Account' : 'Disable Account'}
        isDangerous={!confirmDisable?.disabled}
      />

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => executeDelete(confirmDelete)}
        title="Delete User"
        message={`Permanently delete the account for ${confirmDelete?.displayName || confirmDelete?.email}? This removes their Firebase Authentication record and admin access. This action cannot be undone.`}
        confirmLabel="Delete User"
        isDangerous={true}
        requireEmail={true}
        targetEmail={confirmDelete?.email || ''}
      />
    </div>
  );
};

export default UsersManager;

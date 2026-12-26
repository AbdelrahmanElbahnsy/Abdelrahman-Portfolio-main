import { Users, Check } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS & HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const ROLE_LABELS = { owner: 'Owner', admin: 'Admin', editor: 'Editor', viewer: 'Viewer', unassigned: 'Unassigned' };
const ROLE_DESCRIPTIONS = {
  owner:      'Full system access — all controls',
  admin:      'Manage users and portfolio administration',
  editor:     'Manage portfolio content only',
  viewer:     'Read-only access',
  unassigned: 'No elevated permissions',
};
const ROLE_COLORS = {
  owner:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  admin:      'bg-blue-500/10 text-blue-400 border-blue-500/20',
  editor:     'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  viewer:     'bg-gray-500/10 text-gray-400 border-gray-500/20',
  unassigned: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

const getProviderLabel = (providerData) => {
  const pid = providerData?.[0]?.providerId;
  if (pid === 'password') return 'Password';
  if (pid === 'google.com') return 'Google';
  if (pid) return pid;
  return 'Password';
};

const getProviderBadge = (providerData) => {
  const label = getProviderLabel(providerData);
  const base = 'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold border uppercase tracking-wide';
  if (label === 'Google') return `${base} bg-blue-500/10 text-blue-300 border-blue-500/20`;
  return `${base} bg-gray-500/10 text-gray-400 border-gray-500/20`;
};

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return '—'; }
};
const fmtDateTime = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return '—'; }
};

const PERMISSIONS_BY_ROLE = {
  owner:  ['Manage Users & Access', 'Manage Portfolio Content', 'Manage Appearance', 'Full System Administration'],
  admin:  ['Manage Users & Access', 'Manage Portfolio Content', 'Manage Appearance'],
  editor: ['Manage Portfolio Content', 'Manage Appearance'],
  viewer: [],
  unassigned: [],
};

// ─────────────────────────────────────────────────────────────────────────────
// SAFE FETCH HELPER
// ─────────────────────────────────────────────────────────────────────────────

const safeFetchJson = async (url, options) => {
  let response;
  try { response = await fetch(url, options); }
  catch { throw new Error('Network error — unable to reach the server.'); }
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error(`Server returned an invalid response (${response.status}). Check server logs.`); }
  if (!response.ok) throw new Error(data.error?.message || data.error || `Request failed with status ${response.status}`);
  return data;
};

// ─────────────────────────────────────────────────────────────────────────────
// COPY BUTTON
// ─────────────────────────────────────────────────────────────────────────────

export { ROLE_LABELS, ROLE_DESCRIPTIONS, ROLE_COLORS, getProviderLabel, getProviderBadge, fmtDate, fmtDateTime, PERMISSIONS_BY_ROLE, safeFetchJson };

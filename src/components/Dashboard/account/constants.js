import { Shield, Palette, AlertTriangle, Activity, Users } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, danger: true },
];

/** Role → display label */
const ROLE_LABELS = {
  owner: 'Owner',
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
};

/** Role → access level description */
const ACCESS_LEVELS = {
  owner:  'Full Administrative Access',
  admin:  'Content & User Management',
  editor: 'Content Management Only',
  viewer: 'Read-Only Access',
};

/** Role → badge color scheme */
const ROLE_COLORS = {
  owner:  'bg-purple-500/10 text-purple-400 border-purple-500/20',
  admin:  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  editor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  viewer: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

/** Derive role-based permissions list */
const getPermissions = (role) => {
  const allPerms = [
    { label: 'Manage Users & Access',        roles: ['owner', 'admin'] },
    { label: 'Manage Portfolio Content',     roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage Appearance & Theme',    roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage Projects',              roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage Skills',                roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage Certifications',        roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage Social Links',          roles: ['owner', 'admin', 'editor'] },
    { label: 'Manage System Settings',       roles: ['owner', 'admin'] },
    { label: 'Full System Administration',   roles: ['owner'] },
  ];
  return allPerms.filter((p) => p.roles.includes(role));
};

// ─────────────────────────────────────────────────────────────────────────────
// SHARED SMALL COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

export { TABS, ROLE_LABELS, ACCESS_LEVELS, ROLE_COLORS, getPermissions };

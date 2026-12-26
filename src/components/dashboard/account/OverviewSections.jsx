import { useState, useEffect } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import { Shield, CheckCircle2, Clock, Calendar, Lock, Activity, Edit2, Key, ShieldCheck, ShieldAlert, UserCircle, Mail, Fingerprint, Globe, Zap, ChevronRight, Info, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { InfoRow, CopyButton } from './shared';
import { PageSection } from '../UI/FormFields';
import { ROLE_LABELS, ACCESS_LEVELS, ROLE_COLORS, getPermissions } from './constants';

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: PROFILE HERO
// ─────────────────────────────────────────────────────────────────────────────

const ProfileHero = ({ user, isEmailVerified, currentUserRole, onEditProfile }) => {
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Unknown';

  const lastSignIn = user?.metadata?.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Unknown';

  const roleLabel = ROLE_LABELS[currentUserRole] || currentUserRole;
  const roleColor = ROLE_COLORS[currentUserRole] || ROLE_COLORS.viewer;
  const isOwner  = currentUserRole === 'owner';

  return (
    <div className="relative w-full rounded-[20px] overflow-hidden bg-[#0d1321] border border-[#1e293b] shadow-2xl">
      {/* Ambient grid background */}
      <div className="h-32 w-full bg-gradient-to-r from-[#0a0f1c] via-[#0f1a2e] to-[#0a0f1c] relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:28px_28px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0d1321]" />
        {/* Subtle emerald glow top-left */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#14f195]/5 rounded-full blur-3xl" />
      </div>

      {/* Content area */}
      <div className="relative px-5 sm:px-8 pb-7 flex flex-col sm:flex-row gap-5 items-center sm:items-end -mt-14 text-center sm:text-left">

        {/* Avatar */}
        <div className="relative shrink-0 z-10">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[18px] bg-[#0a0f1c] border-[3px] border-[#0d1321] shadow-2xl overflow-hidden flex items-center justify-center">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Admin avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-[#1e293b] to-[#334155] flex items-center justify-center text-3xl sm:text-4xl font-black text-white select-none">
                {user.displayName?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
              </div>
            )}
          </div>
          {/* Active indicator */}
          <div className="absolute -bottom-1.5 -right-1.5 bg-[#0d1321] p-1 rounded-full border border-[#1e293b]">
            <div className="w-3.5 h-3.5 rounded-full bg-[#14f195] animate-pulse shadow-[0_0_8px_rgba(20,241,149,0.6)]" title="Session active" />
          </div>
        </div>

        {/* Name + meta */}
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4 w-full mt-2 sm:mt-0">
          <div className="min-w-0">
            {/* Role + owner badge row */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest ${roleColor}`}>
                {isOwner && <Key className="w-3 h-3" aria-hidden="true" />}
                {roleLabel}
              </span>
              {isEmailVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest bg-[#14f195]/8 text-[#14f195] border-[#14f195]/20">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Verified Email
                </span>
              )}
              {!isEmailVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-mono font-bold uppercase tracking-widest bg-yellow-500/8 text-yellow-400 border-yellow-500/20">
                  <ShieldAlert className="w-3 h-3" aria-hidden="true" /> Unverified Email
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight truncate">
              {user.displayName || 'Admin Account'}
            </h1>
            <p className="text-gray-400 font-mono text-sm mt-1 break-all">{user.email}</p>

            {/* Timestamps */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-3 sm:gap-5 mt-3 text-[11px] font-mono text-gray-500 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Created {memberSince}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Last sign‑in {lastSignIn}
              </span>
            </div>
          </div>

          {/* Edit Profile CTA */}
          <div className="shrink-0 w-full sm:w-auto">
            <button
              onClick={onEditProfile}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#1e293b] hover:bg-[#293548] text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 border border-[#334155] hover:border-[#475569] text-sm"
            >
              <Edit2 className="w-4 h-4" aria-hidden="true" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: ACCOUNT OVERVIEW CARDS
// ─────────────────────────────────────────────────────────────────────────────

const AccountOverviewCards = ({ user, isEmailVerified, currentUserRole }) => {
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Unknown';
  const lastSignIn = user?.metadata?.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Unknown';
  const provider = user.providerData?.[0]?.providerId || 'password';
  const providerLabel = provider === 'password' ? 'Email / Password' : provider === 'google.com' ? 'Google OAuth' : provider;

  const cards = [
    {
      label: 'Session Status',
      value: 'Active',
      icon: Zap,
      accent: 'text-[#14f195]',
      dot: 'bg-[#14f195] shadow-[0_0_8px_rgba(20,241,149,0.5)]',
      note: 'Currently authenticated',
    },
    {
      label: 'Admin Role',
      value: ROLE_LABELS[currentUserRole] || currentUserRole,
      icon: Key,
      accent: currentUserRole === 'owner' ? 'text-purple-400' : currentUserRole === 'admin' ? 'text-blue-400' : 'text-emerald-400',
      note: 'Via RBAC policies',
    },
    {
      label: 'Auth Provider',
      value: providerLabel,
      icon: Globe,
      accent: 'text-gray-300',
      note: 'Firebase Authentication',
    },
    {
      label: 'Email Status',
      value: isEmailVerified ? 'Verified' : 'Unverified',
      icon: Mail,
      accent: isEmailVerified ? 'text-[#14f195]' : 'text-yellow-400',
      note: isEmailVerified ? 'Identity confirmed' : 'Verification pending',
    },
    {
      label: 'Last Sign-In',
      value: lastSignIn,
      icon: Clock,
      accent: 'text-gray-300',
      note: 'Most recent session',
    },
    {
      label: 'Account Created',
      value: memberSince,
      icon: Calendar,
      accent: 'text-gray-300',
      note: 'Registration date',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl p-5 hover:border-[#334155] transition-colors duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">{card.label}</span>
              <div className="w-7 h-7 rounded-lg bg-[#1e293b] flex items-center justify-center">
                <Icon className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-center gap-2 mb-1">
              {card.dot && (
                <div className={`w-2 h-2 rounded-full shrink-0 ${card.dot}`} aria-hidden="true" />
              )}
              <span className={`text-base font-bold leading-snug ${card.accent}`}>{card.value}</span>
            </div>
            <p className="text-[11px] text-gray-500 font-mono">{card.note}</p>
          </div>
        );
      })}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: PERSONAL INFORMATION
// ─────────────────────────────────────────────────────────────────────────────

const PersonalInformation = ({ user, onEditProfile }) => (
  <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl overflow-hidden">
    {/* Section label bar */}
    <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#0d1321]/50">
      <div className="flex items-center gap-2">
        <UserCircle className="w-4 h-4 text-[#14f195]" aria-hidden="true" />
        <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest">Personal Information</span>
      </div>
      <button
        onClick={onEditProfile}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-white bg-[#1e293b] hover:bg-[#293548] border border-[#334155] rounded-lg transition-all"
      >
        <Edit2 className="w-3 h-3" aria-hidden="true" />
        Edit
      </button>
    </div>

    <div className="px-6 py-2">
      <InfoRow icon={UserCircle} label="Display Name" value={user.displayName || '—'} />
      <InfoRow icon={Mail}       label="Auth Email"   value={user.email} mono />

      {/* UID with copy */}
      <div className="flex items-start gap-3 py-3">
        <div className="w-8 h-8 rounded-lg bg-[#1e293b] flex items-center justify-center shrink-0 mt-0.5">
          <Fingerprint className="w-4 h-4 text-gray-400" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1">Firebase UID</p>
          <div className="flex items-start gap-2 flex-wrap">
            <p className="text-sm text-white font-mono break-all flex-1 min-w-0 leading-relaxed">{user.uid}</p>
            <CopyButton text={user.uid} label="Copy UID" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: SECURITY SNAPSHOT
// ─────────────────────────────────────────────────────────────────────────────

const SecuritySnapshot = ({ user, isEmailVerified, onNavigateToSecurity }) => {
  const provider = user.providerData?.[0]?.providerId || 'password';
  const providerLabel = provider === 'password' ? 'Email / Password' : provider === 'google.com' ? 'Google OAuth' : provider;
  const hasPasswordAuth = user.providerData?.some((p) => p.providerId === 'password');

  return (
    <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#0d1321]/50">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#14f195]" aria-hidden="true" />
          <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest">Security Snapshot</span>
        </div>
      </div>

      <div className="px-6 py-2">
        <InfoRow icon={Lock}        label="Auth Method"          value={providerLabel} />
        <InfoRow icon={Mail}        label="Email Verification"   value={isEmailVerified ? 'Verified' : 'Not Verified'} />
        <InfoRow icon={Key}         label="Password Auth"        value={hasPasswordAuth ? 'Enabled' : 'Not Configured'} />
        <InfoRow icon={Clock}       label="Last Auth Activity"   value={
          user.metadata?.lastSignInTime
            ? new Date(user.metadata.lastSignInTime).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
            : 'Unknown'
        } />
      </div>

      <div className="px-6 py-4 border-t border-[#1e293b]">
        <button
          onClick={onNavigateToSecurity}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14f195] hover:text-[#14f195]/80 transition-colors"
        >
          Manage Security Settings
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: ADMIN ACCESS
// ─────────────────────────────────────────────────────────────────────────────

const AdminAccess = ({ currentUserRole, onNavigateToUsers }) => {
  const permissions = getPermissions(currentUserRole);
  const roleLabel   = ROLE_LABELS[currentUserRole]  || currentUserRole;
  const accessLevel = ACCESS_LEVELS[currentUserRole] || 'Role-limited access';
  const roleColor   = ROLE_COLORS[currentUserRole]  || ROLE_COLORS.viewer;
  const canSeeUsers = currentUserRole === 'owner' || currentUserRole === 'admin';

  return (
    <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-[#1e293b] bg-[#0d1321]/50">
        <Shield className="w-4 h-4 text-[#14f195]" aria-hidden="true" />
        <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest">Admin Access</span>
      </div>

      <div className="px-6 pt-4 pb-2">
        {/* Role + access level */}
        <div className="flex flex-col sm:flex-row gap-4 mb-5">
          <div className="flex-1 bg-[#0d1321] border border-[#1e293b] rounded-xl p-4">
            <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-2">Admin Role</p>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-mono font-bold uppercase tracking-wider ${roleColor}`}>
              {currentUserRole === 'owner' && <Key className="w-3.5 h-3.5" aria-hidden="true" />}
              {roleLabel}
            </span>
          </div>
          <div className="flex-1 bg-[#0d1321] border border-[#1e293b] rounded-xl p-4">
            <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-2">Access Level</p>
            <p className="text-sm font-bold text-white">{accessLevel}</p>
          </div>
        </div>

        {/* RBAC badge */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-[#14f195] shadow-[0_0_6px_rgba(20,241,149,0.5)]" aria-hidden="true" />
          <span className="text-[11px] font-mono text-gray-400">RBAC policies active — role enforced by Firestore rules</span>
        </div>

        {/* Permissions */}
        <div>
          <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-3">Granted Permissions</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="list">
            {permissions.map((perm) => (
              <li
                key={perm.label}
                className="flex items-center gap-2 text-sm text-gray-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14f195] shrink-0" aria-hidden="true" />
                {perm.label}
              </li>
            ))}
          </ul>
          {permissions.length === 0 && (
            <p className="text-sm text-gray-500 italic">No elevated permissions for this role.</p>
          )}
        </div>
      </div>

      {canSeeUsers && (
        <div className="px-6 py-4 border-t border-[#1e293b]">
          <button
            onClick={onNavigateToUsers}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14f195] hover:text-[#14f195]/80 transition-colors"
          >
            View Users &amp; Permissions
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW: RECENT ACTIVITY (empty state — no audit log exists)
// ─────────────────────────────────────────────────────────────────────────────

const RecentActivity = () => (
  <div className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl overflow-hidden">
    <div className="flex items-center gap-2 px-6 py-4 border-b border-[#1e293b] bg-[#0d1321]/50">
      <Activity className="w-4 h-4 text-[#14f195]" aria-hidden="true" />
      <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest">Recent Activity</span>
    </div>

    <div className="flex flex-col items-center justify-center py-14 px-6 text-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-[#1e293b] border border-[#334155] flex items-center justify-center">
        <WifiOff className="w-6 h-6 text-gray-600" aria-hidden="true" />
      </div>
      <div>
        <p className="text-white font-bold text-sm mb-1">Activity log not configured</p>
        <p className="text-gray-500 text-xs font-mono max-w-xs leading-relaxed">
          Audit logging is not active for this AdminOS instance. Enable server-side audit logging to track admin events.
        </p>
      </div>
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1e293b] border border-[#334155] text-[10px] font-mono text-gray-500">
        <Info className="w-3 h-3" aria-hidden="true" />
        No activity data available
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW TAB — assembled from sections above
// ─────────────────────────────────────────────────────────────────────────────

const OverviewTab = ({ user, isEmailVerified, currentUserRole, onEditProfile, onNavigateToSecurity, onNavigateToUsers }) => (
  <div className="space-y-8 animate-in fade-in duration-300">
    {/* A. Profile Hero */}
    <ProfileHero user={user} isEmailVerified={isEmailVerified} currentUserRole={currentUserRole} onEditProfile={onEditProfile} />

    {/* B. Account Overview Cards */}
    <PageSection title="Account Overview" subtitle="Real-time authentication metadata">
      <AccountOverviewCards user={user} isEmailVerified={isEmailVerified} currentUserRole={currentUserRole} />
    </PageSection>

    {/* C. Personal Information */}
    <PageSection title="Personal Information" subtitle="Identity &amp; identifiers">
      <PersonalInformation user={user} onEditProfile={onEditProfile} />
    </PageSection>

    {/* D + E: two-column on large, single on small */}
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* D. Security Snapshot */}
      <PageSection title="Security Snapshot">
        <SecuritySnapshot user={user} isEmailVerified={isEmailVerified} onNavigateToSecurity={onNavigateToSecurity} />
      </PageSection>

      {/* E. Admin Access */}
      <PageSection title="Admin Access">
        <AdminAccess currentUserRole={currentUserRole} onNavigateToUsers={onNavigateToUsers} />
      </PageSection>
    </div>

    {/* F. Recent Activity */}
    <PageSection title="Recent Activity" subtitle="Audit event log">
      <RecentActivity />
    </PageSection>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// SECURITY: EMAIL VERIFICATION CARD
// ─────────────────────────────────────────────────────────────────────────────

const EmailVerificationCard = ({ user, isEmailVerified, refreshUser }) => {
  const [isSending, setIsSending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendVerification = async () => {
    setIsSending(true);
    try {
      await sendEmailVerification(user);
      toast.success('Verification email sent successfully.');
      setCooldown(60);
    } catch (err) {
      if (err.code === 'auth/too-many-requests') {
        toast.error('Too many requests. Please try again later.');
      } else {
        toast.error('Failed to send verification email.');
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleCheckAgain = async () => {
    setIsChecking(true);
    try {
      await refreshUser();
      // wait a tiny bit to ensure state reflects 
      // but actually useAuth sets state. We can check user.emailVerified directly since it mutated.
      if (user.emailVerified) {
        toast.success('Email is verified.');
      } else {
        toast.error('Email is still unverified.');
      }
    } catch {
      toast.error('Failed to check verification status.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="bg-[#0a0f1c] border border-[#1e293b] p-6 rounded-2xl space-y-5">
      <h3 className="text-white font-bold mb-1 flex items-center gap-2">
        {isEmailVerified ? (
          <CheckCircle2 className="w-5 h-5 text-[#14f195]" aria-hidden="true" />
        ) : (
          <ShieldAlert className="w-5 h-5 text-yellow-400" aria-hidden="true" />
        )}
        Email Verification
      </h3>
      
      {isEmailVerified ? (
        <div className="bg-[#14f195]/10 border border-[#14f195]/20 rounded-xl p-4">
          <p className="text-sm font-bold text-[#14f195] mb-1">VERIFIED EMAIL</p>
          <p className="text-xs text-[#14f195]/80 font-mono">Your email address is verified.</p>
        </div>
      ) : (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
          <p className="text-sm font-bold text-yellow-400 mb-1">UNVERIFIED EMAIL</p>
          <p className="text-xs text-yellow-400/80 font-mono">Your email address has not been verified yet.</p>
        </div>
      )}

      {!isEmailVerified && (
        <div className="pt-2 flex flex-wrap gap-3">
          <button
            onClick={handleSendVerification}
            disabled={isSending || cooldown > 0}
            aria-label="Send Verification Email"
            className="px-4 py-2 bg-[#1e293b] hover:bg-[#334155] text-white text-xs font-bold rounded-lg transition-all disabled:opacity-50 border border-[#334155]"
          >
            {isSending ? 'Sending...' : cooldown > 0 ? `Resend available in ${cooldown}s` : 'Send Verification Email'}
          </button>
          
          <button
            onClick={handleCheckAgain}
            disabled={isChecking}
            aria-label="Check verification again"
            className="px-4 py-2 bg-transparent hover:bg-[#1e293b] text-gray-400 hover:text-white text-xs font-bold rounded-lg transition-all disabled:opacity-50 border border-[#334155]"
          >
            {isChecking ? 'Checking...' : 'Check Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export { ProfileHero, AccountOverviewCards, PersonalInformation, SecuritySnapshot, AdminAccess, RecentActivity, OverviewTab, EmailVerificationCard };

import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useFirestoreSingleDoc } from '../../cms/hooks/useFirestoreSingleDoc';
import UsersManager from './UsersManager';
import AppearanceManager from './AppearanceManager';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential, updateProfile } from 'firebase/auth';
import { Shield, LogOut, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { InputField } from './UI/FormFields';
import { TABS } from './account/constants';
import { ProfileEditorModal } from './account/ProfileEditorModal';
import { OverviewTab, EmailVerificationCard } from './account/OverviewSections';

// ─────────────────────────────────────────────────────────────────────────────
// ACCOUNT CENTER (main page)
// ─────────────────────────────────────────────────────────────────────────────

const AccountCenter = () => {
  const { user, logout, isEmailVerified, refreshUser } = useAuth();
  const { data: adminData, subscribe: subscribeAdmin } = useFirestoreSingleDoc('admins', user?.uid);
  const currentUserRole = adminData?.role || 'viewer';

  const [activeTab, setActiveTab] = useState('overview');

  const [isEditorOpen,    setIsEditorOpen]    = useState(false);
  const [isSavingAccount, setIsSavingAccount] = useState(false);

  const [currentPassword,  setCurrentPassword]  = useState('');
  const [newPassword,      setNewPassword]      = useState('');
  const [confirmPassword,  setConfirmPassword]  = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    let unsubscribeAdmin;
    if (user?.uid) {
      unsubscribeAdmin = subscribeAdmin();
    }
    return () => { if (unsubscribeAdmin) unsubscribeAdmin(); };
  }, [subscribeAdmin, user?.uid]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleAccountSave = async (formData, avatarFile, uploadImage) => {
    setIsSavingAccount(true);
    try {
      let finalPhotoURL = formData.photoURL;
      if (avatarFile) {
        const url = await uploadImage(avatarFile);
        if (url) finalPhotoURL = url;
      }
      await updateProfile(user, {
        displayName: formData.displayName,
        photoURL: finalPhotoURL,
      });
      toast.success('Profile updated successfully');
      setIsEditorOpen(false);
    } catch (err) {
      toast.error(err.message || 'Error updating profile');
    } finally {
      setIsSavingAccount(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast.error('New passwords do not match'); return; }
    if (newPassword.length < 6)          { toast.error('Password must be at least 6 characters'); return; }

    setIsUpdatingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        toast.error('Incorrect current password');
      } else if (error.code === 'auth/requires-recent-login') {
        toast.error('Please sign out and sign in again before changing your password.');
      } else {
        toast.error(error.message || 'Failed to update password');
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      toast.success('Signed out successfully');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  // ── Loading state ────────────────────────────────────────────────────────────

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64 w-full" aria-label="Loading account data">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14f195]" />
      </div>
    );
  }

  // ── Build tab list (inject Users & Access for owner/admin) ──────────────────

  const displayTabs = [...TABS];
  if (currentUserRole === 'owner' || currentUserRole === 'admin') {
    displayTabs.splice(1, 0, { id: 'users', label: 'Users & Access', icon: Users });
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Page title (visible above the tab shell) */}
      <div className="px-1">
        <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195] mb-0.5">
          Admin Identity
        </p>
        <h1 className="text-2xl font-black text-white tracking-tight">Account Center</h1>
        <p className="text-sm text-gray-400 mt-1">Profile, security &amp; administrative access controls.</p>
      </div>

      {/* Tab shell */}
      <div className="flex flex-col md:flex-row gap-5 md:gap-7">

        {/* Sidebar nav */}
        <div className="w-full md:w-56 shrink-0">
          <nav
            aria-label="Account Center navigation"
            className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible md:sticky md:top-24 pb-1 md:pb-0 hide-scrollbar"
            style={{ overscrollBehaviorX: 'contain' }}
          >
            <span className="hidden md:block text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 mb-2 px-3">
              Account Settings
            </span>
            {displayTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    shrink-0 md:w-full flex items-center justify-center md:justify-start gap-2 md:gap-2.5
                    px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all outline-none
                    focus-visible:ring-2 focus-visible:ring-[#14f195]/50
                    ${isActive
                      ? tab.danger
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-[#1e293b] text-white border border-[#334155] shadow-sm'
                      : tab.danger
                        ? 'text-red-400/70 hover:bg-red-500/5 hover:text-red-400 border border-transparent'
                        : 'text-gray-400 hover:bg-[#1e293b]/50 hover:text-gray-300 border border-transparent'
                    }
                  `}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? '' : 'opacity-70'}`} aria-hidden="true" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab content pane */}
        <div className="flex-1 min-w-0 bg-[#0d1321] border border-[#1e293b] rounded-[20px] p-5 md:p-8 min-h-[500px]">

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <OverviewTab
              user={user}
              isEmailVerified={isEmailVerified}
              currentUserRole={currentUserRole}
              onEditProfile={() => setIsEditorOpen(true)}
              onNavigateToSecurity={() => setActiveTab('security')}
              onNavigateToUsers={() => setActiveTab('users')}
            />
          )}

          {/* USERS & ACCESS */}
          {activeTab === 'users' && (currentUserRole === 'owner' || currentUserRole === 'admin') && (
            <UsersManager currentUserRole={currentUserRole} />
          )}

          {/* APPEARANCE */}
          {activeTab === 'appearance' && (
            <AppearanceManager currentUserRole={currentUserRole} />
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Security Configuration</h2>
                <p className="text-gray-400 text-sm">Manage your Firebase authentication credentials.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <EmailVerificationCard user={user} isEmailVerified={isEmailVerified} refreshUser={refreshUser} />

                <form onSubmit={handlePasswordUpdate} className="space-y-6">
                  <div className="bg-[#0a0f1c] border border-[#1e293b] p-6 rounded-2xl space-y-5">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#14f195]" aria-hidden="true" /> Update Password
                    </h3>

                    <InputField
                      label="CURRENT PASSWORD"
                      type="password"
                      name="currentPassword"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      isMonospace
                    />
                    <InputField
                      label="NEW PASSWORD"
                      type="password"
                      name="newPassword"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      isMonospace
                    />
                    <InputField
                      label="CONFIRM NEW PASSWORD"
                      type="password"
                      name="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      isMonospace
                    />

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={isUpdatingPassword || !currentPassword || !newPassword || !confirmPassword}
                        className="px-6 py-2.5 bg-[#1e293b] hover:bg-[#334155] text-white text-sm font-bold rounded-lg transition-all disabled:opacity-50 border border-[#334155]"
                      >
                        {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* DANGER ZONE */}
          {activeTab === 'danger' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Danger Zone</h2>
                <p className="text-gray-400 text-sm">Destructive and security-sensitive account operations.</p>
              </div>

              <div className="border border-red-500/20 bg-red-500/5 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-red-400 font-bold mb-1 flex items-center gap-2">
                      <LogOut className="w-5 h-5" aria-hidden="true" /> Sign Out
                    </h3>
                    <p className="text-gray-400 text-sm max-w-md">
                      Securely end your current admin session. You will need to re-authenticate with your credentials to access the AdminOS dashboard.
                    </p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-bold rounded-lg border border-red-500/20 transition-all shrink-0"
                  >
                    Sign Out Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditorOpen && (
      <ProfileEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        user={user}
        onSave={handleAccountSave}
        isSaving={isSavingAccount}
      />
      )}
    </div>
  );
};

export default AccountCenter;

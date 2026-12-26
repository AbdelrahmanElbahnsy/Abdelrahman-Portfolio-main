import { useState, useEffect, useMemo, useRef } from 'react';
import { useImageUpload } from '../../../cms/hooks/useImageUpload';
import { Edit2, X, Upload, Copy } from 'lucide-react';
import { InputField, ModalSectionHeader, CopyButton } from './shared';

// ─────────────────────────────────────────────────────────────────────────────
// EDIT PROFILE MODAL (renamed from "Edit Account")
// ─────────────────────────────────────────────────────────────────────────────

const ProfileEditorModal = ({ isOpen, onClose, user, onSave, isSaving }) => {
  const { uploadImage, isUploading, resetUploadState, uploadProgress } = useImageUpload();
  const fileInputRef = useRef(null);

  const [formData, setFormData]     = useState({ displayName: '', photoURL: '' });
  const [initialData, setInitialData] = useState({ displayName: '', photoURL: '' });
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      const pData = {
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
      };
      setFormData(pData);
      setInitialData(pData);
      setAvatarFile(null);
      resetUploadState();
    }
  }, [isOpen, user, resetUploadState]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isSaving && !isUploading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, isUploading, onClose]);

  const isDirty = useMemo(
    () => formData.displayName !== initialData.displayName || !!avatarFile,
    [formData, initialData, avatarFile]
  );

  const tempAvatar = useMemo(() => {
    if (avatarFile) return URL.createObjectURL(avatarFile);
    return formData.photoURL;
  }, [avatarFile, formData.photoURL]);

  useEffect(() => {
    return () => {
      if (avatarFile && tempAvatar && tempAvatar.startsWith('blob:')) {
        URL.revokeObjectURL(tempAvatar);
      }
    };
  }, [tempAvatar, avatarFile]);

  if (!isOpen) return null;

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setAvatarFile(e.target.files[0]);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isDirty) return;
    await onSave(formData, avatarFile, uploadImage);
  };
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSaving && !isUploading) onClose();
  };

  const isWorking = isSaving || isUploading;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit Profile"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
    >
      <div className="absolute inset-0 bg-[#030814]/80 backdrop-blur-sm" onClick={handleOverlayClick} />
      <div className="relative w-full max-w-[580px] max-h-[95vh] md:max-h-[90vh] bg-[#0d1321] border border-[#1e293b] rounded-[24px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Modal Header */}
        <div className="flex items-start justify-between p-6 border-b border-[#1e293b] bg-[#0d1321] shrink-0">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#14f195] mb-1 block">
              ADMIN PROFILE
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-gray-400" aria-hidden="true" />
              Edit Profile
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isWorking}
            aria-label="Close modal"
            className="p-2 -mr-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 scrollbar-thin scrollbar-thumb-[#1e293b] scrollbar-track-transparent">
          <form id="admin-profile-form" onSubmit={handleSubmit} className="space-y-4 max-w-3xl mx-auto">
            <ModalSectionHeader number="01" title="PROFILE IDENTITY" />

            <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 mb-2">
              {/* Avatar upload */}
              <div className="shrink-0 flex flex-col items-center gap-3">
                <label className="block text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest text-center">
                  Admin Avatar
                </label>
                <div className="relative w-28 h-28 rounded-2xl bg-[#1e293b] border border-[#334155] overflow-hidden group">
                  {tempAvatar ? (
                    <img src={tempAvatar} alt="Admin avatar preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-500 select-none">
                      {formData.displayName?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Upload new avatar"
                      className="p-2.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                    <span className="text-[10px] text-white/70 mt-1 font-mono">Upload</span>
                  </div>
                  {isUploading && (
                    <div className="absolute inset-0 bg-[#0d1321]/80 flex flex-col items-center justify-center">
                      <div className="text-[#14f195] text-xs font-mono font-bold mb-1">{uploadProgress}%</div>
                      <div className="w-2/3 h-1 bg-[#1e293b] rounded-full overflow-hidden">
                        <div className="h-full bg-[#14f195] transition-all" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" aria-hidden="true" />
                <p className="text-[10px] text-gray-500 font-mono text-center">Click avatar to change</p>
              </div>

              {/* Display name */}
              <div className="flex-grow flex flex-col justify-center space-y-5">
                <InputField
                  label="DISPLAY NAME"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleChange}
                  placeholder="e.g. Abdelrahman El-bahnsy"
                />
              </div>
            </div>

            <ModalSectionHeader number="02" title="ACCOUNT INFORMATION" />
            <div className="bg-[#030814]/60 border border-[#1e293b] rounded-xl p-4 space-y-3">
              <div>
                <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1">Auth Email</p>
                <p className="text-sm text-gray-300 font-mono break-all">{user.email}</p>
              </div>
              <div className="border-t border-[#1e293b] pt-3">
                <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1">Firebase UID</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm text-gray-300 font-mono break-all flex-1 min-w-0">{user.uid}</p>
                  <CopyButton text={user.uid} label="Copy UID" />
                </div>
              </div>
              <p className="text-xs text-gray-500 border-t border-[#1e293b] pt-3">
                To change your email address or password, use the <strong className="text-gray-400">Security</strong> tab.
              </p>
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#1e293b] bg-[#0d1321] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isWorking}
            className="px-5 py-2.5 text-sm font-bold text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-profile-form"
            disabled={!isDirty || isWorking}
            className="px-6 py-2.5 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] text-sm font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isWorking ? (
              <>
                <div className="w-4 h-4 border-2 border-[#0a0f1c]/30 border-t-[#0a0f1c] rounded-full animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export { ProfileEditorModal };

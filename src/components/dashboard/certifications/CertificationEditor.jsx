import React, { useState, useEffect, useMemo } from 'react';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { IconRenderer } from '../../ui/IconRenderer';
import { SectionHeader, InputField } from '../UI/FormFields';

// ─────────────────────────────────────────────────────────────────────────────
// EDITOR MODAL
// ─────────────────────────────────────────────────────────────────────────────
const CertificationEditor = ({ isOpen, onClose, certification, onSave, isSaving, nextOrderNumber }) => {
  // Parent mounts this editor only while open, so state initializes
  // from the certification prop (same pattern as SocialEditor).
  const defaultEmpty = { title: '', issuer: '', link: '', icon: '', order: '', date: '' };
  const [formData, setFormData] = useState(certification ? { ...certification } : defaultEmpty);
  const [initialData] = useState(certification ? { ...certification } : defaultEmpty);

  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  // Dirty state: check if form differs from initial
  // IMPORTANT: This useMemo MUST be called before any early return
  // to maintain consistent hook call order across renders.
  const isDirty = useMemo(() => {
    const keys = ['title', 'issuer', 'link', 'icon', 'order', 'date'];
    return keys.some(k => (formData[k] || '') !== (initialData[k] || ''));
  }, [formData, initialData]);

  // Determine if date field has a real value to show
  const hasDate = certification && certification.date && String(certification.date).trim() !== '';

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.title.trim()) {
      toast.error('Certificate title is required');
      return;
    }
    if (!formData.issuer || !formData.issuer.trim()) {
      toast.error('Issuing organization is required');
      return;
    }
    onSave(formData);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSaving) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-[#030814]/65 backdrop-blur-[1px] transition-opacity"
        onClick={handleOverlayClick}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-[680px] max-h-[90vh] md:max-h-[85vh] bg-[#0d1321] border border-[#1e293b] rounded-[20px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-[#1e293b] bg-[#0d1321] shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400 mb-1 block">
              {certification ? 'EDIT CERTIFICATION' : 'NEW CERTIFICATION'}
            </span>
            <span className="text-[11px] font-mono text-[#14f195]/60 mb-2 block">
              {certification
                ? `CERTIFICATION ${String(certification.order ?? '').toString().padStart(2, '0')}`
                : `CERTIFICATION ${String(nextOrderNumber ?? 0).toString().padStart(2, '0')}`
              }
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight truncate">
              {certification ? (
                <span className="truncate">{formData.title || certification.title}</span>
              ) : (
                formData.title?.trim() || 'Untitled Certification'
              )}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close editor"
            title="Close editor"
            className="p-2 -mr-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors shrink-0 ml-4"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 scrollbar-thin scrollbar-thumb-[#1e293b] scrollbar-track-transparent">
          <form id="certification-form" onSubmit={handleSubmit} className="space-y-2">

            <SectionHeader variant="line" number="01" title="IDENTITY" />
            <div className="space-y-5">
              <InputField variant="solid" variant="solid"
                id="certification-title"
                label="CERTIFICATION TITLE"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g. CCNA (Routing & Switching)"
              />
              <InputField variant="solid" variant="solid"
                id="certification-issuer"
                label="ISSUER / INSTRUCTOR"
                name="issuer"
                value={formData.issuer}
                onChange={handleChange}
                required
                placeholder="e.g. Instructor: Name or Organization"
              />
            </div>

            <SectionHeader variant="line" number="02" title="CREDENTIAL DETAILS" />
            <div className="space-y-5">
              <InputField variant="solid" variant="solid"
                id="certification-link"
                label="CREDENTIAL URL"
                name="link"
                value={formData.link}
                onChange={handleChange}
                type="url"
                placeholder="https://drive.google.com/..."
                helper="Link to the certificate document or verification page."
              />
              <div>
                <label htmlFor="certification-icon" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  <span>ICON CLASS</span>
                </label>
                <div className="flex gap-4">
                  <div className="flex-grow">
                    <input
                      id="certification-icon"
                      type="text"
                      name="icon"
                      value={formData.icon || ''}
                      onChange={handleChange}
                      className="w-full px-4 h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-lg focus:border-[#14f195] text-white outline-none transition-colors font-mono text-sm"
                      placeholder="e.g. SiDocker, fas fa-network-wired"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Supported formats: React Icons (e.g., SiAzuredevops, FaGithub, MdCloud) or Font Awesome (e.g., fas fa-code, fab fa-docker).
                    </p>
                  </div>
                  <div className="shrink-0">
                    <div className="w-[48px] h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-lg flex items-center justify-center text-xl text-[#14f195]">
                      <IconRenderer icon={formData.icon} showErrorState={true} fallbackIcon="fas fa-certificate" className="text-xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <SectionHeader variant="line" number="03" title="DISPLAY" />
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField variant="solid" variant="solid"
                  id="certification-order"
                  label="DISPLAY ORDER"
                  name="order"
                  value={formData.order}
                  onChange={handleChange}
                  type="number"
                  isMonospace
                  placeholder="0"
                  helper="Controls position in the public carousel."
                />
                {/* Only show Date field if editing an existing cert that already has a date value,
                    or when creating new (empty, user can optionally fill) */}
                {(hasDate || !certification) && (
                  <InputField variant="solid" variant="solid"
                    id="certification-date"
                    label="ISSUE DATE"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    placeholder="e.g. 2024-01"
                    helper="Optional. Only fill if you have a real date."
                  />
                )}
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#1e293b] bg-[#0d1321] shrink-0 flex items-center justify-end gap-3 rounded-b-[20px]">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-lg font-bold text-gray-400 hover:bg-[#1e293b] hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="certification-form"
            disabled={isSaving || (certification && !isDirty)}
            className="bg-[#14f195] text-[#0a0f1c] px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-[#10d482] transition-colors disabled:opacity-50 shadow-sm"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : certification ? (
              'Save Changes'
            ) : (
              'Publish Certification'
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export { CertificationEditor };

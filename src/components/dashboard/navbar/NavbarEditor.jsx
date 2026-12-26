import React, { useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader, InputField } from '../UI/FormFields';

// ─────────────────────────────────────────────────────────────────────────────
// EDITOR MODAL
// ─────────────────────────────────────────────────────────────────────────────
const NavbarEditor = ({ isOpen, onClose, navItem, onSave, isSaving, nextOrderNumber }) => {
  // Parent mounts this editor only while open, so state initializes
  // from the navItem prop (same pattern as SocialEditor).
  const defaultEmpty = { label: '', href: '', order: '' };
  const [formData, setFormData] = useState(navItem ? { ...navItem } : defaultEmpty);
  const [initialData] = useState(navItem ? { ...navItem } : defaultEmpty);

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
  // MUST BE ABOVE EARLY RETURN TO PREVENT HOOK ERRORS
  const isDirty = useMemo(() => {
    const keys = ['label', 'href', 'order'];
    return keys.some(k => (formData[k] || '') !== (initialData[k] || ''));
  }, [formData, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.label || !formData.label.trim()) {
      toast.error('Label is required');
      return;
    }
    if (!formData.href || !formData.href.trim()) {
      toast.error('Destination path/URL is required');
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
              {navItem ? 'EDIT NAVIGATION LINK' : 'NEW NAVIGATION LINK'}
            </span>
            <span className="text-[11px] font-mono text-[#14f195]/60 mb-2 block">
              {navItem
                ? `NAVIGATION ${String(navItem.order ?? '').toString().padStart(2, '0')}`
                : `NAVIGATION ${String(nextOrderNumber ?? 0).toString().padStart(2, '0')}`
              }
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight truncate">
              {navItem ? (
                <span className="truncate">{formData.label || navItem.label}</span>
              ) : (
                formData.label?.trim() || 'Untitled Navigation Link'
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
          <form id="navbar-form" onSubmit={handleSubmit} className="space-y-2">

            <SectionHeader number="01" title="IDENTITY" />
            <div className="space-y-5">
              <InputField
                label="LINK LABEL"
                name="label"
                value={formData.label}
                onChange={handleChange}
                required
                placeholder="e.g. Home, Projects, Contact"
                helper="The display text shown in the navigation bar."
              />
            </div>

            <SectionHeader number="02" title="DESTINATION" />
            <div className="space-y-5">
              <InputField
                label="TARGET HREF"
                name="href"
                value={formData.href}
                onChange={handleChange}
                required
                isMonospace
                placeholder="e.g. #projects or /about"
                helper="The destination anchor ID or URL."
              />
            </div>

            <SectionHeader number="03" title="DISPLAY" />
            <div className="space-y-5">
              <InputField
                label="DISPLAY ORDER"
                name="order"
                value={formData.order}
                onChange={handleChange}
                type="number"
                isMonospace
                placeholder="0"
                helper="Controls the left-to-right (or top-to-bottom) ordering."
              />
            </div>
            
          </form>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#1e293b] bg-[#0d1321] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-5 py-2.5 text-sm font-bold text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="navbar-form"
            disabled={isSaving || (!isDirty && !!navItem)}
            className="px-6 py-2.5 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] text-sm font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-[#0a0f1c]/30 border-t-[#0a0f1c] rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>{navItem ? 'Save Changes' : 'Publish Link'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export { NavbarEditor };

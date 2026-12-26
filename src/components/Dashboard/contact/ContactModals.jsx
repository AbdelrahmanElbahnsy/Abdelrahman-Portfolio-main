import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

// Extracted from ContactManager (2026-12-26): these were components defined
// inside the manager, so they remounted on every parent render.
const generateId = () => Math.random().toString(36).substring(2, 11);

const EMAIL_LABELS = ['Personal', 'Work', 'Business', 'Other'];
const PHONE_LABELS = ['Mobile', 'WhatsApp', 'Work', 'Personal', 'Other'];
const LOCATION_LABELS = ['Home', 'Office', 'Current Location', 'Other'];

// === EDITOR MODAL COMPONENT ===
const EditorModal = ({ editorState, localData, onClose, onSaveList }) => {
  const { type, mode, item } = editorState;

  // Hook must run unconditionally (before the closed-state return below).
  const [form, setForm] = useState(item || {
    id: generateId(),
    value: '',
    label: type === 'emails' ? 'Personal' : type === 'phones' ? 'Mobile' : 'Home',
    isPrimary: (localData[type]?.length ?? 0) === 0 // Auto set primary if it's the first item
  });

  if (!editorState.isOpen) return null;

  const isEmail = type === 'emails';
  const isPhone = type === 'phones';
  const title = `${mode === 'add' ? 'NEW' : 'EDIT'} ${isEmail ? 'EMAIL' : isPhone ? 'PHONE' : 'LOCATION'}`;
  const options = isEmail ? EMAIL_LABELS : isPhone ? PHONE_LABELS : LOCATION_LABELS;

  const handleFormSubmit = () => {
    if (!form.value.trim()) {
      toast.error(`${isEmail ? 'Email' : isPhone ? 'Phone' : 'Location'} is required.`);
      return;
    }
    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    const nextForm = { ...form };
    let list = [...localData[type]];

    // Handle primary exclusivity
    if (nextForm.isPrimary) {
      list = list.map(i => ({ ...i, isPrimary: false }));
    } else if (list.length === 0 || (mode === 'edit' && list.length === 1)) {
      nextForm.isPrimary = true; // Force primary if it's the only item
    } else if (mode === 'edit' && item.isPrimary && !nextForm.isPrimary) {
      // User is demoting the primary item. Try to promote another one.
      const otherIndex = list.findIndex(i => i.id !== item.id);
      if (otherIndex !== -1) {
        list[otherIndex] = { ...list[otherIndex], isPrimary: true };
      } else {
        nextForm.isPrimary = true; // Prevent demoting if no other items
      }
    }

    if (mode === 'add') {
      list.push(nextForm);
    } else {
      const idx = list.findIndex(i => i.id === nextForm.id);
      if (idx !== -1) list[idx] = nextForm;
    }

    onSaveList(type, list);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030814]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#131b2c] border border-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="px-6 py-5 border-b border-[#1e293b] flex justify-between items-center">
          <h3 className="text-[#14f195] font-mono text-sm uppercase tracking-widest font-bold">
            {title}
          </h3>
          <button onClick={() => onClose()} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              {isEmail ? 'Email Address' : isPhone ? 'Phone Number' : 'Location / Address'}
            </label>
            <input 
              type={isEmail ? 'email' : isPhone ? 'tel' : 'text'}
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder={isEmail ? 'hello@example.com' : isPhone ? '+1 (555) 000-0000' : 'City, Country'}
              className="w-full px-4 h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-xl focus:border-[#14f195] text-white outline-none transition-colors"
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Label
            </label>
            <select 
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="w-full px-4 h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-xl focus:border-[#14f195] text-white outline-none transition-colors appearance-none cursor-pointer"
            >
              {options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          
          <label className="flex items-center gap-3 cursor-pointer group mt-2">
            <div className="relative">
              <input 
                type="checkbox" 
                checked={form.isPrimary}
                onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
                className="sr-only"
              />
              <div className={`w-10 h-6 rounded-full transition-colors ${form.isPrimary ? 'bg-[#14f195]' : 'bg-[#1e293b]'}`}></div>
              <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform ${form.isPrimary ? 'left-5' : 'left-1'}`}></div>
            </div>
            <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
              Set as Primary
            </span>
          </label>
        </div>
        
        <div className="px-6 py-4 bg-[#0a0f1c] border-t border-[#1e293b] flex justify-end gap-3">
          <button 
            onClick={() => onClose()}
            className="px-5 py-2.5 rounded-lg font-medium text-gray-400 hover:text-white hover:bg-[#1e293b] transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleFormSubmit}
            className="px-5 py-2.5 bg-[#14f195] text-[#0a0f1c] rounded-lg font-bold hover:bg-[#10d482] transition-colors"
          >
            Save {isEmail ? 'Email' : isPhone ? 'Phone' : 'Location'}
          </button>
        </div>
      </div>
    </div>
  );
};

// === DELETE CONFIRMATION MODAL ===
const DeleteModal = ({ deleteModal, localData, onCancel, onConfirm }) => {
  if (!deleteModal.isOpen) return null;
  const { type, id } = deleteModal;
  const item = localData[type].find(i => i.id === id);
  if (!item) return null;
  
  const isEmail = type === 'emails';
  const isPhone = type === 'phones';
  const typeLabel = isEmail ? 'Email' : isPhone ? 'Phone' : 'Location';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030814]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#131b2c] border border-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Delete {typeLabel}?</h2>
          <p className="text-gray-400 mb-4">
            Are you sure you want to remove <strong className="text-white">{item.value}</strong>? This action cannot be undone.
          </p>
          {item.isPrimary && localData[type].length > 1 && (
            <p className="text-amber-500 text-sm mb-4 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
              This is your primary {typeLabel.toLowerCase()}. Another item will automatically be set as primary.
            </p>
          )}
        </div>
        <div className="px-6 py-4 bg-[#0a0f1c] border-t border-[#1e293b] flex justify-end gap-3">
          <button 
            onClick={() => onCancel()}
            className="px-5 py-2.5 rounded-lg font-medium text-gray-400 hover:text-white hover:bg-[#1e293b] transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="px-5 py-2.5 bg-red-500/10 text-red-500 rounded-lg font-bold hover:bg-red-500 hover:text-white transition-colors"
          >
            Delete {typeLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export { EditorModal, DeleteModal };

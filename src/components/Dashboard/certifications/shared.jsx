import { Loader2, AlertTriangle } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// DELETE CONFIRMATION DIALOG
// ─────────────────────────────────────────────────────────────────────────────
const DeleteDialog = ({ certification, isDeleting, onCancel, onConfirm }) => {
  if (!certification) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#030814]/80 animate-in fade-in">
      <div className="bg-[#0f1829] border border-[#1a2440] rounded-2xl w-full max-w-[380px] shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <span className="font-mono text-[10px] text-red-500/70 uppercase tracking-[0.2em] mb-2 block">
          DELETE CERTIFICATION
        </span>
        <p className="text-gray-400 text-[13px] leading-relaxed mb-1">Are you sure you want to remove:</p>
        <p className="text-white font-bold text-sm mb-1 px-4 break-words">&ldquo;{certification.title}&rdquo;</p>
        <p className="text-gray-700 text-[11px] mb-5">This action cannot be undone.</p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-lg text-gray-400 font-bold text-sm hover:text-white hover:bg-[#1a2440] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 flex justify-center items-center px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm hover:bg-red-500 hover:text-white hover:border-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete Certification'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// EDITOR SECTION HEADER
// ─────────────────────────────────────────────────────────────────────────────
const SectionHeader = ({ number, title }) => (
  <div className="flex items-center gap-3 mb-5 mt-8 first:mt-0">
    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{number} / {title}</span>
    <div className="h-px bg-[#1e293b] flex-grow"></div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// INPUT FIELD
// ─────────────────────────────────────────────────────────────────────────────
const InputField = ({ id, label, name, value, onChange, required, placeholder, helper, isMonospace, type = 'text' }) => (
  <div className="w-full">
    <label htmlFor={id} className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
      <span>{label} {required && <span className="text-[#14f195]">*</span>}</span>
    </label>
    <input
      id={id}
      type={type}
      name={name}
      value={value || ''}
      onChange={onChange}
      className={`w-full px-4 h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-lg focus:border-[#14f195] text-white outline-none transition-colors ${isMonospace ? 'font-mono text-sm' : ''}`}
      required={required}
      placeholder={placeholder}
    />
    {helper && <p className="text-xs text-gray-500 mt-2">{helper}</p>}
  </div>
);

export { DeleteDialog, SectionHeader, InputField };

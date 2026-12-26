import { Loader2, AlertTriangle, FolderOpen } from 'lucide-react';

const ThumbnailPlaceholder = ({ size = 'sm' }) => {
  if (size === 'sm') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0a0f1c]">
        <FolderOpen className="w-5 h-5 text-gray-700 mb-0.5" />
        <span className="font-mono text-[10px] text-gray-700 uppercase tracking-widest leading-tight text-center">
          NO IMAGE
        </span>
      </div>
    );
  }
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0a0f1c]">
      <div className="flex flex-col items-center gap-2">
        <div className="grid grid-cols-4 gap-[3px] opacity-[0.07]">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="w-4 h-4 border border-gray-400 rounded-[1px]" />
          ))}
        </div>
        <span className="font-mono text-[10px] text-gray-700 uppercase tracking-[0.18em]">PROJECT</span>
        <span className="font-mono text-[10px] text-gray-800 uppercase tracking-[0.12em] -mt-1.5">PREVIEW</span>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// STATUS BADGE
// ─────────────────────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const isPublished = status === 'published';
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono font-bold uppercase tracking-widest rounded border text-[10px] px-2 py-0.5 whitespace-nowrap ${
      isPublished
        ? 'bg-[#14f195]/10 text-[#14f195] border-[#14f195]/20'
        : 'bg-amber-400/10 text-amber-400 border-amber-400/20'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isPublished ? 'bg-[#14f195]' : 'bg-amber-400'}`} />
      {status}
    </span>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TECH CHIPS (display-only, used in list/grid)
// ─────────────────────────────────────────────────────────────────────────────
const TechChips = ({ tags, maxVisible = 4 }) => {
  const visible = tags.slice(0, maxVisible);
  const overflow = tags.length - maxVisible;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {visible.map((t, i) => (
        <span
          key={i}
          className="text-[10px] font-mono text-gray-500 bg-[#131b2c] border border-[#1e293b] px-1.5 py-0.5 rounded leading-none uppercase tracking-wider"
        >
          {t}
        </span>
      ))}
      {overflow > 0 && (
        <span className="text-[10px] font-mono text-gray-700 px-0.5 leading-none">+{overflow}</span>
      )}
    </div>
  );
};
// ── Drawer helpers ─────────────────────────────────────────────────────────────
const DSL = ({ n, label }) => (
  <div className="flex items-center gap-3 mb-3">
    {n && <span className="font-mono text-[10px] font-bold text-[#14f195]">{n} /</span>}
    <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#8b9bb4]">{label}</span>
    <span className="flex-1 h-[1px] bg-[#1e2d42]" />
  </div>
);

const DFL = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8b9bb4] mb-1.5">
    {children}
  </label>
);

// ─────────────────────────────────────────────────────────────────────────────
// DELETE DIALOG
// ─────────────────────────────────────────────────────────────────────────────
const DeleteDialog = ({ item, isDeleting, onCancel, onConfirm }) => {
  if (!item) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#030814]/80 animate-in fade-in">
      <div className="bg-[#0f1829] border border-[#1a2440] rounded-2xl w-full max-w-[340px] shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <span className="font-mono text-[10px] text-red-500/70 uppercase tracking-[0.2em] mb-2 block">
          DELETE PROJECT?
        </span>
        <p className="text-gray-400 text-[13px] leading-relaxed mb-1">Permanently delete:</p>
        <p className="text-white font-bold text-sm mb-1 truncate px-4">{item.title}</p>
        <p className="text-gray-700 text-[11px] mb-5">This action cannot be undone.</p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 rounded-lg text-gray-400 font-bold text-sm hover:text-white hover:bg-[#1a2440] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 flex justify-center items-center rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm hover:bg-red-500 hover:text-white hover:border-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};
// ── Page-level stat helpers ───────────────────────────────────────────────────
const Stat = ({ value, label, color }) => (
  <div className="flex items-baseline gap-2">
    <span className={`text-2xl font-black leading-none ${color}`}>{value}</span>
    <span className="text-gray-600 font-mono text-[10px] uppercase tracking-widest">{label}</span>
  </div>
);
const Divider = ({ className = '' }) => (
  <div className={`w-px h-5 bg-[#1a2440] ${className}`} />
);

export { ThumbnailPlaceholder, StatusBadge, TechChips, DSL, DFL, DeleteDialog, Stat, Divider };

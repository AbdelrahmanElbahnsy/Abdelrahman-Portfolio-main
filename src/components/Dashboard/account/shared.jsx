import { useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const InputField = ({ label, name, value, onChange, type = 'text', placeholder, helper, isMonospace }) => (
  <div className="w-full">
    <label className="block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-[#030814]/50 border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#14f195]/50 focus:ring-1 focus:ring-[#14f195]/50 transition-all ${isMonospace ? 'font-mono text-sm' : ''}`}
    />
    {helper && <p className="text-xs text-gray-500 mt-2">{helper}</p>}
  </div>
);

const ModalSectionHeader = ({ number, title }) => (
  <div className="flex items-center gap-3 mt-8 mb-4 border-b border-[#1e293b] pb-2">
    <span className="text-[10px] font-mono font-bold text-[#14f195]/80 uppercase tracking-widest">{number} /</span>
    <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest">{title}</h3>
  </div>
);

/** A compact meta-info row inside a section card */
const InfoRow = ({ icon: Icon, label, value, mono = false }) => (
  <div className="flex items-start gap-3 py-3 border-b border-[#1e293b]/60 last:border-0">
    <div className="w-8 h-8 rounded-lg bg-[#1e293b] flex items-center justify-center shrink-0 mt-0.5">
      <Icon className="w-4 h-4 text-gray-400" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-0.5">{label}</p>
      <p className={`text-sm text-white font-medium break-words ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  </div>
);

/** Section wrapper with consistent heading style */
const PageSection = ({ title, subtitle, children, className = '' }) => (
  <section className={`space-y-4 ${className}`}>
    <div className="flex items-baseline gap-3">
      <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
      {subtitle && <p className="text-xs text-gray-500 font-mono hidden sm:block">{subtitle}</p>}
    </div>
    {children}
  </section>
);

// ─────────────────────────────────────────────────────────────────────────────
// COPY-TO-CLIPBOARD BUTTON
// ─────────────────────────────────────────────────────────────────────────────

const CopyButton = ({ text, label = 'Copy' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold
        border transition-all duration-200 shrink-0
        ${copied
          ? 'bg-[#14f195]/10 text-[#14f195] border-[#14f195]/30'
          : 'bg-[#1e293b] text-gray-400 border-[#334155] hover:text-white hover:border-gray-500'
        }
      `}
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied' : label}
    </button>
  );
};

export { InputField, ModalSectionHeader, InfoRow, PageSection, CopyButton };

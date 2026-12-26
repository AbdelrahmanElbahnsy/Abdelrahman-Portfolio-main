import { useState } from 'react';
import { CheckCircle2, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const CopyButton = ({ text, label = 'Copy' }) => {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast.error('Failed to copy'); }
  };
  return (
    <button onClick={handle} aria-label={`Copy ${label}`}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-bold border transition-all shrink-0 ${
        copied ? 'bg-[#14f195]/10 text-[#14f195] border-[#14f195]/30' : 'bg-[#1e293b] text-gray-400 border-[#334155] hover:text-white'
      }`}>
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied' : label}
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// USER AVATAR
// ─────────────────────────────────────────────────────────────────────────────

const UserAvatar = ({ user, size = 'md' }) => {
  const sizes = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-sm', lg: 'w-16 h-16 text-2xl', xl: 'w-24 h-24 text-4xl' };
  return (
    <div className={`relative shrink-0 rounded-xl bg-[#1e293b] border border-[#334155] overflow-hidden flex items-center justify-center ${sizes[size]}`}>
      {user.photoURL
        ? <img src={user.photoURL} alt={user.displayName || user.email} className="w-full h-full object-cover" />
        : <span className="font-bold text-gray-300 font-mono select-none">{(user.displayName || user.email || '?')[0].toUpperCase()}</span>
      }
      {user.emailVerified && (
        <div className="absolute -bottom-1 -right-1 bg-[#0a0f1c] rounded-full p-0.5 border border-[#1e293b]">
          <CheckCircle2 className="w-3 h-3 text-[#14f195]" />
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SKELETON LOADER
// ─────────────────────────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <div className="animate-pulse flex flex-col gap-4 p-6">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-center gap-4 py-3 border-b border-[#1e293b]/50">
        <div className="w-10 h-10 rounded-xl bg-[#1e293b] shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-[#1e293b] rounded w-1/4" />
          <div className="h-3 bg-[#1e293b] rounded w-1/3" />
        </div>
        <div className="w-16 h-5 bg-[#1e293b] rounded-full hidden md:block" />
        <div className="w-14 h-5 bg-[#1e293b] rounded-full hidden md:block" />
        <div className="w-20 h-8 bg-[#1e293b] rounded-lg shrink-0" />
      </div>
    ))}
  </div>
);

export { CopyButton, UserAvatar, TableSkeleton };

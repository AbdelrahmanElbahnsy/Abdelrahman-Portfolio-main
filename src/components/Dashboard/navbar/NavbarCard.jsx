import { Edit2, Trash2, ArrowUp, ArrowDown, Link2 } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// NAVBAR CARD (Grid View)
// ─────────────────────────────────────────────────────────────────────────────
const NavbarCard = ({ navItem, onEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) => {
  const orderDisplay = navItem.order !== undefined && navItem.order !== null && navItem.order !== ''
    ? String(navItem.order).padStart(2, '0')
    : '—';

  return (
    <div className="bg-[#0f172a] rounded-[16px] border border-[#1e293b] p-6 shadow-sm hover:shadow-xl hover:border-[#334155] transition-all duration-300 flex flex-col h-full group relative overflow-hidden hover:-translate-y-0.5">

      {/* Top Header: Order */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#14f195]/80">
          {orderDisplay} / NAV
        </span>
        <div className="w-8 h-8 rounded-full bg-[#1e293b]/50 border border-[#1e293b] flex items-center justify-center text-gray-400">
          <Link2 className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-white tracking-tight leading-snug break-words">
            {navItem.label || 'Untitled Link'}
          </h3>
        </div>

        {/* Technical Target class indicator */}
        <div className="mb-4">
          <span className="text-[11px] font-mono text-gray-400 bg-[#1e293b]/50 px-2.5 py-1.5 rounded border border-[#1e293b] truncate inline-block max-w-full">
            Target: <span className="text-white">{navItem.href || '—'}</span>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 mt-auto border-t border-[#1e293b] flex items-center justify-between opacity-70 group-hover:opacity-100 transition-opacity">
        <div className="flex gap-1.5">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            aria-label="Move Up"
            title="Move Up"
            className="p-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            aria-label="Move Down"
            title="Move Down"
            className="p-2 text-gray-400 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1.5">
          <button
            onClick={() => onEdit(navItem)}
            aria-label="Edit Link"
            title="Edit Link"
            className="p-2 text-blue-400/80 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(navItem)}
            aria-label="Delete Link"
            title="Delete Link"
            className="p-2 text-red-400/80 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export { NavbarCard };

import { Edit2, Trash2, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// SOCIAL CARD (Grid View)
// ─────────────────────────────────────────────────────────────────────────────
const SocialCard = ({ social, onEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) => {
  const hasUrl = social.url && String(social.url).trim().length > 0;
  const orderDisplay = social.order !== undefined && social.order !== null && social.order !== ''
    ? String(social.order).padStart(2, '0')
    : '—';

  return (
    <div className="bg-[#0f172a] rounded-[16px] border border-[#1e293b] p-6 shadow-sm hover:shadow-xl hover:border-[#334155] transition-all duration-300 flex flex-col h-full group relative overflow-hidden hover:-translate-y-0.5">

      {/* Top Header: Order & Icon */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#14f195]/80">
          {orderDisplay} / LINK
        </span>
        {social.icon && (
          <div className="w-8 h-8 rounded-full bg-[#1e293b]/50 border border-[#1e293b] flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
            <i className={`${social.icon} text-sm`}></i>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-white tracking-tight leading-snug break-words">
            {social.platform || 'Untitled Link'}
          </h3>
        </div>

        {/* Technical Icon class indicator */}
        {social.icon && (
          <div className="mb-4">
            <span className="text-[10px] font-mono text-gray-600 bg-[#1e293b]/50 px-2 py-1 rounded border border-[#1e293b] truncate inline-block max-w-full">
              {social.icon}
            </span>
          </div>
        )}

        {/* Connection Action */}
        {hasUrl && (
          <div className="mt-auto mb-4">
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[12px] font-bold text-[#14f195]/80 hover:text-[#14f195] uppercase tracking-wider transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              Open Profile
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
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
            onClick={() => onEdit(social)}
            aria-label="Edit Social Link"
            title="Edit Social Link"
            className="p-2 text-blue-400/80 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(social)}
            aria-label="Delete Social Link"
            title="Delete Social Link"
            className="p-2 text-red-400/80 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export { SocialCard };

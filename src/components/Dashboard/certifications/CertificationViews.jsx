import { Edit2, Trash2, ExternalLink, Grid, ArrowUp, ArrowDown } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATION CARD (Grid View)
// ─────────────────────────────────────────────────────────────────────────────
const CertificationCard = ({ certification, onEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) => {
  const hasLink = certification.link && String(certification.link).trim().length > 0;
  const orderDisplay = certification.order !== undefined && certification.order !== null && certification.order !== ''
    ? String(certification.order).padStart(2, '0')
    : '—';

  return (
    <div className="bg-[#0f172a] rounded-[16px] border border-[#1e293b] p-6 shadow-sm hover:shadow-xl hover:border-[#334155] transition-all duration-300 flex flex-col h-full group relative overflow-hidden hover:-translate-y-0.5">

      {/* Order badge */}
      <div className="mb-4">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#14f195]/80">
          {orderDisplay} / CERT
        </span>
      </div>

      {/* Content */}
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-white mb-2 tracking-tight leading-snug break-words">
            {certification.title || 'Untitled Certification'}
          </h3>
          <p className="text-sm text-gray-400 font-medium">
            {certification.issuer || 'Unknown issuer'}
          </p>
        </div>

        {/* Credential link button */}
        {hasLink && (
          <div className="mt-auto mb-4">
            <a
              href={certification.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[12px] font-bold text-[#14f195]/80 hover:text-[#14f195] uppercase tracking-wider transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              View Credential
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {/* Icon class indicator */}
        {certification.icon && (
          <div className="mb-2">
            <span className="text-[10px] font-mono text-gray-600 bg-[#1e293b]/50 px-2 py-1 rounded border border-[#1e293b]">
              {certification.icon}
            </span>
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
            onClick={() => onEdit(certification)}
            aria-label="Edit Certification"
            title="Edit Certification"
            className="p-2 text-blue-400/80 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(certification)}
            aria-label="Delete Certification"
            title="Delete Certification"
            className="p-2 text-red-400/80 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};


// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATION ROW (List View)
// ─────────────────────────────────────────────────────────────────────────────
const CertificationRow = ({ certification, onEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) => {
  const hasLink = certification.link && String(certification.link).trim().length > 0;
  const orderDisplay = certification.order !== undefined && certification.order !== null && certification.order !== ''
    ? String(certification.order).padStart(2, '0')
    : '—';

  return (
    <div className="group bg-[#0f172a] border border-[#1e293b] rounded-xl hover:border-[#14f195]/30 transition-all duration-200 relative overflow-hidden">
      {/* Green left accent on hover */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#14f195] opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-l-xl"></div>

      <div className="flex items-center gap-4 px-5 py-4">
        {/* Order */}
        <span className="text-[11px] font-mono font-bold text-[#14f195]/60 w-8 shrink-0 text-center">
          {orderDisplay}
        </span>

        {/* Title & Issuer */}
        <div className="flex-grow min-w-0">
          <h4 className="text-sm font-bold text-white truncate mb-0.5">
            {certification.title || 'Untitled'}
          </h4>
          <p className="text-xs text-gray-500 truncate">
            {certification.issuer || '—'}
          </p>
        </div>

        {/* Credential link */}
        <div className="hidden md:flex items-center w-[180px] shrink-0">
          {hasLink ? (
            <a
              href={certification.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-blue-400/70 hover:text-blue-400 truncate flex items-center gap-1.5 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span className="truncate">View Credential</span>
            </a>
          ) : (
            <span className="text-[11px] text-gray-600 font-mono">No link</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onMoveUp()}
            disabled={isFirst}
            aria-label="Move Up"
            title="Move Up"
            className="p-1.5 text-gray-500 hover:text-white hover:bg-[#1e293b] rounded-md transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onMoveDown()}
            disabled={isLast}
            aria-label="Move Down"
            title="Move Down"
            className="p-1.5 text-gray-500 hover:text-white hover:bg-[#1e293b] rounded-md transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-5 bg-[#1e293b] mx-1"></div>
          <button
            onClick={() => onEdit(certification)}
            aria-label="Edit"
            title="Edit"
            className="p-1.5 text-blue-400/70 hover:text-blue-400 hover:bg-blue-400/10 rounded-md transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(certification)}
            aria-label="Delete"
            title="Delete"
            className="p-1.5 text-red-400/70 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export { CertificationCard, CertificationRow };

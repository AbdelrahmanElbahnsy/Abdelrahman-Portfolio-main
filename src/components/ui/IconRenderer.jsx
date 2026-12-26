import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { resolveIcon } from './iconRegistry';

// ─────────────────────────────────────────────────────────────────────────────
// ICON RENDERER COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export const IconRenderer = ({ 
  icon, 
  className = '', 
  fallbackIcon = 'fas fa-certificate',
  showErrorState = false 
}) => {
  const resolved = resolveIcon(icon);

  if (resolved.type === 'empty') {
    return <i className={`${fallbackIcon} ${className}`} title="Empty Icon (Fallback)"></i>;
  }

  if (resolved.type === 'react-icon') {
    const Component = resolved.component;
    return <Component className={className} />;
  }

  if (resolved.type === 'font-awesome') {
    return <i className={`${resolved.class} ${className}`}></i>;
  }

  // Invalid Icon State
  if (showErrorState) {
    return (
      <div className="flex items-center gap-1.5 text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-md text-xs font-mono max-w-full overflow-hidden shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">Icon not found</span>
      </div>
    );
  }

  // Public Fallback for invalid icon
  return <i className={`${fallbackIcon} ${className}`} title={`Invalid icon: ${resolved.raw}`}></i>;
};

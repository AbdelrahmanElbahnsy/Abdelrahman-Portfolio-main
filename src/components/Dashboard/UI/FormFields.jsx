// ─────────────────────────────────────────────────────────────────────────────
// SHARED ADMIN FORM FIELDS
// Extracted 2026-12-26 from the per-manager copies (Socials, Navbar,
// Certifications, Account, Settings, ExperienceEditor). Two visual variants
// existed in the wild and are preserved exactly:
//   variant="bordered" / "translucent" — Socials/Navbar/Account/Settings
//   variant="line" / "solid"           — Certifications/ExperienceEditor
// ─────────────────────────────────────────────────────────────────────────────

const SectionHeader = ({ number, title, variant = 'bordered' }) => {
  if (variant === 'line') {
    return (
      <div className="flex items-center gap-3 mb-5 mt-8 first:mt-0">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{number} / {title}</span>
        <div className="h-px bg-[#1e293b] flex-grow"></div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 mt-8 mb-4 border-b border-[#1e293b] pb-2">
      <span className="text-[10px] font-mono font-bold text-[#14f195]/80 uppercase tracking-widest">{number} /</span>
      <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest">{title}</h3>
    </div>
  );
};

const InputField = ({
  id, label, name, value, onChange, required, placeholder, helper,
  isMonospace, type = 'text', maxLength, disabled, variant = 'translucent',
}) => {
  const isSolid = variant === 'solid';
  const labelClass = isSolid
    ? `block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2${maxLength && type === 'textarea' ? ' flex justify-between' : ''}`
    : 'block text-[11px] font-mono font-bold text-gray-400 mb-2 uppercase tracking-widest';
  const fieldClass = isSolid
    ? (type === 'textarea'
      ? 'w-full px-4 py-3 bg-[#0a0f1c] border border-[#1e293b] rounded-lg focus:border-[#14f195] text-white outline-none transition-colors min-h-[140px] resize-y'
      : `w-full px-4 h-[48px] bg-[#0a0f1c] border border-[#1e293b] rounded-lg focus:border-[#14f195] text-white outline-none transition-colors ${isMonospace ? 'font-mono text-sm' : ''}`)
    : `w-full bg-[#030814]/50 border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#14f195]/50 focus:ring-1 focus:ring-[#14f195]/50 transition-all${type === 'textarea' ? ' resize-none' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${isMonospace ? 'font-mono text-sm' : ''}`;

  return (
    <div className="w-full">
      <label htmlFor={id} className={labelClass}>
        {isSolid ? (
          <>
            <span>{label} {required && <span className="text-[#14f195]">*</span>}</span>
            {maxLength && type === 'textarea' && (
              <span className="text-gray-600 font-normal">
                {(value || '').length} / {maxLength}
              </span>
            )}
          </>
        ) : (
          <>{label} {required && <span className="text-[#14f195]">*</span>}</>
        )}
      </label>
      {type === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          maxLength={maxLength}
          rows={isSolid ? undefined : 3}
          disabled={disabled}
          className={fieldClass}
          required={required}
          placeholder={placeholder}
        />
      ) : (
        <input
          id={id}
          type={type}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          maxLength={maxLength}
          disabled={disabled}
          className={fieldClass}
          required={required}
          placeholder={placeholder}
        />
      )}
      {helper && <p className="text-xs text-gray-500 mt-2">{helper}</p>}
    </div>
  );
};

/** Section wrapper with consistent heading style (Account/Settings) */
const PageSection = ({ title, subtitle, children, className = '' }) => (
  <section className={`space-y-4 ${className}`}>
    <div className="flex items-baseline gap-3">
      <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
      {subtitle && <p className="text-xs text-gray-500 font-mono hidden sm:block">{subtitle}</p>}
    </div>
    {children}
  </section>
);

export { SectionHeader, InputField, PageSection };

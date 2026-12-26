import { useState, useMemo } from 'react';
import MediaPicker from '../../../cms/components/MediaPicker';
import { parseTechnologiesInput } from '../../../utils/projectTechnologies';
import { ExternalLink, GitBranch, X, Loader2, Check, FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { DSL, DFL } from './shared';
import { hasValidLink, getGithubLink, getLiveLink, getProjectTags } from './projectUtils';

// ─────────────────────────────────────────────────────────────────────────────
// EDITOR DRAWER  — IDE-style panel
// ─────────────────────────────────────────────────────────────────────────────
const EditorDrawer = ({ isOpen, item, projectIndex, projectCount, onClose, onSave }) => {
  const isEditing   = !!item;
  const initialData = item || {};
  const initialGithub = getGithubLink(initialData);
  const initialLive   = getLiveLink(initialData);

  // ── Form state ──────────────────────────────────────────────────────────
  const [title,       setTitle]       = useState(initialData.title || '');
  const [description, setDescription] = useState(initialData.description || '');
  const [github,      setGithub]      = useState(initialGithub);
  const [live,        setLive]        = useState(initialLive);
  const [status,      setStatus]      = useState(initialData.derivedStatus || 'draft');
  const [techTags,    setTechTags]    = useState(isEditing ? getProjectTags(initialData) : []);
  const [techInput,   setTechInput]   = useState('');
  const [imageUrl,    setImageUrl]    = useState(initialData.image || '');
  const [isSaving,    setIsSaving]    = useState(false);
  const [isSuccess,   setIsSuccess]   = useState(false);

  const projectNumber   = String(isEditing ? projectIndex + 1 : projectCount + 1).padStart(2, '0');

  // ── Dirty detection ──────────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    if (!isEditing) {
      return !!(title || description || github || live || techTags.length > 0 || imageUrl || status !== 'draft');
    }
    return (
      title !== (initialData.title || '') ||
      description !== (initialData.description || '') ||
      github !== initialGithub ||
      live   !== initialLive   ||
      status !== initialData.derivedStatus ||
      JSON.stringify(techTags) !== JSON.stringify(getProjectTags(initialData)) ||
      imageUrl !== (initialData.image || '')
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, github, live, status, techTags, imageUrl]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleAddTech = () => {
    if (!techInput.trim()) return;
    const newTags = parseTechnologiesInput(techInput);
    setTechTags(prev => [...new Set([...prev, ...newTags])]);
    setTechInput('');
  };

  const handleSave = async () => {
    if (!title.trim()) { toast.error('Project title is required.'); return; }
    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        github: github.trim(),
        live: live.trim(),
        status,
        technologies: techTags.join(', '), // comma-separated — backward compatible
        image: imageUrl,
      };

      await onSave(isEditing ? initialData.id : null, payload);
      setIsSuccess(true);
      toast.success(isEditing ? 'Project updated.' : 'Project created.');
      setTimeout(() => { onClose(); }, 900);
    } catch {
      toast.error('Failed to save project.');
      setIsSaving(false);
    }
  };

  // ── Shared input style ────────────────────────────────────────────────────
  const iCls = [
    'w-full h-11 bg-[#090e17] border border-[#1e2d42] rounded-lg px-3',
    'text-[13px] text-white placeholder:text-[#4b6385]',
    'focus:border-[#14f195] focus:ring-1 focus:ring-[#14f195] outline-none transition-all duration-200',
  ].join(' ');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" aria-modal="true" role="dialog">
      {/* ── Backdrop ── */}
      <div
        className="absolute inset-0 bg-[#030712]/70"
        onClick={() => !isSaving && onClose()}
      />

      {/* ── Panel ── */}
      <div
        className="relative w-full sm:w-[620px] md:w-[680px] h-full flex flex-col bg-[#050914] border-l border-[#1e2d42] shadow-2xl overflow-hidden"
        style={{ animation: 'drawerSlideIn 250ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
      >
        {/* ════════════ HEADER ════════════ */}
        <div className="shrink-0 px-6 pt-5 pb-4 border-b border-[#1e2d42] bg-[#050914]">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[#14f195] font-mono text-xs uppercase font-bold tracking-wider">
                  {isEditing ? '[ EDIT PROJECT ]' : '[ NEW PROJECT ]'}
                </span>
                <span className="text-[#4b6385] font-mono text-xs uppercase tracking-wider">
                  PROJECT {projectNumber}
                </span>
              </div>
              <h2 className="text-white font-semibold text-lg leading-tight truncate">
                {title || (isEditing ? (initialData.title || 'Untitled') : 'Untitled Project')}
              </h2>
            </div>
            <button
              onClick={() => !isSaving && onClose()}
              disabled={isSaving}
              aria-label="Close editor"
              className="w-8 h-8 flex items-center justify-center rounded-md transition-all hover:bg-[#1e2d42] text-[#8b9bb4] hover:text-white disabled:opacity-30"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ════════════ BODY ════════════ */}
        <div className="flex-1 overflow-y-auto project-editor-scrollbar">
          <div className="px-6 py-6 space-y-8">

            {/* ── 01 IDENTITY ── */}
            <section>
              <DSL n="01" label="IDENTITY" />
              <div className="space-y-4">
                <div>
                  <DFL htmlFor="project-title">Project Title <span className="text-[#14f195]">*</span></DFL>
                  <input
                    id="project-title"
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Smart-Inventory"
                    className={iCls}
                  />
                </div>
                <div>
                  <DFL htmlFor="project-description">Description</DFL>
                  <textarea
                    id="project-description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Architecture, technical challenges..."
                    className="w-full bg-[#090e17] border border-[#1e2d42] rounded-lg px-3 py-2.5 text-[13px] text-white placeholder:text-[#4b6385] focus:border-[#14f195] focus:ring-1 focus:ring-[#14f195] outline-none transition-all resize-none leading-relaxed"
                    style={{ minHeight: '90px' }}
                  />
                </div>
              </div>
            </section>

            {/* ── 02 MEDIA ── */}
            <section>
              <DSL n="02" label="MEDIA" />
              <MediaPicker 
                value={imageUrl} 
                onChange={setImageUrl} 
                disabled={isSaving} 
              />
            </section>

            {/* ── 03 STACK ── */}
            <section>
              <DSL n="03" label="STACK" />
              <div className="space-y-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={e => setTechInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); handleAddTech(); }
                  }}
                  placeholder="+ Add technology... (Enter or comma)"
                  className={iCls}
                />
                
                {techTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {techTags.map((tag, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider rounded px-2 py-1 bg-[#090e17] border border-[#1e2d42] text-[#c0d0e0] group hover:border-[#14f195]/50 hover:text-[#14f195] transition-all"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => setTechTags(prev => prev.filter((_, idx) => idx !== i))}
                          aria-label="Remove technology"
                          className="text-[#4b6385] group-hover:text-[#14f195] hover:!text-red-400 transition-colors ml-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* ── 04 LINKS ── */}
            <section>
              <DSL n="04" label="LINKS" />
              <div className="flex gap-4">
                <div className="flex-1">
                  <DFL htmlFor="project-github"><span className="flex items-center gap-1.5"><GitBranch className="w-3.5 h-3.5" /> GITHUB REPOSITORY</span></DFL>
                  <div className="relative">
                    <input
                      id="project-github"
                      type="url"
                      value={github}
                      onChange={e => setGithub(e.target.value)}
                      placeholder="https://github.com/..."
                      className={`${iCls} pl-9`}
                    />
                    <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4b6385] pointer-events-none" />
                    {hasValidLink(github) && (
                      <a href={github} target="_blank" rel="noreferrer" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4b6385] hover:text-[#14f195] transition-colors p-1">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <DFL htmlFor="project-live"><span className="flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> LIVE DEMO</span></DFL>
                  <div className="relative">
                    <input
                      id="project-live"
                      type="url"
                      value={live}
                      onChange={e => setLive(e.target.value)}
                      placeholder="https://..."
                      className={`${iCls} pl-9`}
                    />
                    <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4b6385] pointer-events-none" />
                    {hasValidLink(live) && (
                      <a href={live} target="_blank" rel="noreferrer" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4b6385] hover:text-[#14f195] transition-colors p-1">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ── 05 VISIBILITY ── */}
            <section>
              <DSL n="05" label="VISIBILITY" />
              <div className="flex rounded-lg bg-[#090e17] border border-[#1e2d42] overflow-hidden p-0.5">
                {[
                  { value: 'draft', label: 'DRAFT', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                  { value: 'published', label: 'PUBLISHED', color: '#14f195', bg: 'rgba(20,241,149,0.1)' },
                ].map(({ value, label, color, bg }) => {
                  const isActive = status === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setStatus(value)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-[5px] text-[11px] font-mono font-semibold uppercase tracking-widest transition-all"
                      style={isActive 
                        ? { color: color, background: bg } 
                        : { color: '#4b6385', background: 'transparent' }
                      }
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: isActive ? color : '#1e2d42' }}
                      />
                      {label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ── 06 LIVE PREVIEW ── */}
            <section>
              <DSL n="06" label="LIVE PREVIEW" />
              <div className="flex gap-4 rounded-lg p-3 bg-[#090e17] border border-[#1e2d42]">
                <div className="shrink-0 w-24 h-16 sm:w-32 sm:h-20 rounded-md overflow-hidden bg-[#050914] border border-[#1e2d42]">
                  {imageUrl ? (
                    <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#1e2d42]">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-white font-semibold text-[13px] truncate">
                      {title || 'Untitled Project'}
                    </h4>
                    <span
                      className="shrink-0 text-[10px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
                      style={status === 'published'
                        ? { color: '#14f195', background: 'rgba(20,241,149,0.1)' }
                        : { color: '#f59e0b', background: 'rgba(245,158,11,0.1)' }
                      }
                    >
                      ● {status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8b9bb4] line-clamp-1 mb-2">
                    {description || 'No description provided.'}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {techTags.slice(0, 3).map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#050914] border border-[#1e2d42] text-[#8b9bb4]"
                      >
                        {t}
                      </span>
                    ))}
                    {techTags.length > 3 && (
                      <span className="text-[10px] font-mono text-[#4b6385] px-1 py-0.5">+{techTags.length - 3}</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* ════════════ FOOTER ════════════ */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-t border-[#1e2d42] bg-[#050914]">
          <span
            className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-semibold"
            style={{ color: isDirty ? '#f59e0b' : '#4b6385' }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: isDirty ? '#f59e0b' : '#4b6385' }} />
            {isDirty ? 'UNSAVED CHANGES' : 'ALL CHANGES SAVED'}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-md text-[12px] font-semibold text-[#8b9bb4] hover:text-white hover:bg-[#1e2d42] transition-colors disabled:opacity-30"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!isDirty || isSaving}
              className="px-4 py-2 rounded-md text-[12px] font-bold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={
                isSuccess
                  ? { color: '#050914', background: '#14f195' }
                  : isDirty
                    ? { color: '#050914', background: '#14f195', boxShadow: '0 0 15px rgba(20,241,149,0.3)' }
                    : { color: '#8b9bb4', background: '#1e2d42' }
              }
            >
              {isSaving ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving</>
              ) : isSuccess ? (
                <><Check className="w-3.5 h-3.5" /> Saved</>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes drawerSlideIn {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export { EditorDrawer };

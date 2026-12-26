import { useState, useMemo, useEffect, useCallback } from 'react';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';
import { Search, Grid, List as ListIcon, Plus, ExternalLink, GitBranch, Edit2, Trash2, X, Loader2, FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { ThumbnailPlaceholder, StatusBadge, TechChips, DeleteDialog, Stat, Divider } from './projects/shared';
import { inferProjectStatus, getGithubLink, getLiveLink, getProjectTags } from './projects/projectUtils';
import { EditorDrawer } from './projects/EditorDrawer';

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function ProjectsManager() {
  const { data: rawProjects, loading, fetchAll, create, update, remove } =
    useFirestoreCrud('projects', { orderByField: 'createdAt', orderDirection: 'desc' });

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const [searchQuery,   setSearchQuery]   = useState('');
  const [filterStatus,  setFilterStatus]  = useState('ALL');
  const [viewMode,      setViewMode]      = useState('LIST');
  const [editorState,   setEditorState]   = useState({ isOpen: false, item: null });
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [isDeleting,    setIsDeleting]    = useState(false);

  // ── Enrich raw data ────────────────────────────────────────────────────────
  const projects = useMemo(() => {
    if (!rawProjects) return [];
    return rawProjects.map(p => ({
      ...p,
      derivedStatus: inferProjectStatus(p),
      tags: getProjectTags(p),
      _githubUrl: getGithubLink(p),
      _liveUrl:   getLiveLink(p),
    }));
  }, [rawProjects]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const published = projects.filter(p => p.derivedStatus === 'published').length;
    const draft     = projects.length - published;
    const techCounts = {};
    projects.forEach(p => p.tags.forEach(t => { techCounts[t] = (techCounts[t] || 0) + 1; }));
    const topTech = Object.entries(techCounts)
      .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t.toUpperCase());
    return { total: projects.length, published, draft, topTech };
  }, [projects]);

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      if (filterStatus === 'PUBLISHED' && p.derivedStatus !== 'published') return false;
      if (filterStatus === 'DRAFT'     && p.derivedStatus !== 'draft')     return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !p.title?.toLowerCase().includes(q) &&
          !p.description?.toLowerCase().includes(q) &&
          !p.tags.some(t => t.toLowerCase().includes(q))
        ) return false;
      }
      return true;
    });
  }, [projects, filterStatus, searchQuery]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSave = useCallback(async (id, payload) => {
    if (id) await update(id, payload);
    else    await create(payload);
    await fetchAll();
  }, [update, create, fetchAll]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await remove(deleteTarget.id);
      await fetchAll();
      toast.success('Project deleted.');
    } catch {
      toast.error('Failed to delete project.');
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const openEditor  = useCallback((item = null) => setEditorState({ isOpen: true, item }), []);
  const closeEditor = useCallback(() => setEditorState({ isOpen: false, item: null }), []);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading && (!rawProjects || rawProjects.length === 0)) {
    return (
      <div className="flex items-center justify-center h-[55vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#14f195]" />
          <span className="text-gray-700 font-mono text-[10px] uppercase tracking-widest">Loading…</span>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-[1280px] mx-auto pb-16 animate-in fade-in duration-300">

      {/* ══ PAGE HEADER ══ */}
      <div className="mb-7">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
          <div>
            <span className="text-[#14f195] font-mono text-[10px] uppercase tracking-[0.2em] font-bold mb-1.5 block">
              PROJECTS / PORTFOLIO
            </span>
            <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-2">
              Project Library
            </h1>
            <p className="text-gray-600 text-sm">
              Manage your engineering projects, source code, technologies, and live demos.
            </p>
          </div>
          <button
            onClick={() => openEditor(null)}
            className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-[#14f195] text-[#090e1a] text-sm font-bold rounded-lg hover:bg-[#10d482] transition-colors shadow-[0_0_20px_rgba(20,241,149,0.1)] shrink-0"
          >
            <Plus className="w-4 h-4" /> Create Project
          </button>
        </div>

        {/* Stats bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-[#0b1120] border border-[#1a2440] rounded-xl px-5 py-3.5">
          <Stat value={stats.total} label="Projects" color="text-[#14f195]" />
          <Divider />
          <Stat value={stats.draft} label="Draft" color="text-amber-400" />
          <Divider />
          <Stat value={stats.published} label="Published" color="text-[#14f195]" />
          {stats.topTech.length > 0 && (
            <>
              <Divider className="hidden md:block" />
              <span className="text-gray-700 font-mono text-[10px] uppercase tracking-widest hidden md:block">
                {stats.topTech.join(' • ')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* ══ TOOLBAR ══ */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-[340px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-700" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search projects…"
            className="w-full h-10 pl-10 pr-9 bg-[#0b1120] border border-[#1a2440] rounded-lg text-sm text-white placeholder:text-gray-700 focus:border-[#14f195]/40 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 ml-auto">
          {/* Status filter */}
          <div className="flex bg-[#0b1120] border border-[#1a2440] rounded-lg p-0.5 gap-0.5">
            {[
              { key: 'ALL',       label: 'All'       },
              { key: 'PUBLISHED', label: 'Published' },
              { key: 'DRAFT',     label: 'Draft'     },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  filterStatus === key
                    ? key === 'PUBLISHED' ? 'bg-[#1a2440] text-[#14f195]'
                    : key === 'DRAFT'     ? 'bg-[#1a2440] text-amber-400'
                    :                       'bg-[#1a2440] text-white'
                    : 'text-gray-600 hover:text-gray-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* View switcher */}
          <div className="flex bg-[#0b1120] border border-[#1a2440] rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode('LIST')}
              title="List view"
              aria-label="List view"
              className={`p-2 rounded-md transition-colors ${viewMode === 'LIST' ? 'bg-[#1a2440] text-white' : 'text-gray-600 hover:text-gray-400'}`}
            >
              <ListIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('GRID')}
              title="Grid view"
              aria-label="Grid view"
              className={`p-2 rounded-md transition-colors ${viewMode === 'GRID' ? 'bg-[#1a2440] text-white' : 'text-gray-600 hover:text-gray-400'}`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ══ CONTENT ══ */}
      {filteredProjects.length === 0 ? (
        /* Empty state */
        <div className="py-16 flex flex-col items-center justify-center bg-[#0b1120] border border-dashed border-[#1a2440] rounded-2xl text-center px-6">
          <div className="w-14 h-14 rounded-2xl bg-[#111827] border border-[#1a2440] flex items-center justify-center mb-4">
            <FolderOpen className="w-6 h-6 text-gray-700" />
          </div>
          {searchQuery || filterStatus !== 'ALL' ? (
            <>
              <h3 className="text-sm font-black text-white mb-2 uppercase tracking-wider">No Projects Found</h3>
              <p className="text-gray-600 text-sm max-w-xs mb-4 leading-relaxed">
                No projects match your search or filters.
              </p>
              <button
                onClick={() => { setSearchQuery(''); setFilterStatus('ALL'); }}
                className="text-[#14f195] font-bold text-sm font-mono uppercase tracking-widest hover:text-[#10d482] transition-colors"
              >
                ← Clear Filters
              </button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-black text-white mb-2 uppercase tracking-wider">Project Library is Empty</h3>
              <p className="text-gray-600 text-sm max-w-xs mb-5 leading-relaxed">
                Start building your portfolio by adding your first engineering project.
              </p>
              <button
                onClick={() => openEditor(null)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#14f195] text-[#090e1a] rounded-lg font-bold text-sm hover:bg-[#10d482] transition-colors"
              >
                <Plus className="w-4 h-4" /> Create Project
              </button>
            </>
          )}
        </div>

      ) : viewMode === 'LIST' ? (
        /* ── LIST VIEW ── */
        <div>
          {/* Column headers */}
          <div
            className="hidden lg:grid px-5 pb-2 mb-0.5 lg:grid-cols-[1fr_100px_190px_64px_80px_68px]"
          >
            {['PROJECT', 'STATUS', 'TECH STACK', 'LINKS', 'UPDATED', 'ACTIONS'].map(col => (
              <span key={col} className="text-[10px] font-mono text-gray-700 uppercase tracking-[0.14em]">{col}</span>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-1">
            {filteredProjects.map((project) => {
              const ghUrl   = project._githubUrl;
              const liveUrl = project._liveUrl;
              return (
                <div
                  key={project.id}
                  className="group relative bg-[#0b1120] border border-[#1a2440] hover:border-[#14f195]/20 rounded-xl overflow-hidden transition-colors duration-150 hover:bg-[#0d1628]"
                >
                  <div className="absolute left-0 top-3 bottom-3 w-[2px] bg-[#14f195] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  <div
                    className="flex flex-col lg:grid lg:items-center gap-3 lg:gap-0 p-4 pl-5 lg:grid-cols-[1fr_100px_190px_64px_80px_68px]"
                  >
                    {/* PROJECT */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg border border-[#1a2440] overflow-hidden shrink-0 bg-[#0a0f1c]">
                        {project.image
                          ? <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                          : <ThumbnailPlaceholder size="sm" />
                        }
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13px] font-bold text-white leading-snug truncate mb-1">{project.title}</h3>
                        <div className="flex items-center gap-2 mb-1.5 lg:hidden">
                          <StatusBadge status={project.derivedStatus} />
                        </div>
                        <p className="text-[12px] text-gray-500 line-clamp-2 leading-relaxed">{project.description || '—'}</p>
                      </div>
                    </div>
                    {/* STATUS */}
                    <div className="hidden lg:flex">
                      <StatusBadge status={project.derivedStatus} />
                    </div>
                    {/* TECH STACK */}
                    <div><TechChips tags={project.tags} maxVisible={3} /></div>
                    {/* LINKS */}
                    <div className="flex items-center gap-2.5">
                      {ghUrl && (
                        <a href={ghUrl} target="_blank" rel="noreferrer"
                          className="text-gray-600 hover:text-white transition-colors"
                          title="GitHub" onClick={e => e.stopPropagation()}>
                          <GitBranch className="w-4 h-4" />
                        </a>
                      )}
                      {liveUrl && (
                        <a href={liveUrl} target="_blank" rel="noreferrer"
                          className="text-gray-600 hover:text-[#14f195] transition-colors"
                          title="Live Demo" onClick={e => e.stopPropagation()}>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    {/* UPDATED */}
                    <div className="hidden lg:block">
                      <span className="font-mono text-[10px] text-gray-700">
                        {project.updatedAt?.toDate
                          ? new Date(project.updatedAt.toDate()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
                          : project.createdAt?.toDate
                            ? new Date(project.createdAt.toDate()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
                            : '—'
                        }
                      </span>
                    </div>
                    {/* ACTIONS */}
                    <div className="flex items-center gap-0.5 justify-end lg:justify-start">
                      <button
                        onClick={() => openEditor(project)}
                        title="Edit"
                        aria-label="Edit project"
                        className="p-2 text-gray-600 hover:text-[#14f195] hover:bg-[#14f195]/8 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(project)}
                        title="Delete"
                        aria-label="Delete project"
                        className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/8 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      ) : (
        /* ── GRID VIEW ── */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const ghUrl   = project._githubUrl;
            const liveUrl = project._liveUrl;
            return (
              <div
                key={project.id}
                className="group bg-[#0b1120] border border-[#1a2440] hover:border-[#14f195]/25 rounded-2xl overflow-hidden flex flex-col transition-colors duration-150"
              >
                <div className="relative border-b border-[#1a2440] overflow-hidden" style={{ aspectRatio: '16/9' }}>
                  {project.image
                    ? <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    : <ThumbnailPlaceholder size="lg" />
                  }
                  <div className="absolute top-2.5 right-2.5">
                    <StatusBadge status={project.derivedStatus} />
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-[13px] font-bold text-white mb-1 line-clamp-1">{project.title}</h3>
                  <p className="text-[12px] text-gray-500 line-clamp-2 mb-3 leading-relaxed flex-1">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="mb-3"><TechChips tags={project.tags} maxVisible={4} /></div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#1a2440]">
                    <div className="flex items-center gap-2.5">
                      {ghUrl && (
                        <a href={ghUrl} target="_blank" rel="noreferrer"
                          className="text-gray-600 hover:text-white transition-colors" title="GitHub">
                          <GitBranch className="w-4 h-4" />
                        </a>
                      )}
                      {liveUrl && (
                        <a href={liveUrl} target="_blank" rel="noreferrer"
                          className="text-gray-600 hover:text-[#14f195] transition-colors" title="Live Demo">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => openEditor(project)}
                        title="Edit"
                        aria-label="Edit project"
                        className="p-1.5 text-gray-600 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(project)}
                        title="Delete"
                        aria-label="Delete project"
                        className="p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-500/8 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══ OVERLAYS ══ */}
      {editorState.isOpen && (
        <EditorDrawer
          isOpen={editorState.isOpen}
          item={editorState.item}
          projectIndex={editorState.item ? projects.findIndex(p => p.id === editorState.item.id) : -1}
          projectCount={projects.length}
          onClose={closeEditor}
          onSave={handleSave}
        />
      )}

      <DeleteDialog
        item={deleteTarget}
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

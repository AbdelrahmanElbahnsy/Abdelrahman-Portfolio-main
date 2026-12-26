import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowUp, ArrowDown, LayoutGrid, List, X, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';
import { SocialEditor } from './socials/SocialEditor';
import { SocialCard } from './socials/SocialCard';
import { DeleteDialog } from './socials/shared';

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const SocialsManager = () => {
  const { data: items, loading, create, update, remove, subscribe } = useFirestoreCrud('socials', {
    orderByField: 'order',
    orderDirection: 'asc'
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingSocial, setEditingSocial] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [deletingSocial, setDeletingSocial] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribe = subscribe();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [subscribe]);

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleAddNew = useCallback(() => {
    setEditingSocial(null);
    setIsEditorOpen(true);
  }, []);

  const handleEdit = useCallback((social) => {
    setEditingSocial(social);
    setIsEditorOpen(true);
  }, []);

  const handleDeleteRequest = useCallback((social) => {
    setDeletingSocial(social);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingSocial || isDeleting) return;
    setIsDeleting(true);
    try {
      await remove(deletingSocial.id);
      toast.success('Social link deleted');
      setDeletingSocial(null);
    } catch {
      toast.error('Failed to delete social link');
    } finally {
      setIsDeleting(false);
    }
  }, [deletingSocial, remove, isDeleting]);

  const handleDeleteCancel = useCallback(() => {
    if (isDeleting) return;
    setDeletingSocial(null);
  }, [isDeleting]);

  const handleSave = useCallback(async (formData) => {
    setIsSaving(true);
    try {
      // Build payload matching exact schema
      const payload = {
        platform: formData.platform || '',
        url: formData.url || '',
        icon: formData.icon || '',
      };

      // Handle order
      if (formData.order !== '' && formData.order !== undefined && formData.order !== null) {
        payload.order = Number(formData.order);
      } else if (!editingSocial) {
        // Auto-assign order for new socials
        let maxOrder = -1;
        if (items && items.length > 0) {
          items.forEach(item => {
            const currentOrder = Number(item.order);
            if (!isNaN(currentOrder) && currentOrder > maxOrder) {
              maxOrder = currentOrder;
            }
          });
        }
        payload.order = maxOrder + 1;
      }

      if (editingSocial) {
        await update(editingSocial.id, payload);
        toast.success('Social link updated');
      } else {
        await create(payload);
        toast.success('Social link added');
      }
      setIsEditorOpen(false);
      setEditingSocial(null);
    } catch (err) {
      toast.error(`Error saving social link: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  }, [editingSocial, items, update, create]);

  const handleMoveUp = useCallback(async (currentIndex) => {
    if (currentIndex <= 0 || !items) return;
    const currentItem = items[currentIndex];
    const prevItem = items[currentIndex - 1];
    try {
      // Swap ONLY the order field between the two items
      const currentOrder = currentItem.order;
      const prevOrder = prevItem.order;
      await Promise.all([
        update(currentItem.id, { order: prevOrder }),
        update(prevItem.id, { order: currentOrder })
      ]);
      toast.success('Order updated');
    } catch {
      toast.error('Failed to update order');
    }
  }, [items, update]);

  const handleMoveDown = useCallback(async (currentIndex) => {
    if (!items || currentIndex >= items.length - 1) return;
    const currentItem = items[currentIndex];
    const nextItem = items[currentIndex + 1];
    try {
      // Swap ONLY the order field between the two items
      const currentOrder = currentItem.order;
      const nextOrder = nextItem.order;
      await Promise.all([
        update(currentItem.id, { order: nextOrder }),
        update(nextItem.id, { order: currentOrder })
      ]);
      toast.success('Order updated');
    } catch {
      toast.error('Failed to update order');
    }
  }, [items, update]);

  // ─── Search filter ───────────────────────────────────────────────────────
  const filteredItems = useMemo(() => {
    if (!items) return [];
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(social => {
      return (
        (social.platform || '').toLowerCase().includes(query) ||
        (social.url || '').toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery]);

  // ─── Metrics ─────────────────────────────────────────────────────────────
  const metrics = useMemo(() => {
    if (!items) return { total: 0, active: 0, platforms: 0 };
    const active = items.filter(s => s.url && s.url.trim() !== '').length;
    const uniquePlatforms = new Set(items.map(s => (s.platform || '').toLowerCase().trim())).size;
    return {
      total: items.length,
      active,
      platforms: uniquePlatforms
    };
  }, [items]);

  // ─── Loading State ───────────────────────────────────────────────────────
  if (loading && !items) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14f195]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-500">
      
      {/* ═══ HEADER ═══ */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#14f195]/10 flex items-center justify-center border border-[#14f195]/20">
              <LinkIcon className="w-4 h-4 text-[#14f195]" />
            </div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#14f195]">
              SOCIAL / CONNECTIONS
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
            Social Links Center
          </h1>
          <p className="text-gray-400 max-w-xl leading-relaxed text-sm">
            Manage the external platforms and contact channels displayed across the public portfolio.
          </p>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={handleAddNew}
            className="w-full md:w-auto px-6 py-3 bg-[#14f195] hover:bg-[#14f195]/90 text-[#0a0f1c] font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(20,241,149,0.2)] hover:shadow-[0_0_30px_rgba(20,241,149,0.3)] hover:-translate-y-0.5"
          >
            <Plus className="w-5 h-5" />
            <span>Add Social Link</span>
          </button>
        </div>
      </div>

      {/* ═══ SUMMARY BAR ═══ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0d1321] border border-[#1e293b] rounded-2xl p-5">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block mb-2">Total Connections</span>
          <span className="text-2xl font-bold text-white">{metrics.total.toString().padStart(2, '0')}</span>
        </div>
        <div className="bg-[#0d1321] border border-[#1e293b] rounded-2xl p-5">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block mb-2">Active Links</span>
          <span className="text-2xl font-bold text-[#14f195]">{metrics.active.toString().padStart(2, '0')}</span>
        </div>
        <div className="bg-[#0d1321] border border-[#1e293b] rounded-2xl p-5">
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block mb-2">Unique Platforms</span>
          <span className="text-2xl font-bold text-blue-400">{metrics.platforms.toString().padStart(2, '0')}</span>
        </div>
      </div>

      {/* ═══ TOOLBAR ═══ */}
      <div className="bg-[#0d1321] border border-[#1e293b] rounded-2xl p-2 md:p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-grow max-w-xl group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#14f195] transition-colors" />
          <input
            type="text"
            placeholder="Search social links..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#030814] border border-[#1e293b] rounded-xl pl-11 pr-10 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#14f195]/50 focus:ring-1 focus:ring-[#14f195]/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 px-2">
          <div className="bg-[#030814] border border-[#1e293b] rounded-lg p-1 flex">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-md transition-all ${
                viewMode === 'grid' 
                  ? 'bg-[#1e293b] text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 rounded-md transition-all ${
                viewMode === 'list' 
                  ? 'bg-[#1e293b] text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ═══ CONTENT AREA ═══ */}
      {!items || items.length === 0 ? (
        <div className="border border-dashed border-[#1e293b] rounded-2xl p-12 text-center flex flex-col items-center justify-center bg-[#0d1321]/50 min-h-[300px]">
          <div className="w-16 h-16 rounded-full bg-[#1e293b] flex items-center justify-center mb-4">
            <LinkIcon className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Social Connections Empty</h3>
          <p className="text-gray-400 mb-6 max-w-sm">No social links are currently configured. Add your first connection to show on the portfolio.</p>
          <button
            onClick={handleAddNew}
            className="px-6 py-3 bg-[#1e293b] hover:bg-[#334155] text-white text-sm font-bold rounded-xl transition-colors border border-[#334155]"
          >
            + Add Social Link
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="border border-[#1e293b] rounded-2xl p-12 text-center bg-[#0d1321]">
          <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">No Social Links Found</h3>
          <p className="text-gray-400 mb-6">No links matched your search "{searchQuery}"</p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-6 py-2.5 bg-[#1e293b] hover:bg-[#334155] text-white text-sm font-bold rounded-lg transition-colors"
          >
            Clear Search
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((social, idx) => (
            <SocialCard
              key={social.id}
              social={social}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              onMoveUp={() => handleMoveUp(idx)}
              onMoveDown={() => handleMoveDown(idx)}
              isFirst={idx === 0}
              isLast={idx === items.length - 1}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#0d1321] border border-[#1e293b] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] bg-[#0f172a]">
                  <th className="p-4 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest w-16 text-center">Ord</th>
                  <th className="p-4 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">Platform</th>
                  <th className="p-4 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest hidden md:table-cell">URL</th>
                  <th className="p-4 text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
                {filteredItems.map((social, idx) => (
                  <tr key={social.id} className="hover:bg-[#1e293b]/30 transition-colors group">
                    <td className="p-4 text-center">
                      <span className="text-xs font-mono text-gray-500">
                        {social.order !== undefined && social.order !== null && social.order !== '' 
                          ? String(social.order).padStart(2, '0') 
                          : '—'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {social.icon && (
                          <div className="w-8 h-8 rounded-lg bg-[#1e293b] flex items-center justify-center text-gray-400 shrink-0">
                            <i className={`${social.icon} text-xs`}></i>
                          </div>
                        )}
                        <span className="font-bold text-white whitespace-nowrap">{social.platform || 'Untitled'}</span>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="max-w-[200px] lg:max-w-[300px] truncate">
                        {social.url ? (
                          <a 
                            href={social.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-xs font-mono text-gray-400 hover:text-[#14f195] transition-colors truncate"
                          >
                            {social.url}
                          </a>
                        ) : (
                          <span className="text-xs text-gray-600 italic">No URL</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleMoveUp(idx)}
                          disabled={idx === 0}
                          aria-label="Move social up"
                          className="p-1.5 text-gray-400 hover:text-white rounded disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMoveDown(idx)}
                          disabled={idx === items.length - 1}
                          aria-label="Move social down"
                          className="p-1.5 text-gray-400 hover:text-white rounded disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <div className="w-px h-4 bg-[#1e293b] mx-1"></div>
                        <button
                          onClick={() => handleEdit(social)}
                          aria-label="Edit social"
                          className="p-1.5 text-blue-400/80 hover:text-blue-400 rounded"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRequest(social)}
                          aria-label="Delete social"
                          className="p-1.5 text-red-400/80 hover:text-red-400 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ EDITOR MODAL ═══ */}
      {isEditorOpen && (
        <SocialEditor
          isOpen={isEditorOpen}
          onClose={() => { setIsEditorOpen(false); setEditingSocial(null); }}
          social={editingSocial}
          onSave={handleSave}
          isSaving={isSaving}
          nextOrderNumber={items ? items.length : 0}
        />
      )}

      {/* ═══ DELETE DIALOG ═══ */}
      <DeleteDialog
        social={deletingSocial}
        isDeleting={isDeleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default SocialsManager;

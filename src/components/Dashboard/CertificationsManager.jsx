import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';
import { Search, Plus, X, Grid, List as ListIcon, FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { DeleteDialog } from './certifications/shared';
import { CertificationEditor } from './certifications/CertificationEditor';
import { CertificationCard, CertificationRow } from './certifications/CertificationViews';

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const CertificationsManager = () => {
  const { data: items, loading, create, update, remove, subscribe } = useFirestoreCrud('certifications', {
    orderByField: 'order',
    orderDirection: 'asc'
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [deletingCert, setDeletingCert] = useState(null);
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
    setEditingCert(null);
    setIsEditorOpen(true);
  }, []);

  const handleEdit = useCallback((cert) => {
    setEditingCert(cert);
    setIsEditorOpen(true);
  }, []);

  const handleDeleteRequest = useCallback((cert) => {
    setDeletingCert(cert);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingCert) return;
    setIsDeleting(true);
    try {
      await remove(deletingCert.id);
      toast.success('Certification deleted');
      setDeletingCert(null);
    } catch (err) {
      toast.error('Failed to delete certification');
    } finally {
      setIsDeleting(false);
    }
  }, [deletingCert, remove]);

  const handleDeleteCancel = useCallback(() => {
    setDeletingCert(null);
  }, []);

  const handleSave = useCallback(async (formData) => {
    setIsSaving(true);
    try {
      // Build payload with only the fields we manage
      const payload = {
        title: formData.title || '',
        issuer: formData.issuer || '',
        link: formData.link || '',
        icon: formData.icon || '',
      };

      // Handle order
      if (formData.order !== '' && formData.order !== undefined && formData.order !== null) {
        payload.order = Number(formData.order);
      } else if (!editingCert) {
        // Auto-assign order for new certs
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

      // Only include date if it has a real non-empty value
      if (formData.date && String(formData.date).trim() !== '') {
        payload.date = formData.date;
      }

      if (editingCert) {
        await update(editingCert.id, payload);
        toast.success('Certification updated');
      } else {
        await create(payload);
        toast.success('Certification added');
      }
      setIsEditorOpen(false);
      setEditingCert(null);
    } catch (err) {
      toast.error(`Error saving certification: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  }, [editingCert, items, update, create]);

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
    } catch (err) {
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
    } catch (err) {
      toast.error('Failed to update order');
    }
  }, [items, update]);

  // ─── Search filter ───────────────────────────────────────────────────────
  const filteredItems = useMemo(() => {
    if (!items) return [];
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(cert => {
      return (
        (cert.title || '').toLowerCase().includes(query) ||
        (cert.issuer || '').toLowerCase().includes(query) ||
        (cert.link || '').toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery]);

  const isSearchActive = searchQuery.trim().length > 0;

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="space-y-10 max-w-[1600px] mx-auto pb-12">

      {/* ═══ PAGE HEADER ═══ */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <span className="text-[#14f195] font-mono text-sm uppercase tracking-widest font-bold mb-2 block">
            Certifications / Credentials
          </span>
          <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
            Certification Library
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl leading-relaxed mb-6">
            Manage the professional certifications and credentials displayed across the public portfolio.
          </p>

          {/* Dynamic Summary */}
          {!loading && items && (
            <div className="mt-4 bg-[#131b2c] border border-[#1e293b] rounded-[14px] p-5 md:p-6 w-full max-w-lg overflow-hidden">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 block">
                    TOTAL CERTIFICATIONS
                  </span>
                  <div className="text-xl font-bold text-white mt-1">
                    <span className="text-[#14f195] mr-1.5">{items.length}</span>
                    {items.length === 1 ? 'CREDENTIAL' : 'CREDENTIALS'}
                  </div>
                </div>
                {items.length > 0 && (
                  <div className="h-10 w-px bg-[#1e293b]"></div>
                )}
                {items.length > 0 && (
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 block">
                      WITH CREDENTIAL LINK
                    </span>
                    <div className="text-xl font-bold text-white mt-1">
                      <span className="text-[#14f195] mr-1.5">
                        {items.filter(c => c.link && String(c.link).trim().length > 0).length}
                      </span>
                      VERIFIED
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleAddNew}
          className="shrink-0 bg-[#14f195] text-[#0a0f1c] px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-[#10d482] transition-colors shadow-[0_0_20px_rgba(20,241,149,0.15)]"
        >
          <Plus className="w-5 h-5" />
          Add Certification
        </button>
      </div>

      {/* ═══ TOOLBAR ═══ */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search */}
        <div className="flex-grow flex items-center bg-[#131b2c] px-4 rounded-xl border border-[#1e293b] max-w-md">
          <Search className="w-5 h-5 text-gray-500 mr-3 shrink-0" />
          <input
            type="text"
            placeholder="Search certifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-white outline-none placeholder-gray-500 py-3 text-sm"
          />
          {isSearchActive && (
            <button
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="ml-2 text-gray-500 hover:text-white transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* View toggle */}
        <div className="flex items-center bg-[#131b2c] rounded-xl border border-[#1e293b] p-1 shrink-0 self-start sm:self-auto">
          <button
            aria-label="Grid view"
            onClick={() => setViewMode('grid')}
            className={`p-2.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[#1e293b] text-[#14f195]' : 'text-gray-500 hover:text-gray-300'}`}
            title="Grid View"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            aria-label="List view"
            onClick={() => setViewMode('list')}
            className={`p-2.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#1e293b] text-[#14f195]' : 'text-gray-500 hover:text-gray-300'}`}
            title="List View"
          >
            <ListIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ═══ CONTENT ═══ */}
      {loading ? (
        /* Skeleton loaders */
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#131b2c] rounded-2xl border border-[#1e293b] p-6 h-56 animate-pulse flex flex-col justify-between">
                <div>
                  <div className="h-4 w-16 bg-[#1e293b] rounded mb-6"></div>
                  <div className="h-5 w-3/4 bg-[#1e293b] rounded mb-3"></div>
                  <div className="h-4 w-1/2 bg-[#1e293b] rounded"></div>
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-[#1e293b] rounded"></div>
                  <div className="h-6 w-16 bg-[#1e293b] rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#131b2c] rounded-xl border border-[#1e293b] p-5 h-16 animate-pulse flex items-center gap-4">
                <div className="h-4 w-8 bg-[#1e293b] rounded"></div>
                <div className="h-4 w-48 bg-[#1e293b] rounded"></div>
                <div className="flex-grow"></div>
                <div className="h-4 w-24 bg-[#1e293b] rounded"></div>
              </div>
            ))}
          </div>
        )
      ) : filteredItems.length === 0 ? (
        /* Empty / No results state */
        <div className="flex flex-col items-center justify-center py-20 bg-[#131b2c] rounded-3xl border border-[#1e293b] text-center px-4">
          <FolderOpen className="w-16 h-16 text-gray-600 mb-6" />
          {isSearchActive ? (
            <>
              <h3 className="text-2xl font-bold text-white mb-2">No certifications found</h3>
              <p className="text-gray-400 mb-8 max-w-md">
                No certifications match your search criteria.
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className="bg-[#1e293b] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-700 transition-colors"
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <h3 className="text-2xl font-bold text-white mb-2">Certification library is empty</h3>
              <p className="text-gray-400 mb-8 max-w-md">
                No certification records are currently available.
              </p>
              <button
                onClick={handleAddNew}
                className="bg-[#1e293b] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-700 transition-colors"
              >
                <Plus className="w-5 h-5" /> Add Certification
              </button>
            </>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
          {filteredItems.map((cert, index) => (
            <CertificationCard
              key={cert.id}
              certification={cert}
              isFirst={index === 0 && !isSearchActive}
              isLast={index === filteredItems.length - 1 && !isSearchActive}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              onMoveUp={() => handleMoveUp(items.indexOf(cert))}
              onMoveDown={() => handleMoveDown(items.indexOf(cert))}
            />
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-2">
          {/* List header */}
          <div className="hidden md:flex items-center gap-4 px-5 py-2 text-[10px] font-mono font-bold uppercase tracking-widest text-gray-600">
            <span className="w-8 text-center">#</span>
            <span className="flex-grow">Certification</span>
            <span className="w-[180px]">Credential</span>
            <span className="w-[140px] text-right">Actions</span>
          </div>
          {filteredItems.map((cert, index) => (
            <CertificationRow
              key={cert.id}
              certification={cert}
              isFirst={index === 0 && !isSearchActive}
              isLast={index === filteredItems.length - 1 && !isSearchActive}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              onMoveUp={() => handleMoveUp(items.indexOf(cert))}
              onMoveDown={() => handleMoveDown(items.indexOf(cert))}
            />
          ))}
        </div>
      )}

      {/* ═══ EDITOR MODAL ═══ */}
      {isEditorOpen && (
        <CertificationEditor
          isOpen={isEditorOpen}
          onClose={() => { setIsEditorOpen(false); setEditingCert(null); }}
          certification={editingCert}
          onSave={handleSave}
          isSaving={isSaving}
          nextOrderNumber={items ? items.length : 0}
        />
      )}

      {/* ═══ DELETE DIALOG ═══ */}
      <DeleteDialog
        certification={deletingCert}
        isDeleting={isDeleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default memo(CertificationsManager);

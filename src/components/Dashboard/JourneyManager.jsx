import React, { useState, useEffect, useCallback, memo } from 'react';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';
import { Plus, Loader2, FolderOpen, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import ExperienceCard from './UI/ExperienceCard';
import ExperienceEditor from './UI/ExperienceEditor';

// ─────────────────────────────────────────────────────────────────────────────
// DELETE CONFIRMATION DIALOG
// ─────────────────────────────────────────────────────────────────────────────
const DeleteDialog = ({ experience, isDeleting, onCancel, onConfirm }) => {
  if (!experience) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#030814]/80 animate-in fade-in">
      <div className="bg-[#0f1829] border border-[#1a2440] rounded-2xl w-full max-w-[380px] shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <span className="font-mono text-[10px] text-red-500/70 uppercase tracking-[0.2em] mb-2 block">
          DELETE EXPERIENCE
        </span>
        <p className="text-gray-400 text-[13px] leading-relaxed mb-1">Are you sure you want to remove:</p>
        <p className="text-white font-bold text-sm mb-1 px-4 break-words">&ldquo;{experience.title}&rdquo;</p>
        <p className="text-gray-700 text-[11px] mb-5">This action cannot be undone.</p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-lg text-gray-400 font-bold text-sm hover:text-white hover:bg-[#1a2440] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 flex justify-center items-center px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm hover:bg-red-500 hover:text-white hover:border-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete Experience'}
          </button>
        </div>
      </div>
    </div>
  );
};

const JourneyManager = () => {
  const { data: items, loading, create, update, remove, subscribe } = useFirestoreCrud('journey', {
    orderByField: 'order',
    orderDirection: 'asc'
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [activePhaseId, setActivePhaseId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingExperience, setDeletingExperience] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Update active phase to the latest item by default if none selected
  useEffect(() => {
    if (items && items.length > 0 && !activePhaseId) {
      setActivePhaseId(items[items.length - 1].id);
    }
  }, [items, activePhaseId]);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribe = subscribe();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [subscribe]);

  const handleAddNew = () => {
    setEditingExperience(null);
    setIsEditorOpen(true);
  };

  const handleEdit = (experience) => {
    setEditingExperience(experience);
    setActivePhaseId(experience.id);
    setIsEditorOpen(true);
  };

  const handleDelete = (experience) => {
    setDeletingExperience(experience);
  };

  const handleDeleteCancel = () => {
    if (isDeleting) return;
    setDeletingExperience(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingExperience) return;
    setIsDeleting(true);
    try {
      await remove(deletingExperience.id);
      toast.success('Experience deleted successfully');
      setDeletingExperience(null);
    } catch (err) {
      toast.error('Failed to delete experience');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    try {
      // The editor spreads the whole document into formData; never write
      // the document id or timestamps back as fields.
      const { id: _docId, createdAt: _createdAt, updatedAt: _updatedAt, ...payload } = formData;

      // Auto-assign order if new and not provided
      if (!editingExperience && (!payload.order || payload.order === '')) {
        let maxOrder = 0;
        if (items && items.length > 0) {
          items.forEach(item => {
            const currentOrder = Number(item.order);
            if (!isNaN(currentOrder) && currentOrder > maxOrder) {
              maxOrder = currentOrder;
            }
          });
        }
        payload.order = String(maxOrder + 1).padStart(2, '0');
      } else if (payload.order) {
        // Ensure order is a string as defined in schema
        payload.order = String(payload.order);
      }

      if (editingExperience) {
        await update(editingExperience.id, payload);
        toast.success('Experience updated successfully');
      } else {
        await create(payload);
        toast.success('Experience added successfully');
      }
      setIsEditorOpen(false);
    } catch (err) {
      toast.error(`Error saving experience: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveUp = async (currentIndex) => {
    if (currentIndex <= 0) return;
    const currentItem = items[currentIndex];
    const prevItem = items[currentIndex - 1];

    try {
      const tempOrder = currentItem.order;
      await Promise.all([
        update(currentItem.id, { order: prevItem.order }),
        update(prevItem.id, { order: tempOrder })
      ]);
      toast.success('Order updated');
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const handleMoveDown = async (currentIndex) => {
    if (currentIndex >= items.length - 1) return;
    const currentItem = items[currentIndex];
    const nextItem = items[currentIndex + 1];

    try {
      const tempOrder = currentItem.order;
      await Promise.all([
        update(currentItem.id, { order: nextItem.order }),
        update(nextItem.id, { order: tempOrder })
      ]);
      toast.success('Order updated');
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  // Search Filter
  const filteredItems = (items || []).filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = (item.title || '').toLowerCase().includes(query);
    const descMatch = (item.description || '').toLowerCase().includes(query);
    const techMatch = (item.technologies || '').toLowerCase().includes(query);
    return titleMatch || descMatch || techMatch;
  });

  return (
    <div className="space-y-10 max-w-[1600px] mx-auto pb-12">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <span className="text-[#14f195] font-mono text-sm uppercase tracking-widest font-bold mb-2 block">
            Journey / Experience
          </span>
          <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
            Professional Journey
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl leading-relaxed mb-6">
            Manage the engineering experience, technical progression, and capabilities displayed across the public portfolio.
          </p>
          
          {!loading && items && (
            <div className="mt-8 bg-[#131b2c] border border-[#1e293b] rounded-[14px] p-5 md:p-6 w-full overflow-hidden">
              <div className="mb-6 flex justify-between items-end">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 block">
                    JOURNEY PROGRESSION
                  </span>
                  <div className="text-xl font-bold text-white mt-1">
                    <span className="text-[#14f195] mr-1.5">{items.length}</span> 
                    {items.length === 1 ? 'PHASE' : 'PHASES'}
                  </div>
                </div>
                {items.length > 0 && (
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest hidden sm:block">
                    Click a phase to edit
                  </span>
                )}
              </div>
              
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 border border-dashed border-[#1e293b] rounded-lg">
                  <span className="text-sm font-medium text-gray-500">No phases available yet.</span>
                </div>
              ) : (
                <div className="overflow-x-hidden md:overflow-x-auto scrollbar-none pb-4 pt-2 px-1 sm:px-2 md:px-4">
                  <div className="flex flex-col md:flex-row items-stretch md:items-start justify-between min-w-full mx-auto max-w-[1200px]">
                    {items.map((item, idx) => {
                      const isActive = activePhaseId === item.id;
                      const nextItem = items[idx + 1];
                      const prevItem = items[idx - 1];

                      return (
                        <div 
                          key={item.id}
                          onClick={() => handleEdit(item)}
                          className="w-full md:flex-1 flex flex-row md:flex-col items-stretch md:items-center group cursor-pointer relative min-h-[70px] md:min-h-0 min-w-0 md:min-w-[120px] max-w-full md:max-w-[240px]"
                          title={item.title}
                        >
                          {/* Node and Connectors Container */}
                          <div className="flex flex-col md:flex-row items-center w-8 md:w-full md:mb-4 relative shrink-0">
                            {/* Top/Left Connector */}
                            <div className={`flex-1 w-[2px] md:w-auto md:h-[2px] transition-colors duration-200 ${idx === 0 ? 'opacity-0' : (activePhaseId === prevItem?.id ? 'bg-gradient-to-b md:bg-gradient-to-r from-[#334155] to-[#14f195]/40' : 'bg-[#334155]')}`}></div>
                            
                            {/* Hover Edit Affordance (Mobile: left, Desktop: top) */}
                            <div className="absolute md:-top-5 left-10 md:left-1/2 md:-translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[#14f195] z-20">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </div>

                            {/* Node */}
                            <div className={`w-3 h-3 shrink-0 rounded-full z-10 transition-all duration-200 group-hover:scale-125 ${isActive ? 'bg-[#14f195] shadow-[0_0_10px_rgba(20,241,149,0.3)]' : 'bg-[#1e293b] border-2 border-[#334155] group-hover:border-[#14f195]/50 group-hover:bg-[#14f195]/10'}`}></div>
                            
                            {/* Bottom/Right Connector */}
                            <div className={`flex-1 w-[2px] md:w-auto md:h-[2px] transition-colors duration-200 ${idx === items.length - 1 ? 'opacity-0' : (isActive ? 'bg-gradient-to-b md:bg-gradient-to-r from-[#14f195]/40 to-[#334155]' : 'bg-[#334155]')}`}></div>
                          </div>
                          
                          {/* Labels */}
                          <div className="flex flex-col justify-center items-start md:items-center text-left md:text-center w-full px-4 md:px-2 py-3 md:py-0 transition-colors duration-200 min-w-0">
                            <span className={`text-[10px] font-mono mb-1 ${isActive ? 'text-[#14f195]' : 'text-gray-500 group-hover:text-[#14f195]/70'}`}>
                              {String(item.order).padStart(2, '0')}
                            </span>
                            <span className={`text-[13px] font-medium truncate w-full ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                              {item.title}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={handleAddNew}
          className="shrink-0 bg-[#14f195] text-[#0a0f1c] px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-[#10d482] transition-colors shadow-[0_0_20px_rgba(20,241,149,0.15)]"
        >
          <Plus className="w-5 h-5"/> 
          Add Experience
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-4 bg-[#131b2c] p-2 rounded-xl border border-[#1e293b] max-w-md">
        <div className="flex-grow flex items-center px-3">
          <svg className="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <input 
            type="text" 
            placeholder="Search experiences..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-white outline-none placeholder-gray-500 py-2"
          />
        </div>
      </div>

      {/* Grid Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-[#131b2c] rounded-2xl border border-[#1e293b] p-6 h-64 animate-pulse flex flex-col justify-between">
              <div>
                <div className="h-6 w-12 bg-[#1e293b] rounded mb-6"></div>
                <div className="h-6 w-3/4 bg-[#1e293b] rounded mb-4"></div>
                <div className="h-4 w-full bg-[#1e293b] rounded mb-2"></div>
                <div className="h-4 w-5/6 bg-[#1e293b] rounded"></div>
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-16 bg-[#1e293b] rounded"></div>
                <div className="h-6 w-16 bg-[#1e293b] rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#131b2c] rounded-3xl border border-[#1e293b] text-center px-4">
          <FolderOpen className="w-16 h-16 text-gray-600 mb-6" />
          <h3 className="text-2xl font-bold text-white mb-2">No experiences yet</h3>
          <p className="text-gray-400 mb-8 max-w-md">
            Build your professional journey by adding your first engineering experience.
          </p>
          <button 
            onClick={handleAddNew}
            className="bg-[#1e293b] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-700 transition-colors"
          >
            <Plus className="w-5 h-5"/> Add Experience
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
          {filteredItems.map((item, index) => (
            <ExperienceCard 
              key={item.id}
              experience={item}
              isFirst={index === 0 && searchQuery === ''}
              isLast={index === filteredItems.length - 1 && searchQuery === ''}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onMoveUp={() => handleMoveUp(index)}
              onMoveDown={() => handleMoveDown(index)}
            />
          ))}
        </div>
      )}

      {isEditorOpen && (
        <ExperienceEditor 
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          experience={editingExperience}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}

      {/* ═══ DELETE DIALOG ═══ */}
      <DeleteDialog
        experience={deletingExperience}
        isDeleting={isDeleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default memo(JourneyManager);

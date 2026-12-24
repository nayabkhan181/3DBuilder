(() => {
  const App = (window.App3D = window.App3D || {});

  App.state = {
    projectId: App.generateId('proj'),
    projectName: 'Untitled Model',
    objects: [], // Array of top-level THREE.Mesh or THREE.Group
    selectedObjects: [], // Multi-selection array
    selectedObject: null, // Primary selected object
    clipboard: null, // Serialized object data
    history: [],
    historyIndex: -1,
    isApplyingHistory: false,
    snapEnabled: false,
    hasUnsavedChanges: false,
    objectCounters: {},
    favorites: App.loadStoredList(App.FAVORITES_KEY),
    recent: App.loadStoredList(App.RECENT_KEY),
    expandedCategories: new Set(['Basic Solids', 'Mechanical Parts'])
  };

  App.markUnsaved = function markUnsaved() {
    const saveStatusBadge = document.getElementById('save-status-badge');
    App.state.hasUnsavedChanges = true;
    saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Unsaved`;
    saveStatusBadge.className = 'shrink-0 whitespace-nowrap text-[11px] text-amber-700 font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/25';
  };

  App.markSaved = function markSaved() {
    const saveStatusBadge = document.getElementById('save-status-badge');
    App.state.hasUnsavedChanges = false;
    saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span> Saved`;
    saveStatusBadge.className = 'shrink-0 whitespace-nowrap text-[11px] text-[#15803D] font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/20';
  };

  App.updateToolbarButtonStates = function updateToolbarButtonStates() {
    const hasSelection = Boolean(App.state.selectedObject);
    const canGroup = App.state.selectedObjects.length >= 2;
    const canUngroup = App.state.selectedObjects.length === 1 && App.state.selectedObject?.userData?.type === 'group';
    document.getElementById('btn-copy').disabled = !hasSelection;
    document.getElementById('btn-duplicate').disabled = !hasSelection;
    document.getElementById('btn-delete').disabled = !hasSelection;
    document.getElementById('btn-group').disabled = !canGroup;
    document.getElementById('btn-ungroup').disabled = !canUngroup;
    document.getElementById('btn-paste').disabled = !App.state.clipboard;
    document.getElementById('btn-undo').disabled = App.state.historyIndex <= 0;
    document.getElementById('btn-redo').disabled = App.state.historyIndex >= App.state.history.length - 1;
  };
})();

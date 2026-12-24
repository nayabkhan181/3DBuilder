(() => {
  const App = (window.App3D = window.App3D || {});

  let autosaveTimer = null;

  App.state = {
    projectId: App.generateId('proj'),
    projectName: 'Untitled Model',
    objects: [],
    selectedObjects: [],
    selectedObject: null,
    isolatedGroup: null,
    clipboard: null,
    history: [],
    historyIndex: -1,
    isApplyingHistory: false,
    snapEnabled: false,
    gridVisible: false,
    surfaceSnap: true,
    measureMode: false,
    turntableActive: false,
    transformMode: 'translate',
    transformSpace: 'world',
    theme: localStorage.getItem(App.THEME_KEY) || 'light',
    hasUnsavedChanges: false,
    objectCounters: {},
    favorites: App.loadStoredList(App.FAVORITES_KEY),
    recent: App.loadStoredList(App.RECENT_KEY),
    expandedCategories: new Set(['Basic Solids', 'Mechanical Parts']),
    expandedGroups: new Set(),
    sceneSettings: {
      background: '#F1F5F9',
      showPlatform: true,
      shadows: true,
      ambientIntensity: 0.72,
      sunIntensity: 1.15
    }
  };

  App.updateStatusBar = function updateStatusBar() {
    const modeEl = document.getElementById('status-tool');
    const snapEl = document.getElementById('status-snap');
    const selEl = document.getElementById('status-selection');
    if (modeEl) {
      const modeName = App.state.measureMode
        ? 'Ruler (Click 2 points)'
        : `${App.state.transformMode.toUpperCase()} (${App.state.transformSpace})`;
      modeEl.textContent = modeName;
    }
    if (snapEl) {
      snapEl.textContent = `Snap: ${App.state.snapEnabled ? 'ON' : 'OFF'} • Surface: ${App.state.surfaceSnap ? 'ON' : 'OFF'}`;
    }
    if (selEl) {
      const n = App.state.selectedObjects.length;
      if (App.state.isolatedGroup) {
        selEl.textContent = `Inside "${App.state.isolatedGroup.name}" • ${n} selected`;
      } else {
        selEl.textContent = n === 0 ? 'No selection' : `${n} selected • ${App.state.objects.length} total`;
      }
    }
  };

  App.markUnsaved = function markUnsaved() {
    const saveStatusBadge = document.getElementById('save-status-badge');
    App.state.hasUnsavedChanges = true;
    if (saveStatusBadge) {
      saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Unsaved`;
      saveStatusBadge.className = 'shrink-0 whitespace-nowrap text-[11px] text-amber-700 font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/25';
    }
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      if (App.state.hasUnsavedChanges && App.saveCurrentProject) {
        App.saveCurrentProject({ silent: true });
      }
    }, 2500);
  };

  App.markSaved = function markSaved() {
    if (autosaveTimer) {
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
    }
    const saveStatusBadge = document.getElementById('save-status-badge');
    App.state.hasUnsavedChanges = false;
    if (saveStatusBadge) {
      saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span> Saved`;
      saveStatusBadge.className = 'shrink-0 whitespace-nowrap text-[11px] text-[#15803D] font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/20';
    }
  };

  App.updateToolbarButtonStates = function updateToolbarButtonStates() {
    const hasSelection = Boolean(App.state.selectedObject);
    const canGroup = !App.state.isolatedGroup && App.state.selectedObjects.length >= 2;
    const canUngroup = !App.state.isolatedGroup && App.state.selectedObjects.length === 1 && App.state.selectedObject?.userData?.type === 'group';
    document.getElementById('btn-copy').disabled = !hasSelection;
    document.getElementById('btn-duplicate').disabled = !hasSelection;
    document.getElementById('btn-delete').disabled = !hasSelection;
    document.getElementById('btn-group').disabled = !canGroup;
    document.getElementById('btn-ungroup').disabled = !canUngroup;
    document.getElementById('btn-paste').disabled = !App.state.clipboard;
    document.getElementById('btn-undo').disabled = App.state.historyIndex <= 0;
    document.getElementById('btn-redo').disabled = App.state.historyIndex >= App.state.history.length - 1;

    ['btn-drop-floor', 'btn-align-menu', 'btn-focus-object', 'btn-array-open', 'btn-mirror-x', 'btn-mirror-copy-x', 'btn-save-my-part'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !hasSelection;
    });
    const btnBoolUnion = document.getElementById('btn-bool-union');
    const btnBoolSub = document.getElementById('btn-bool-sub');
    const btnBoolInt = document.getElementById('btn-bool-int');
    const canBool = !App.state.isolatedGroup && App.state.selectedObjects.length >= 2;
    if (btnBoolUnion) btnBoolUnion.disabled = !canBool;
    if (btnBoolSub) btnBoolSub.disabled = !canBool;
    if (btnBoolInt) btnBoolInt.disabled = !canBool;

    App.updateStatusBar();
  };
})();

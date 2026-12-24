(() => {
  const App = (window.App3D = window.App3D || {});

  App.registerAddons = function registerAddons(addons = {}) {
    Object.assign(App, addons);
    if (addons.RoomEnvironment) {
      App.enableStudioEnvironment?.();
    }
  };

  App.boot = function boot({ THREE, OrbitControls, TransformControls }) {
    App.THREE = THREE;
    App.OrbitControls = OrbitControls;
    App.TransformControls = TransformControls;

    App.registerSceneHooks({
      onHistoryRecord: App.pushHistory,
      onMarkUnsaved: App.markUnsaved
    });

    App.onSelectionChange(() => {
      App.syncPropertiesPanel();
      App.renderSceneHierarchy();
    });

    App.initWorkspace({
      onTransformDragEnd: () => {
        if (App.state.selectedObject) {
          App.syncPropertiesPanel();
          App.pushHistory();
          App.markUnsaved();
        }
      },
      onTransformChange: () => {
        if (App.state.selectedObject) {
          const s = App.state.selectedObject.scale;
          if (Math.abs(s.x) < 0.05) s.x = s.x < 0 ? -0.05 : 0.05;
          if (Math.abs(s.y) < 0.05) s.y = s.y < 0 ? -0.05 : 0.05;
          if (Math.abs(s.z) < 0.05) s.z = s.z < 0 ? -0.05 : 0.05;
          App.updateSelectionBox();
          App.syncPropertiesPanel();
        }
      },
      onAnimateFrame: App.updateSelectionBoxFrame
    });

    App.initSelectionControls();
    App.initPropertiesPanel({ onDelete: App.deleteSelectedObject });
    App.initEditingActions();
    App.initBooleanOps?.();
    App.initModelingTools?.();
    App.initMeasureTool?.();
    App.initLibraryPanel();
    App.initProjectManager();
    App.initPanelToggles();
    App.initContextMenu?.();
    App.initCommandPalette?.();
    App.initKeyboardShortcuts();

    App.renderComponentsLibrary();

    // Restore last active project synchronously from cache/localStorage or create starter scene
    const activeId = localStorage.getItem(App.ACTIVE_PROJECT_KEY);
    const saved = App.getAllSavedProjects();
    let loadedFromSync = false;
    if (activeId && saved[activeId]) {
      App.loadProjectData(saved[activeId]);
      loadedFromSync = true;
    } else {
      App.state.isApplyingHistory = true;
      App.createSceneObject({
        type: 'cube',
        name: 'Starter Cube',
        position: { x: 0, y: 0.5, z: 0 },
        material: { color: '#3b82f6', preset: 'standard', roughness: 0.35, metalness: 0.15, opacity: 1 }
      }, { selectAfter: true, recordHistory: false });
      App.state.isApplyingHistory = false;
      App.state.history = [JSON.stringify(App.captureSnapshot())];
      App.state.historyIndex = 0;
      App.saveCurrentProject({ silent: true });
    }

    App.updateToolbarButtonStates();

    // Hydrate larger IndexedDB entries in background without blocking startup
    App.initStorage?.(() => {
      App.renderComponentsLibrary(document.getElementById('component-search')?.value || '');
      if (!loadedFromSync && activeId) {
        const idbSaved = App.getAllSavedProjects();
        if (idbSaved[activeId] && !App.state.hasUnsavedChanges) {
          App.loadProjectData(idbSaved[activeId]);
        }
      }
    });
  };
})();

(() => {
  const App = (window.App3D = window.App3D || {});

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
          App.state.selectedObject.scale.x = Math.max(0.05, App.state.selectedObject.scale.x);
          App.state.selectedObject.scale.y = Math.max(0.05, App.state.selectedObject.scale.y);
          App.state.selectedObject.scale.z = Math.max(0.05, App.state.selectedObject.scale.z);
          App.updateSelectionBox();
          App.syncPropertiesPanel();
        }
      },
      onAnimateFrame: App.updateSelectionBoxFrame
    });

    App.initSelectionControls();
    App.initPropertiesPanel({ onDelete: App.deleteSelectedObject });
    App.initEditingActions();
    App.initLibraryPanel();
    App.initProjectManager();
    App.initPanelToggles();
    App.initKeyboardShortcuts();

    App.renderComponentsLibrary();

    // Restore last active project from LocalStorage or create a starter scene
    const activeId = localStorage.getItem(App.ACTIVE_PROJECT_KEY);
    const saved = App.getAllSavedProjects();
    if (activeId && saved[activeId]) {
      App.loadProjectData(saved[activeId]);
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
  };
})();

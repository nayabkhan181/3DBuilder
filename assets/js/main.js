import { deleteSelectedObject, initEditingActions } from './actions.js';
import { ACTIVE_PROJECT_KEY } from './constants.js';
import { renderSceneHierarchy } from './hierarchy.js';
import { captureSnapshot, pushHistory } from './history.js';
import { initLibraryPanel, renderComponentsLibrary } from './libraryPanel.js';
import { initPanelToggles } from './panels.js';
import { getAllSavedProjects, initProjectManager, loadProjectData, saveCurrentProject } from './projectManager.js';
import { initPropertiesPanel, syncPropertiesPanel } from './properties.js';
import { createSceneObject, registerSceneHooks } from './sceneOps.js';
import {
  initSelectionControls,
  onSelectionChange,
  updateSelectionBox,
  updateSelectionBoxFrame
} from './selection.js';
import { initKeyboardShortcuts } from './shortcuts.js';
import { markUnsaved, state, updateToolbarButtonStates } from './state.js';
import { initWorkspace } from './workspace.js';

function init() {
  // Connect decoupled module hooks
  registerSceneHooks({
    onHistoryRecord: pushHistory,
    onMarkUnsaved: markUnsaved
  });

  onSelectionChange(() => {
    syncPropertiesPanel();
    renderSceneHierarchy();
  });

  initWorkspace({
    onTransformDragEnd: () => {
      if (state.selectedObject) {
        syncPropertiesPanel();
        pushHistory();
        markUnsaved();
      }
    },
    onTransformChange: () => {
      if (state.selectedObject) {
        state.selectedObject.scale.x = Math.max(0.05, state.selectedObject.scale.x);
        state.selectedObject.scale.y = Math.max(0.05, state.selectedObject.scale.y);
        state.selectedObject.scale.z = Math.max(0.05, state.selectedObject.scale.z);
        updateSelectionBox();
        syncPropertiesPanel();
      }
    },
    onAnimateFrame: updateSelectionBoxFrame
  });

  initSelectionControls();
  initPropertiesPanel({ onDelete: deleteSelectedObject });
  initEditingActions();
  initLibraryPanel();
  initProjectManager();
  initPanelToggles();
  initKeyboardShortcuts();

  renderComponentsLibrary();

  // Restore last active project from LocalStorage or create a starter scene
  const activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);
  const saved = getAllSavedProjects();
  if (activeId && saved[activeId]) {
    loadProjectData(saved[activeId]);
  } else {
    // Starter demo object so workspace looks alive on first visit
    state.isApplyingHistory = true;
    createSceneObject({
      type: 'cube',
      name: 'Starter Cube',
      position: { x: 0, y: 0.5, z: 0 },
      material: { color: '#3b82f6', preset: 'standard', roughness: 0.35, metalness: 0.15, opacity: 1 }
    }, { selectAfter: true, recordHistory: false });
    state.isApplyingHistory = false;
    state.history = [JSON.stringify(captureSnapshot())];
    state.historyIndex = 0;
    saveCurrentProject({ silent: true });
  }

  updateToolbarButtonStates();
}

init();

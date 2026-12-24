import { MAX_HISTORY } from './constants.js';
import { serializeObject } from './objectFactory.js';
import { clearSceneObjects, createSceneObject } from './sceneOps.js';
import { selectObject } from './selection.js';
import { markUnsaved, state, updateToolbarButtonStates } from './state.js';
import { showToast } from './utils.js';

export function captureSnapshot() {
  return {
    objects: state.objects.map(serializeObject),
    selectedId: state.selectedObject ? state.selectedObject.userData.id : null
  };
}

export function pushHistory() {
  if (state.isApplyingHistory) return;
  const snap = JSON.stringify(captureSnapshot());
  if (state.historyIndex >= 0 && state.history[state.historyIndex] === snap) {
    return; // No actual change
  }
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(snap);
  if (state.history.length > MAX_HISTORY) {
    state.history.shift();
  } else {
    state.historyIndex++;
  }
  updateToolbarButtonStates();
}

export function applySnapshot(snapshotStr) {
  const snap = JSON.parse(snapshotStr);
  state.isApplyingHistory = true;
  try {
    clearSceneObjects({ recordHistory: false });
    for (const objData of snap.objects) {
      createSceneObject(objData, { selectAfter: false, recordHistory: false });
    }
    const toSelect = snap.selectedId
      ? state.objects.find(o => o.userData.id === snap.selectedId)
      : null;
    selectObject(toSelect || null);
  } finally {
    state.isApplyingHistory = false;
  }
  updateToolbarButtonStates();
}

export function undo() {
  if (state.historyIndex <= 0) return;
  state.historyIndex--;
  applySnapshot(state.history[state.historyIndex]);
  markUnsaved();
  showToast('Undid last action', 'info');
}

export function redo() {
  if (state.historyIndex >= state.history.length - 1) return;
  state.historyIndex++;
  applySnapshot(state.history[state.historyIndex]);
  markUnsaved();
  showToast('Redid action', 'info');
}

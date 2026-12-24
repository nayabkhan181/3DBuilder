import { renderSceneHierarchy } from './hierarchy.js';
import { buildObject3D, disposeObject3D } from './objectFactory.js';
import { deselectObject, notifySelectionChange, selectObject, updateSelectionBox } from './selection.js';
import { state, updateToolbarButtonStates } from './state.js';
import { scene, transformControls } from './workspace.js';

let hooks = {
  onHistoryRecord: null,
  onMarkUnsaved: null
};

export function registerSceneHooks(nextHooks) {
  hooks = { ...hooks, ...nextHooks };
}

export function createSceneObject(data, { selectAfter = true, recordHistory = true, attachToScene = true } = {}) {
  const rootObj = buildObject3D(data);

  if (attachToScene) {
    scene.add(rootObj);
    state.objects.push(rootObj);
    renderSceneHierarchy();
    if (selectAfter) {
      selectObject(rootObj);
    }
    if (recordHistory && !state.isApplyingHistory) {
      hooks.onHistoryRecord?.();
      hooks.onMarkUnsaved?.();
    }
  }
  return rootObj;
}

export function removeObjectFromScene(obj, { recordHistory = true } = {}) {
  if (!obj) return;
  if (state.selectedObjects.includes(obj)) {
    state.selectedObjects = state.selectedObjects.filter(o => o !== obj);
    state.selectedObject = state.selectedObjects[state.selectedObjects.length - 1] || null;
    if (state.selectedObject) transformControls.attach(state.selectedObject);
    else transformControls.detach();
    updateSelectionBox();
    notifySelectionChange();
  }
  scene.remove(obj);
  disposeObject3D(obj);
  state.objects = state.objects.filter(o => o !== obj);
  renderSceneHierarchy();
  updateToolbarButtonStates();
  if (recordHistory && !state.isApplyingHistory) {
    hooks.onHistoryRecord?.();
    hooks.onMarkUnsaved?.();
  }
}

export function clearSceneObjects({ recordHistory = true } = {}) {
  deselectObject();
  for (const obj of state.objects) {
    scene.remove(obj);
    disposeObject3D(obj);
  }
  state.objects = [];
  state.objectCounters = {};
  renderSceneHierarchy();
  if (recordHistory && !state.isApplyingHistory) {
    hooks.onHistoryRecord?.();
  }
}

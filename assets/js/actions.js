import * as THREE from 'three';
import { renderSceneHierarchy } from './hierarchy.js';
import { pushHistory, redo, undo } from './history.js';
import { computeLocalBaseSize, serializeObject } from './objectFactory.js';
import { createSceneObject, removeObjectFromScene } from './sceneOps.js';
import { notifySelectionChange, selectObject, updateSelectionBox } from './selection.js';
import { markUnsaved, state, updateToolbarButtonStates } from './state.js';
import { generateId, showToast } from './utils.js';
import { scene, transformControls } from './workspace.js';

export function copySelectedObject() {
  if (!state.selectedObject) return;
  state.clipboard = serializeObject(state.selectedObject);
  updateToolbarButtonStates();
  showToast(`Copied "${state.selectedObject.name}"`, 'info');
}

export function pasteObject() {
  if (!state.clipboard) return;
  const cloneData = JSON.parse(JSON.stringify(state.clipboard));
  cloneData.id = generateId('obj');
  cloneData.name = `${cloneData.name.replace(/\s*\(Copy\)$/i, '')} (Copy)`;
  cloneData.position.x += 0.6;
  cloneData.position.z += 0.6;
  const created = createSceneObject(cloneData, { selectAfter: true, recordHistory: true });
  // Update clipboard position slightly so repeated pastes cascade nicely
  state.clipboard.position.x = created.position.x;
  state.clipboard.position.z = created.position.z;
  showToast(`Pasted "${created.name}"`, 'success');
}

export function duplicateSelectedObject() {
  if (!state.selectedObject) return;
  const cloneData = serializeObject(state.selectedObject);
  cloneData.id = generateId('obj');
  cloneData.name = `${cloneData.name.replace(/\s*\(Copy\)$/i, '')} (Copy)`;
  cloneData.position.x += 0.6;
  cloneData.position.z += 0.6;
  const created = createSceneObject(cloneData, { selectAfter: true, recordHistory: true });
  showToast(`Duplicated "${created.name}"`, 'success');
}

export function deleteSelectedObject() {
  if (state.selectedObjects.length === 0) return;
  const targets = [...state.selectedObjects];
  const count = targets.length;
  const firstName = targets[0].name;
  state.isApplyingHistory = true;
  for (const obj of targets) {
    removeObjectFromScene(obj, { recordHistory: false });
  }
  state.isApplyingHistory = false;
  pushHistory();
  markUnsaved();
  showToast(count > 1 ? `Deleted ${count} objects` : `Deleted "${firstName}"`, 'info');
}

export function groupSelectedObjects() {
  if (state.selectedObjects.length < 2) {
    showToast('Shift+Click 2 or more objects to group them', 'info');
    return;
  }
  const targets = [...state.selectedObjects];
  const centroid = new THREE.Vector3();
  targets.forEach(o => centroid.add(o.position));
  centroid.divideScalar(targets.length);

  const group = new THREE.Group();
  state.objectCounters.group = (state.objectCounters.group || 0) + 1;
  group.name = `Group ${state.objectCounters.group}`;
  group.position.copy(centroid);
  scene.add(group);

  targets.forEach(obj => {
    group.attach(obj);
    state.objects = state.objects.filter(o => o !== obj);
  });

  const baseMetrics = computeLocalBaseSize(group);
  group.userData = {
    id: generateId('grp'),
    type: 'group',
    materialPreset: 'standard',
    baseSize: { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d }
  };

  state.objects.push(group);
  selectObject(group);
  pushHistory();
  markUnsaved();
  showToast(`Grouped ${targets.length} objects into "${group.name}"`, 'success');
}

export function ungroupSelectedObject() {
  const grp = state.selectedObject;
  if (!grp || grp.userData.type !== 'group') return;
  const children = [...grp.children];
  const ungrouped = [];
  children.forEach(child => {
    scene.attach(child);
    if (!child.userData.id) child.userData.id = generateId('obj');
    state.objects.push(child);
    ungrouped.push(child);
  });
  scene.remove(grp);
  state.objects = state.objects.filter(o => o !== grp);

  state.selectedObjects = ungrouped;
  state.selectedObject = ungrouped[ungrouped.length - 1] || null;
  if (state.selectedObject) transformControls.attach(state.selectedObject);
  else transformControls.detach();
  updateSelectionBox();
  notifySelectionChange();
  renderSceneHierarchy();
  updateToolbarButtonStates();
  pushHistory();
  markUnsaved();
  showToast(`Ungrouped ${ungrouped.length} objects`, 'info');
}

export function initEditingActions() {
  document.getElementById('btn-undo').addEventListener('click', undo);
  document.getElementById('btn-redo').addEventListener('click', redo);
  document.getElementById('btn-copy').addEventListener('click', copySelectedObject);
  document.getElementById('btn-paste').addEventListener('click', pasteObject);
  document.getElementById('btn-duplicate').addEventListener('click', duplicateSelectedObject);
  document.getElementById('btn-group').addEventListener('click', groupSelectedObjects);
  document.getElementById('btn-ungroup').addEventListener('click', ungroupSelectedObject);
  document.getElementById('btn-delete').addEventListener('click', deleteSelectedObject);
}

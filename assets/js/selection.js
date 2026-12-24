import * as THREE from 'three';
import { state, updateToolbarButtonStates } from './state.js';
import { showToast } from './utils.js';
import {
  scene,
  camera,
  renderer,
  orbitControls,
  transformControls,
  raycaster,
  pointer,
  isGizmoDragging
} from './workspace.js';

let selectionBoxHelper = null;
let extraSelectionHelpers = [];
const selectionListeners = [];

export function onSelectionChange(cb) {
  selectionListeners.push(cb);
}

export function notifySelectionChange() {
  for (const cb of selectionListeners) {
    cb();
  }
}

export function updateSelectionBoxFrame() {
  if (selectionBoxHelper && state.selectedObject) {
    selectionBoxHelper.update();
  }
}

export function updateSelectionBox() {
  if (selectionBoxHelper) {
    scene.remove(selectionBoxHelper);
    selectionBoxHelper.dispose();
    selectionBoxHelper = null;
  }
  for (const h of extraSelectionHelpers) {
    scene.remove(h);
    h.dispose();
  }
  extraSelectionHelpers = [];

  if (state.selectedObject) {
    selectionBoxHelper = new THREE.BoxHelper(state.selectedObject, 0x60a5fa);
    scene.add(selectionBoxHelper);
  }
  for (const obj of state.selectedObjects) {
    if (obj !== state.selectedObject) {
      const helper = new THREE.BoxHelper(obj, 0x93c5fd);
      scene.add(helper);
      extraSelectionHelpers.push(helper);
    }
  }
}

export function selectObject(obj, { additive = false } = {}) {
  if (!obj) {
    state.selectedObjects = [];
    state.selectedObject = null;
    transformControls.detach();
  } else if (additive) {
    if (state.selectedObjects.includes(obj)) {
      state.selectedObjects = state.selectedObjects.filter(o => o !== obj);
    } else {
      state.selectedObjects.push(obj);
    }
    state.selectedObject = state.selectedObjects[state.selectedObjects.length - 1] || null;
    if (state.selectedObject) transformControls.attach(state.selectedObject);
    else transformControls.detach();
  } else {
    state.selectedObjects = [obj];
    state.selectedObject = obj;
    transformControls.attach(obj);
  }
  updateSelectionBox();
  notifySelectionChange();
  updateToolbarButtonStates();
}

export function deselectObject() {
  selectObject(null);
}

export function findTopLevelObject(hitObj) {
  let curr = hitObj;
  while (curr) {
    if (state.objects.includes(curr)) return curr;
    curr = curr.parent;
  }
  return null;
}

export function setTransformMode(mode) {
  const transformModeBtns = document.querySelectorAll('.transform-mode-btn');
  transformControls.setMode(mode);
  transformModeBtns.forEach(btn => {
    const isActive = btn.dataset.transformMode === mode;
    btn.classList.toggle('bg-[#3B82F6]', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('text-[#334155]', !isActive);
  });
}

export function initSelectionControls() {
  let pointerDownPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (e.button !== 0 || isGizmoDragging()) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 5) return; // Was a camera orbit drag

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(state.objects, true);
    if (intersects.length > 0) {
      const topObj = findTopLevelObject(intersects[0].object);
      if (topObj) {
        selectObject(topObj, { additive: e.shiftKey });
      }
    } else if (!e.shiftKey) {
      deselectObject();
    }
  });

  document.querySelectorAll('.transform-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setTransformMode(btn.dataset.transformMode));
  });

  document.getElementById('btn-toggle-snap').addEventListener('click', (e) => {
    state.snapEnabled = !state.snapEnabled;
    transformControls.setTranslationSnap(state.snapEnabled ? 0.5 : null);
    transformControls.setRotationSnap(state.snapEnabled ? THREE.MathUtils.degToRad(15) : null);
    transformControls.setScaleSnap(state.snapEnabled ? 0.25 : null);
    const btn = e.currentTarget;
    btn.classList.toggle('bg-[#DBEAFE]', state.snapEnabled);
    btn.classList.toggle('text-[#1D4ED8]', state.snapEnabled);
    showToast(state.snapEnabled ? 'Snapping enabled (0.5u / 15°)' : 'Snapping disabled', 'info');
  });

  document.getElementById('btn-reset-camera').addEventListener('click', () => {
    camera.position.set(5.5, 4.5, 6.8);
    orbitControls.target.set(0, 0.35, 0);
    orbitControls.update();
    showToast('Camera view reset', 'info');
  });
}

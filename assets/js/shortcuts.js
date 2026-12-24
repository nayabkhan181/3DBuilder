import {
  copySelectedObject,
  deleteSelectedObject,
  duplicateSelectedObject,
  groupSelectedObjects,
  pasteObject,
  ungroupSelectedObject
} from './actions.js';
import { redo, undo } from './history.js';
import { saveCurrentProject } from './projectManager.js';
import { deselectObject, setTransformMode } from './selection.js';
import { state } from './state.js';

export function initKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.key === 'Escape') document.activeElement.blur();
      return;
    }

    const isCtrl = e.ctrlKey || e.metaKey;

    if (isCtrl && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      copySelectedObject();
    } else if (isCtrl && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      pasteObject();
    } else if (isCtrl && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      duplicateSelectedObject();
    } else if (isCtrl && e.key.toLowerCase() === 'g' && !e.shiftKey) {
      e.preventDefault();
      groupSelectedObjects();
    } else if (isCtrl && e.shiftKey && e.key.toLowerCase() === 'g') {
      e.preventDefault();
      ungroupSelectedObject();
    } else if (isCtrl && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if ((isCtrl && e.key.toLowerCase() === 'y') || (isCtrl && e.shiftKey && e.key.toLowerCase() === 'z')) {
      e.preventDefault();
      redo();
    } else if (isCtrl && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCurrentProject();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (state.selectedObject) {
        e.preventDefault();
        deleteSelectedObject();
      }
    } else if (e.key.toLowerCase() === 'w') {
      setTransformMode('translate');
    } else if (e.key.toLowerCase() === 'e') {
      setTransformMode('rotate');
    } else if (e.key.toLowerCase() === 'r') {
      setTransformMode('scale');
    } else if (e.key === 'Escape') {
      deselectObject();
    }
  });
}

import { FAVORITES_KEY, RECENT_KEY } from './constants.js';
import { generateId, loadStoredList } from './utils.js';

export const state = {
  projectId: generateId('proj'),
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
  favorites: loadStoredList(FAVORITES_KEY),
  recent: loadStoredList(RECENT_KEY),
  expandedCategories: new Set(['Basic Solids', 'Mechanical Parts'])
};

export function markUnsaved() {
  const saveStatusBadge = document.getElementById('save-status-badge');
  state.hasUnsavedChanges = true;
  saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Unsaved`;
  saveStatusBadge.className = 'text-[11px] text-amber-700 font-medium hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15';
}

export function markSaved() {
  const saveStatusBadge = document.getElementById('save-status-badge');
  state.hasUnsavedChanges = false;
  saveStatusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span> Saved`;
  saveStatusBadge.className = 'text-[11px] text-[#15803D] font-medium hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/10';
}

export function updateToolbarButtonStates() {
  const hasSelection = Boolean(state.selectedObject);
  const canGroup = state.selectedObjects.length >= 2;
  const canUngroup = state.selectedObjects.length === 1 && state.selectedObject?.userData?.type === 'group';
  document.getElementById('btn-copy').disabled = !hasSelection;
  document.getElementById('btn-duplicate').disabled = !hasSelection;
  document.getElementById('btn-delete').disabled = !hasSelection;
  document.getElementById('btn-group').disabled = !canGroup;
  document.getElementById('btn-ungroup').disabled = !canUngroup;
  document.getElementById('btn-paste').disabled = !state.clipboard;
  document.getElementById('btn-undo').disabled = state.historyIndex <= 0;
  document.getElementById('btn-redo').disabled = state.historyIndex >= state.history.length - 1;
}

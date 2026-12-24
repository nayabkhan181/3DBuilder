import { ACTIVE_PROJECT_KEY, STORAGE_KEY } from './constants.js';
import { captureSnapshot } from './history.js';
import { serializeObject } from './objectFactory.js';
import { clearSceneObjects, createSceneObject } from './sceneOps.js';
import { markSaved, markUnsaved, state, updateToolbarButtonStates } from './state.js';
import { escapeHtml, generateId, showToast } from './utils.js';
import { camera, orbitControls } from './workspace.js';

const projectNameInput = document.getElementById('project-name-input');
const loadModal = document.getElementById('load-modal');
const savedProjectsList = document.getElementById('saved-projects-list');
const jsonFileInput = document.getElementById('json-file-input');

export function getAllSavedProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setAllSavedProjects(projectsMap) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsMap));
}

export function serializeCurrentProject() {
  return {
    id: state.projectId,
    name: state.projectName,
    updatedAt: new Date().toISOString(),
    camera: {
      position: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      target: { x: orbitControls.target.x, y: orbitControls.target.y, z: orbitControls.target.z }
    },
    objects: state.objects.map(serializeObject)
  };
}

export function saveCurrentProject({ silent = false } = {}) {
  const projects = getAllSavedProjects();
  const projData = serializeCurrentProject();
  projects[state.projectId] = projData;
  setAllSavedProjects(projects);
  localStorage.setItem(ACTIVE_PROJECT_KEY, state.projectId);
  markSaved();
  if (!silent) {
    showToast(`Saved "${state.projectName}" to LocalStorage`, 'success');
  }
}

export function loadProjectData(projData, { isImport = false } = {}) {
  state.isApplyingHistory = true;
  try {
    clearSceneObjects({ recordHistory: false });
    state.projectId = isImport ? generateId('proj') : (projData.id || generateId('proj'));
    state.projectName = projData.name || 'Imported Model';
    projectNameInput.value = state.projectName;

    if (projData.camera) {
      if (projData.camera.position) {
        camera.position.set(projData.camera.position.x, projData.camera.position.y, projData.camera.position.z);
      }
      if (projData.camera.target) {
        orbitControls.target.set(projData.camera.target.x, projData.camera.target.y, projData.camera.target.z);
      }
      orbitControls.update();
    }

    const objs = Array.isArray(projData.objects) ? projData.objects : [];
    for (const objData of objs) {
      createSceneObject(objData, { selectAfter: false, recordHistory: false });
    }
  } finally {
    state.isApplyingHistory = false;
  }

  // Reset history for loaded project
  state.history = [JSON.stringify(captureSnapshot())];
  state.historyIndex = 0;
  updateToolbarButtonStates();
  localStorage.setItem(ACTIVE_PROJECT_KEY, state.projectId);
  if (isImport) {
    saveCurrentProject({ silent: true });
  } else {
    markSaved();
  }
}

export function createNewProject() {
  const projects = getAllSavedProjects();
  const count = Object.keys(projects).length + 1;
  state.projectId = generateId('proj');
  state.projectName = `Untitled Model ${count}`;
  projectNameInput.value = state.projectName;

  state.isApplyingHistory = true;
  clearSceneObjects({ recordHistory: false });
  state.isApplyingHistory = false;

  camera.position.set(6.5, 5.5, 7.5);
  orbitControls.target.set(0, 0, 0);
  orbitControls.update();

  state.history = [JSON.stringify(captureSnapshot())];
  state.historyIndex = 0;
  updateToolbarButtonStates();
  saveCurrentProject({ silent: true });
  showToast(`Created new project "${state.projectName}"`, 'success');
}

function renderSavedProjectsList() {
  const projects = Object.values(getAllSavedProjects()).sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );

  if (projects.length === 0) {
    savedProjectsList.innerHTML = `
      <div class="text-center py-10 text-[#64748B] text-xs">
        No saved models found in LocalStorage yet. Click Save to store your current model.
      </div>
    `;
    return;
  }

  savedProjectsList.innerHTML = projects.map(p => {
    const isCurrent = p.id === state.projectId;
    const dateStr = new Date(p.updatedAt).toLocaleString();
    const objCount = Array.isArray(p.objects) ? p.objects.length : 0;
    return `
      <div class="${isCurrent ? 'bg-[#EFF6FF] border-[#60A5FA]' : 'bg-[#F8FAFC] border-[#E2E8F0]'} border rounded-xl p-3 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-[#334155] truncate">${escapeHtml(p.name)}</span>
            ${isCurrent ? '<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8]">Active</span>' : ''}
          </div>
          <div class="text-[11px] text-[#64748B] mt-0.5">
            ${objCount} object${objCount === 1 ? '' : 's'} • Updated ${dateStr}
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button data-action="load" data-id="${p.id}" class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#3B82F6] hover:bg-[#2563EB] text-white transition">Load</button>
          <button data-action="rename" data-id="${p.id}" title="Rename" class="px-2 py-1.5 rounded-lg text-xs font-medium bg-[#FFFFFF] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#334155] transition">Rename</button>
          <button data-action="delete" data-id="${p.id}" title="Delete" class="px-2 py-1.5 rounded-lg text-xs font-medium bg-[#EF4444]/10 hover:bg-[#EF4444]/20 border border-[#EF4444]/25 text-[#EF4444] transition">Delete</button>
        </div>
      </div>
    `;
  }).join('');

  savedProjectsList.querySelectorAll('button[data-action]').forEach(btn => {
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    btn.addEventListener('click', () => {
      const projectsMap = getAllSavedProjects();
      const target = projectsMap[id];
      if (!target) return;

      if (action === 'load') {
        loadProjectData(target);
        closeLoadModal();
        showToast(`Loaded "${target.name}"`, 'success');
      } else if (action === 'rename') {
        const nextName = prompt('Enter new model name:', target.name);
        if (nextName && nextName.trim()) {
          target.name = nextName.trim();
          target.updatedAt = new Date().toISOString();
          setAllSavedProjects(projectsMap);
          if (id === state.projectId) {
            state.projectName = target.name;
            projectNameInput.value = target.name;
          }
          renderSavedProjectsList();
          showToast(`Renamed model to "${target.name}"`, 'success');
        }
      } else if (action === 'delete') {
        delete projectsMap[id];
        setAllSavedProjects(projectsMap);
        renderSavedProjectsList();
        showToast(`Deleted "${target.name}"`, 'info');
      }
    });
  });
}

export function openLoadModal() {
  renderSavedProjectsList();
  loadModal.classList.remove('hidden');
}

export function closeLoadModal() {
  loadModal.classList.add('hidden');
}

export function exportModelAsJson() {
  const data = serializeCurrentProject();
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (state.projectName || '3d-model').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  a.href = url;
  a.download = `${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Exported "${safeName}.json"`, 'success');
}

export function triggerImportJson() {
  jsonFileInput.value = '';
  jsonFileInput.click();
}

export function initProjectManager() {
  projectNameInput.addEventListener('input', () => {
    state.projectName = projectNameInput.value.trim() || 'Untitled Model';
    markUnsaved();
  });

  projectNameInput.addEventListener('change', () => {
    projectNameInput.value = state.projectName;
    saveCurrentProject({ silent: true });
  });

  jsonFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || !Array.isArray(parsed.objects)) {
          throw new Error('Invalid 3D Builder JSON format');
        }
        loadProjectData(parsed, { isImport: true });
        closeLoadModal();
        showToast(`Imported "${parsed.name || file.name}"`, 'success');
      } catch (err) {
        showToast(`Import failed: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-new').addEventListener('click', createNewProject);
  document.getElementById('btn-save').addEventListener('click', () => saveCurrentProject());
  document.getElementById('btn-load').addEventListener('click', openLoadModal);
  document.getElementById('close-load-modal').addEventListener('click', closeLoadModal);
  document.getElementById('modal-new-project').addEventListener('click', () => {
    createNewProject();
    closeLoadModal();
  });
  document.getElementById('btn-export').addEventListener('click', exportModelAsJson);
  document.getElementById('btn-import-json').addEventListener('click', triggerImportJson);
  document.getElementById('modal-import-json').addEventListener('click', triggerImportJson);

  loadModal.addEventListener('click', (e) => {
    if (e.target === loadModal) closeLoadModal();
  });
}

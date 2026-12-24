(() => {
  const App = (window.App3D = window.App3D || {});

  const projectNameInput = document.getElementById('project-name-input');
  const loadModal = document.getElementById('load-modal');
  const savedProjectsList = document.getElementById('saved-projects-list');
  const jsonFileInput = document.getElementById('json-file-input');

  App.getAllSavedProjects = function getAllSavedProjects() {
    try {
      const raw = localStorage.getItem(App.STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  function setAllSavedProjects(projectsMap) {
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(projectsMap));
  }

  App.serializeCurrentProject = function serializeCurrentProject() {
    return {
      id: App.state.projectId,
      name: App.state.projectName,
      updatedAt: new Date().toISOString(),
      camera: {
        position: { x: App.camera.position.x, y: App.camera.position.y, z: App.camera.position.z },
        target: { x: App.orbitControls.target.x, y: App.orbitControls.target.y, z: App.orbitControls.target.z }
      },
      objects: App.state.objects.map(App.serializeObject)
    };
  };

  App.saveCurrentProject = function saveCurrentProject({ silent = false } = {}) {
    const projects = App.getAllSavedProjects();
    const projData = App.serializeCurrentProject();
    projects[App.state.projectId] = projData;
    setAllSavedProjects(projects);
    localStorage.setItem(App.ACTIVE_PROJECT_KEY, App.state.projectId);
    App.markSaved();
    if (!silent) {
      App.showToast(`Saved "${App.state.projectName}" to LocalStorage`, 'success');
    }
  };

  App.loadProjectData = function loadProjectData(projData, { isImport = false } = {}) {
    App.state.isApplyingHistory = true;
    try {
      App.clearSceneObjects({ recordHistory: false });
      App.state.projectId = isImport ? App.generateId('proj') : (projData.id || App.generateId('proj'));
      App.state.projectName = projData.name || 'Imported Model';
      projectNameInput.value = App.state.projectName;

      if (projData.camera) {
        if (projData.camera.position) {
          App.camera.position.set(projData.camera.position.x, projData.camera.position.y, projData.camera.position.z);
        }
        if (projData.camera.target) {
          App.orbitControls.target.set(projData.camera.target.x, projData.camera.target.y, projData.camera.target.z);
        }
        App.orbitControls.update();
      }

      const objs = Array.isArray(projData.objects) ? projData.objects : [];
      for (const objData of objs) {
        App.createSceneObject(objData, { selectAfter: false, recordHistory: false });
      }
    } finally {
      App.state.isApplyingHistory = false;
    }

    App.state.history = [JSON.stringify(App.captureSnapshot())];
    App.state.historyIndex = 0;
    App.updateToolbarButtonStates();
    localStorage.setItem(App.ACTIVE_PROJECT_KEY, App.state.projectId);
    if (isImport) {
      App.saveCurrentProject({ silent: true });
    } else {
      App.markSaved();
    }
  };

  App.createNewProject = function createNewProject() {
    const projects = App.getAllSavedProjects();
    const count = Object.keys(projects).length + 1;
    App.state.projectId = App.generateId('proj');
    App.state.projectName = `Untitled Model ${count}`;
    projectNameInput.value = App.state.projectName;

    App.state.isApplyingHistory = true;
    App.clearSceneObjects({ recordHistory: false });
    App.state.isApplyingHistory = false;

    App.camera.position.set(6.5, 5.5, 7.5);
    App.orbitControls.target.set(0, 0, 0);
    App.orbitControls.update();

    App.state.history = [JSON.stringify(App.captureSnapshot())];
    App.state.historyIndex = 0;
    App.updateToolbarButtonStates();
    App.saveCurrentProject({ silent: true });
    App.showToast(`Created new project "${App.state.projectName}"`, 'success');
  };

  function renderSavedProjectsList() {
    const projects = Object.values(App.getAllSavedProjects()).sort(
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
      const isCurrent = p.id === App.state.projectId;
      const dateStr = new Date(p.updatedAt).toLocaleString();
      const objCount = Array.isArray(p.objects) ? p.objects.length : 0;
      return `
        <div class="${isCurrent ? 'bg-[#EFF6FF] border-[#60A5FA]' : 'bg-[#F8FAFC] border-[#E2E8F0]'} border rounded-xl p-3 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-[#334155] truncate">${App.escapeHtml(p.name)}</span>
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
        const projectsMap = App.getAllSavedProjects();
        const target = projectsMap[id];
        if (!target) return;

        if (action === 'load') {
          App.loadProjectData(target);
          App.closeLoadModal();
          App.showToast(`Loaded "${target.name}"`, 'success');
        } else if (action === 'rename') {
          const nextName = prompt('Enter new model name:', target.name);
          if (nextName && nextName.trim()) {
            target.name = nextName.trim();
            target.updatedAt = new Date().toISOString();
            setAllSavedProjects(projectsMap);
            if (id === App.state.projectId) {
              App.state.projectName = target.name;
              projectNameInput.value = target.name;
            }
            renderSavedProjectsList();
            App.showToast(`Renamed model to "${target.name}"`, 'success');
          }
        } else if (action === 'delete') {
          delete projectsMap[id];
          setAllSavedProjects(projectsMap);
          renderSavedProjectsList();
          App.showToast(`Deleted "${target.name}"`, 'info');
        }
      });
    });
  }

  App.openLoadModal = function openLoadModal() {
    renderSavedProjectsList();
    loadModal.classList.remove('hidden');
  };

  App.closeLoadModal = function closeLoadModal() {
    loadModal.classList.add('hidden');
  };

  App.exportModelAsJson = function exportModelAsJson() {
    const data = App.serializeCurrentProject();
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (App.state.projectName || '3d-model').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
    a.href = url;
    a.download = `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    App.showToast(`Exported "${safeName}.json"`, 'success');
  };

  App.triggerImportJson = function triggerImportJson() {
    jsonFileInput.value = '';
    jsonFileInput.click();
  };

  App.initProjectManager = function initProjectManager() {
    projectNameInput.addEventListener('input', () => {
      App.state.projectName = projectNameInput.value.trim() || 'Untitled Model';
      App.markUnsaved();
    });

    projectNameInput.addEventListener('change', () => {
      projectNameInput.value = App.state.projectName;
      App.saveCurrentProject({ silent: true });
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
          App.loadProjectData(parsed, { isImport: true });
          App.closeLoadModal();
          App.showToast(`Imported "${parsed.name || file.name}"`, 'success');
        } catch (err) {
          App.showToast(`Import failed: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-new').addEventListener('click', App.createNewProject);
    document.getElementById('btn-save').addEventListener('click', () => App.saveCurrentProject());
    document.getElementById('btn-load').addEventListener('click', App.openLoadModal);
    document.getElementById('close-load-modal').addEventListener('click', App.closeLoadModal);
    document.getElementById('modal-new-project').addEventListener('click', () => {
      App.createNewProject();
      App.closeLoadModal();
    });
    document.getElementById('btn-export').addEventListener('click', App.exportModelAsJson);
    document.getElementById('btn-import-json').addEventListener('click', App.triggerImportJson);
    document.getElementById('modal-import-json').addEventListener('click', App.triggerImportJson);

    loadModal.addEventListener('click', (e) => {
      if (e.target === loadModal) App.closeLoadModal();
    });
  };
})();

(() => {
  const App = (window.App3D = window.App3D || {});

  const projectNameInput = document.getElementById('project-name-input');
  const loadModal = document.getElementById('load-modal');
  const savedProjectsList = document.getElementById('saved-projects-list');
  const templatesList = document.getElementById('templates-list');
  const jsonFileInput = document.getElementById('json-file-input');
  const exportMenu = document.getElementById('export-menu');
  const sceneSettingsModal = document.getElementById('scene-settings-modal');

  function getSafeSlug() {
    return (App.state.projectName || '3d-model').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  App.getAllSavedProjects = function getAllSavedProjects() {
    return App.getCachedProjects ? App.getCachedProjects() : {};
  };

  function setAllSavedProjects(projectsMap) {
    return App.saveCachedProjects ? App.saveCachedProjects(projectsMap) : false;
  }

  App.serializeCurrentProject = function serializeCurrentProject() {
    return {
      id: App.state.projectId,
      name: App.state.projectName,
      updatedAt: new Date().toISOString(),
      sceneSettings: { ...App.state.sceneSettings },
      camera: {
        position: { x: App.camera.position.x, y: App.camera.position.y, z: App.camera.position.z },
        target: { x: App.orbitControls.target.x, y: App.orbitControls.target.y, z: App.orbitControls.target.z }
      },
      objects: App.state.objects.map(App.serializeObject)
    };
  };

  App.saveCurrentProject = function saveCurrentProject({ silent = false } = {}) {
    const projects = { ...App.getAllSavedProjects() };
    projects[App.state.projectId] = App.serializeCurrentProject();
    setAllSavedProjects(projects);
    try { localStorage.setItem(App.ACTIVE_PROJECT_KEY, App.state.projectId); } catch {}
    App.markSaved();
    if (!silent) {
      App.showToast(`Saved "${App.state.projectName}"`, 'success');
    }
  };

  App.loadProjectData = function loadProjectData(projData, { isImport = false } = {}) {
    App.state.isApplyingHistory = true;
    try {
      App.clearSceneObjects({ recordHistory: false });
      App.state.projectId = isImport ? App.generateId('proj') : (projData.id || App.generateId('proj'));
      App.state.projectName = projData.name || 'Imported Model';
      projectNameInput.value = App.state.projectName;

      if (projData.sceneSettings && App.applySceneSettings) {
        App.applySceneSettings(projData.sceneSettings);
      }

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
    try { localStorage.setItem(App.ACTIVE_PROJECT_KEY, App.state.projectId); } catch {}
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

    App.camera.position.set(5.5, 4.5, 6.8);
    App.orbitControls.target.set(0, 0.35, 0);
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
          No saved models found yet. Click Save to store your current model.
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
        const projectsMap = { ...App.getAllSavedProjects() };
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

  function renderTemplatesList() {
    if (!templatesList || !App.STARTER_TEMPLATES) return;
    templatesList.innerHTML = App.STARTER_TEMPLATES.map(tpl => `
      <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm font-medium text-[#334155]">${App.escapeHtml(tpl.name)}</div>
          <div class="text-[11px] text-[#64748B] mt-0.5">${App.escapeHtml(tpl.description)}</div>
        </div>
        <button data-tpl-id="${tpl.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#3B82F6] hover:bg-[#2563EB] text-white shrink-0 transition">
          Use Template
        </button>
      </div>
    `).join('');

    templatesList.querySelectorAll('[data-tpl-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tpl = App.STARTER_TEMPLATES.find(t => t.id === btn.dataset.tplId);
        if (!tpl) return;
        App.loadProjectData({
          name: tpl.name,
          objects: tpl.objects.map(o => ({ ...o, id: App.generateId('obj') }))
        }, { isImport: true });
        App.closeLoadModal();
        App.showToast(`Loaded template "${tpl.name}"`, 'success');
      });
    });
  }

  function switchModalTab(tab) {
    const isSaved = tab === 'saved';
    savedProjectsList?.classList.toggle('hidden', !isSaved);
    templatesList?.classList.toggle('hidden', isSaved);
    document.getElementById('tab-saved-projects')?.classList.toggle('bg-[#3B82F6]', isSaved);
    document.getElementById('tab-saved-projects')?.classList.toggle('text-white', isSaved);
    document.getElementById('tab-templates')?.classList.toggle('bg-[#3B82F6]', !isSaved);
    document.getElementById('tab-templates')?.classList.toggle('text-white', !isSaved);
  }

  App.openLoadModal = function openLoadModal(defaultTab = 'saved') {
    renderSavedProjectsList();
    renderTemplatesList();
    switchModalTab(defaultTab);
    loadModal.classList.remove('hidden');
  };

  App.closeLoadModal = function closeLoadModal() {
    loadModal.classList.add('hidden');
  };

  function buildExportGroup() {
    const THREE = App.THREE;
    const exportGroup = new THREE.Group();
    App.state.objects.forEach(obj => {
      if (obj.visible && !obj.userData?.isHole) exportGroup.add(obj.clone(true));
    });
    return exportGroup;
  }

  App.exportModelAsJson = function exportModelAsJson() {
    const data = App.serializeCurrentProject();
    const safeName = getSafeSlug();
    downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${safeName}.json`);
    App.showToast(`Exported "${safeName}.json"`, 'success');
  };

  App.exportModelAsGlb = function exportModelAsGlb() {
    if (!App.GLTFExporter) {
      App.showToast('GLB exporter unavailable (check network)', 'error');
      return;
    }
    if (App.state.objects.length === 0) {
      App.showToast('Add at least one object before exporting', 'info');
      return;
    }
    const exporter = new App.GLTFExporter();
    const safeName = getSafeSlug();
    exporter.parse(
      buildExportGroup(),
      (result) => {
        downloadBlob(new Blob([result], { type: 'model/gltf-binary' }), `${safeName}.glb`);
        App.showToast(`Exported "${safeName}.glb"`, 'success');
      },
      (err) => App.showToast(`GLB export failed: ${err?.message || err}`, 'error'),
      { binary: true }
    );
  };

  App.exportModelAsStl = function exportModelAsStl() {
    if (!App.STLExporter) {
      App.showToast('STL exporter unavailable (check network)', 'error');
      return;
    }
    if (App.state.objects.length === 0) {
      App.showToast('Add at least one object before exporting', 'info');
      return;
    }
    const exporter = new App.STLExporter();
    const safeName = getSafeSlug();
    const buffer = exporter.parse(buildExportGroup(), { binary: true });
    downloadBlob(new Blob([buffer], { type: 'application/octet-stream' }), `${safeName}.stl`);
    App.showToast(`Exported "${safeName}.stl"`, 'success');
  };

  App.exportModelAsObj = function exportModelAsObj() {
    if (!App.OBJExporter) {
      App.showToast('OBJ exporter unavailable (check network)', 'error');
      return;
    }
    if (App.state.objects.length === 0) {
      App.showToast('Add at least one object before exporting', 'info');
      return;
    }
    const exporter = new App.OBJExporter();
    const safeName = getSafeSlug();
    const objText = exporter.parse(buildExportGroup());
    downloadBlob(new Blob([objText], { type: 'text/plain' }), `${safeName}.obj`);
    App.showToast(`Exported "${safeName}.obj"`, 'success');
  };

  App.exportViewportPng = function exportViewportPng() {
    if (!App.renderer || !App.scene || !App.camera) return;
    App.setHelpersVisibleForCapture?.(false);
    App.renderer.render(App.scene, App.camera);
    const dataUrl = App.renderer.domElement.toDataURL('image/png');
    App.setHelpersVisibleForCapture?.(true);
    App.renderer.render(App.scene, App.camera);

    const a = document.createElement('a');
    const safeName = getSafeSlug();
    a.href = dataUrl;
    a.download = `${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    App.showToast(`Saved "${safeName}.png"`, 'success');
  };

  App.triggerImportJson = function triggerImportJson() {
    jsonFileInput.value = '';
    jsonFileInput.click();
  };

  function normalizeAndSeatImportedRoot(rootObj, fileName) {
    const THREE = App.THREE;
    rootObj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rootObj);
    if (!box.isEmpty()) {
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scaleFactor = maxDim > 6 ? 3 / maxDim : 1;
      rootObj.scale.multiplyScalar(scaleFactor);
      rootObj.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(rootObj);
      const scaledCenter = new THREE.Vector3();
      scaledBox.getCenter(scaledCenter);
      rootObj.position.x -= scaledCenter.x;
      rootObj.position.z -= scaledCenter.z;
      rootObj.position.y -= scaledBox.min.y;
    }

    rootObj.traverse(c => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });

    const baseMetrics = App.computeLocalBaseSize(rootObj);
    rootObj.name = fileName.replace(/\.[^/.]+$/, '');
    rootObj.userData = {
      id: App.generateId('imp'),
      type: 'imported',
      locked: false,
      materialPreset: 'standard',
      texturePreset: 'none',
      textureRepeat: 1,
      customTextureDataUrl: null,
      baseSize: { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d },
      baseMinY: baseMetrics.minY
    };

    App.scene.add(rootObj);
    App.state.objects.push(rootObj);
    App.renderSceneHierarchy();
    App.selectObject(rootObj);
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Imported "${fileName}"`, 'success');
  }

  function handleImportedFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const THREE = App.THREE;

    if (ext === 'json') {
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
    } else if (ext === 'glb' || ext === 'gltf') {
      if (!App.GLTFLoader) {
        App.showToast('GLTF loader unavailable (check network)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        new App.GLTFLoader().parse(
          ev.target.result,
          '',
          (gltf) => normalizeAndSeatImportedRoot(gltf.scene, file.name),
          (err) => App.showToast(`GLTF import failed: ${err?.message || err}`, 'error')
        );
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === 'stl') {
      if (!App.STLLoader) {
        App.showToast('STL loader unavailable (check network)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const geo = new App.STLLoader().parse(ev.target.result);
          const mat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4, metalness: 0.15 });
          normalizeAndSeatImportedRoot(new THREE.Mesh(geo, mat), file.name);
        } catch (err) {
          App.showToast(`STL import failed: ${err.message}`, 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === 'obj') {
      if (!App.OBJLoader) {
        App.showToast('OBJ loader unavailable (check network)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const grp = new App.OBJLoader().parse(ev.target.result);
          normalizeAndSeatImportedRoot(grp, file.name);
        } catch (err) {
          App.showToast(`OBJ import failed: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    } else {
      App.showToast(`Unsupported file format ".${ext}"`, 'error');
    }
  }

  function syncSceneSettingsForm() {
    const s = App.state.sceneSettings;
    const bgEl = document.getElementById('scene-bg-color');
    const platEl = document.getElementById('scene-show-platform');
    const shadEl = document.getElementById('scene-shadows');
    const ambEl = document.getElementById('scene-ambient');
    const ambVal = document.getElementById('scene-ambient-val');
    const sunEl = document.getElementById('scene-sun');
    const sunVal = document.getElementById('scene-sun-val');
    if (bgEl) bgEl.value = s.background;
    if (platEl) platEl.checked = Boolean(s.showPlatform);
    if (shadEl) shadEl.checked = Boolean(s.shadows);
    if (ambEl) ambEl.value = s.ambientIntensity;
    if (ambVal) ambVal.textContent = Number(s.ambientIntensity).toFixed(2);
    if (sunEl) sunEl.value = s.sunIntensity;
    if (sunVal) sunVal.textContent = Number(s.sunIntensity).toFixed(2);
  }

  App.openSceneSettingsModal = function openSceneSettingsModal() {
    if (!sceneSettingsModal) return;
    syncSceneSettingsForm();
    sceneSettingsModal.classList.remove('hidden');
  };

  App.closeSceneSettingsModal = function closeSceneSettingsModal() {
    sceneSettingsModal?.classList.add('hidden');
  };

  App.toggleTurntableMode = function toggleTurntableMode(forceState) {
    const active = typeof forceState === 'boolean' ? forceState : !App.state.turntableActive;
    App.state.turntableActive = active;
    document.getElementById('left-sidebar')?.classList.toggle('hidden', active);
    document.getElementById('right-sidebar')?.classList.toggle('hidden', active);
    document.getElementById('turntable-banner')?.classList.toggle('hidden', !active);
    App.setHelpersVisibleForCapture?.(!active);
    App.resizeThreeViewport?.();
    setTimeout(() => App.resizeThreeViewport?.(), 60);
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
      if (file) handleImportedFile(file);
    });

    document.getElementById('btn-new').addEventListener('click', App.createNewProject);
    document.getElementById('btn-save').addEventListener('click', () => App.saveCurrentProject());
    document.getElementById('btn-load').addEventListener('click', () => App.openLoadModal('saved'));
    document.getElementById('close-load-modal').addEventListener('click', App.closeLoadModal);
    document.getElementById('tab-saved-projects')?.addEventListener('click', () => switchModalTab('saved'));
    document.getElementById('tab-templates')?.addEventListener('click', () => switchModalTab('templates'));
    document.getElementById('modal-new-project').addEventListener('click', () => {
      App.createNewProject();
      App.closeLoadModal();
    });
    document.getElementById('btn-import-json').addEventListener('click', App.triggerImportJson);
    document.getElementById('modal-import-json').addEventListener('click', App.triggerImportJson);

    document.getElementById('btn-turntable')?.addEventListener('click', () => App.toggleTurntableMode());
    document.getElementById('btn-exit-turntable')?.addEventListener('click', () => App.toggleTurntableMode(false));
    document.getElementById('btn-turntable-snapshot')?.addEventListener('click', App.exportViewportPng);

    // Export dropdown menu
    const btnExport = document.getElementById('btn-export');
    if (exportMenu) {
      btnExport.addEventListener('click', (e) => {
        e.stopPropagation();
        exportMenu.classList.toggle('hidden');
      });
      document.addEventListener('click', (e) => {
        if (!exportMenu.contains(e.target) && e.target !== btnExport) {
          exportMenu.classList.add('hidden');
        }
      });
      document.getElementById('btn-export-json')?.addEventListener('click', () => { exportMenu.classList.add('hidden'); App.exportModelAsJson(); });
      document.getElementById('btn-export-glb')?.addEventListener('click', () => { exportMenu.classList.add('hidden'); App.exportModelAsGlb(); });
      document.getElementById('btn-export-stl')?.addEventListener('click', () => { exportMenu.classList.add('hidden'); App.exportModelAsStl(); });
      document.getElementById('btn-export-obj')?.addEventListener('click', () => { exportMenu.classList.add('hidden'); App.exportModelAsObj(); });
      document.getElementById('btn-export-png')?.addEventListener('click', () => { exportMenu.classList.add('hidden'); App.exportViewportPng(); });
    } else {
      btnExport.addEventListener('click', App.exportModelAsJson);
    }

    loadModal.addEventListener('click', (e) => {
      if (e.target === loadModal) App.closeLoadModal();
    });

    // Scene settings modal
    document.getElementById('btn-scene-settings')?.addEventListener('click', App.openSceneSettingsModal);
    document.getElementById('close-scene-settings')?.addEventListener('click', App.closeSceneSettingsModal);
    sceneSettingsModal?.addEventListener('click', (e) => {
      if (e.target === sceneSettingsModal) App.closeSceneSettingsModal();
    });

    document.getElementById('scene-bg-color')?.addEventListener('input', (e) => {
      App.applySceneSettings({ background: e.target.value });
      App.markUnsaved();
    });
    document.getElementById('scene-show-platform')?.addEventListener('change', (e) => {
      App.applySceneSettings({ showPlatform: e.target.checked });
      App.markUnsaved();
    });
    document.getElementById('scene-shadows')?.addEventListener('change', (e) => {
      App.applySceneSettings({ shadows: e.target.checked });
      App.markUnsaved();
    });
    document.getElementById('scene-ambient')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      document.getElementById('scene-ambient-val').textContent = v.toFixed(2);
      App.applySceneSettings({ ambientIntensity: v });
      App.markUnsaved();
    });
    document.getElementById('scene-sun')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      document.getElementById('scene-sun-val').textContent = v.toFixed(2);
      App.applySceneSettings({ sunIntensity: v });
      App.markUnsaved();
    });
    document.getElementById('btn-reset-scene-settings')?.addEventListener('click', () => {
      App.applySceneSettings({
        background: App.state.theme === 'dark' ? '#1e293b' : '#F1F5F9',
        showPlatform: true,
        shadows: true,
        ambientIntensity: 0.72,
        sunIntensity: 1.15
      });
      syncSceneSettingsForm();
      App.markUnsaved();
      App.showToast('Scene settings reset', 'info');
    });
  };
})();

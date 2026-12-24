(() => {
  const App = (window.App3D = window.App3D || {});

  let selectionBoxHelper = null;
  let extraSelectionHelpers = [];
  const selectionListeners = [];

  App.onSelectionChange = function onSelectionChange(cb) {
    selectionListeners.push(cb);
  };

  App.notifySelectionChange = function notifySelectionChange() {
    for (const cb of selectionListeners) {
      cb();
    }
  };

  App.updateSelectionBoxFrame = function updateSelectionBoxFrame() {
    if (selectionBoxHelper && App.state.selectedObject) {
      selectionBoxHelper.update();
    }
  };

  App.updateSelectionBox = function updateSelectionBox() {
    const THREE = App.THREE;
    if (selectionBoxHelper) {
      App.scene.remove(selectionBoxHelper);
      selectionBoxHelper.dispose();
      selectionBoxHelper = null;
    }
    for (const h of extraSelectionHelpers) {
      App.scene.remove(h);
      h.dispose();
    }
    extraSelectionHelpers = [];

    if (App.state.selectedObject) {
      selectionBoxHelper = new THREE.BoxHelper(App.state.selectedObject, 0x60a5fa);
      App.scene.add(selectionBoxHelper);
    }
    for (const obj of App.state.selectedObjects) {
      if (obj !== App.state.selectedObject) {
        const helper = new THREE.BoxHelper(obj, 0x93c5fd);
        App.scene.add(helper);
        extraSelectionHelpers.push(helper);
      }
    }
  };

  function attachTransformIfUnlocked(obj) {
    if (obj && obj.visible && !obj.userData?.locked) {
      App.transformControls.attach(obj);
    } else {
      App.transformControls.detach();
    }
  }

  function getActivePickPool() {
    return App.state.isolatedGroup ? App.state.isolatedGroup.children : App.state.objects;
  }

  App.selectObject = function selectObject(obj, { additive = false } = {}) {
    if (!obj) {
      App.state.selectedObjects = [];
      App.state.selectedObject = null;
      App.transformControls.detach();
    } else if (additive) {
      if (App.state.selectedObjects.includes(obj)) {
        App.state.selectedObjects = App.state.selectedObjects.filter(o => o !== obj);
      } else {
        App.state.selectedObjects.push(obj);
      }
      App.state.selectedObject = App.state.selectedObjects[App.state.selectedObjects.length - 1] || null;
      attachTransformIfUnlocked(App.state.selectedObject);
    } else {
      App.state.selectedObjects = [obj];
      App.state.selectedObject = obj;
      attachTransformIfUnlocked(obj);
    }
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.updateToolbarButtonStates();
  };

  App.deselectObject = function deselectObject() {
    App.selectObject(null);
  };

  App.selectAllObjects = function selectAllObjects() {
    const pool = getActivePickPool().filter(o => o.visible && !o.userData?.locked);
    if (pool.length === 0) return;
    App.state.selectedObjects = [...pool];
    App.state.selectedObject = pool[pool.length - 1];
    attachTransformIfUnlocked(App.state.selectedObject);
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.updateToolbarButtonStates();
    App.showToast(`Selected ${pool.length} objects`, 'info');
  };

  App.invertSelection = function invertSelection() {
    const pool = getActivePickPool().filter(o => o.visible && !o.userData?.locked);
    const next = pool.filter(o => !App.state.selectedObjects.includes(o));
    App.state.selectedObjects = next;
    App.state.selectedObject = next[next.length - 1] || null;
    attachTransformIfUnlocked(App.state.selectedObject);
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.updateToolbarButtonStates();
  };

  App.findTopLevelObject = function findTopLevelObject(hitObj) {
    const pool = getActivePickPool();
    let curr = hitObj;
    while (curr) {
      if (pool.includes(curr)) return curr;
      curr = curr.parent;
    }
    return null;
  };

  App.enterGroupIsolation = function enterGroupIsolation(grp) {
    if (!grp || grp.userData?.type !== 'group') return;
    App.state.isolatedGroup = grp;
    App.state.expandedGroups.add(grp.userData.id);
    const banner = document.getElementById('isolation-banner');
    const bannerName = document.getElementById('isolation-group-name');
    if (banner && bannerName) {
      bannerName.textContent = grp.name;
      banner.classList.remove('hidden');
    }
    const firstChild = grp.children[0] || null;
    App.selectObject(firstChild);
    App.showToast(`Editing inside "${grp.name}" (Esc to exit)`, 'info');
  };

  App.exitGroupIsolation = function exitGroupIsolation() {
    const grp = App.state.isolatedGroup;
    if (!grp) return;
    App.state.isolatedGroup = null;
    const baseMetrics = App.computeLocalBaseSize(grp);
    grp.userData.baseSize = { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d };
    grp.userData.baseMinY = baseMetrics.minY;
    document.getElementById('isolation-banner')?.classList.add('hidden');
    App.selectObject(grp);
  };

  App.setTransformMode = function setTransformMode(mode) {
    App.state.transformMode = mode;
    const transformModeBtns = document.querySelectorAll('.transform-mode-btn');
    App.transformControls.setMode(mode);
    transformModeBtns.forEach(btn => {
      const isActive = btn.dataset.transformMode === mode;
      btn.classList.toggle('bg-[#3B82F6]', isActive);
      btn.classList.toggle('text-white', isActive);
      btn.classList.toggle('text-[#334155]', !isActive);
    });
    App.updateStatusBar();
  };

  App.setCameraPreset = function setCameraPreset(preset) {
    const target = App.orbitControls.target;
    if (preset === 'top') {
      App.camera.position.set(target.x, target.y + 11, target.z + 0.01);
    } else if (preset === 'front') {
      App.camera.position.set(target.x, target.y + 2.2, target.z + 10);
    } else if (preset === 'side') {
      App.camera.position.set(target.x + 10, target.y + 2.2, target.z);
    } else {
      App.camera.position.set(5.5, 4.5, 6.8);
      App.orbitControls.target.set(0, 0.35, 0);
    }
    App.orbitControls.update();
  };

  App.focusSelectedObject = function focusSelectedObject() {
    const THREE = App.THREE;
    const obj = App.state.selectedObject;
    if (!obj) return;
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 1);
    const dist = maxDim * 2.4 + 1.5;
    const dir = App.camera.position.clone().sub(App.orbitControls.target).normalize();
    if (dir.lengthSq() < 0.001) dir.set(1, 0.8, 1).normalize();
    App.orbitControls.target.copy(center);
    App.camera.position.copy(center).addScaledVector(dir, dist);
    App.orbitControls.update();
    App.showToast(`Focused on "${obj.name}"`, 'info');
  };

  App.setHelpersVisibleForCapture = function setHelpersVisibleForCapture(visible) {
    if (App.transformControls) App.transformControls.visible = visible;
    if (selectionBoxHelper) selectionBoxHelper.visible = visible;
    for (const h of extraSelectionHelpers) h.visible = visible;
  };

  App.initSelectionControls = function initSelectionControls() {
    const THREE = App.THREE;
    let pointerDownPos = { x: 0, y: 0 };
    let isMarquee = false;
    const marqueeBox = document.getElementById('marquee-box');

    App.renderer.domElement.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (e.button === 0 && e.shiftKey && !App.isGizmoDragging() && !App.state.measureMode) {
        const rect = App.renderer.domElement.getBoundingClientRect();
        App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        App.raycaster.setFromCamera(App.pointer, App.camera);
        const pickable = getActivePickPool().filter(o => o.visible && !o.userData?.locked);
        if (App.raycaster.intersectObjects(pickable, true).length === 0) {
          isMarquee = true;
          App.orbitControls.enabled = false;
        }
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!isMarquee || !marqueeBox) return;
      const wrapRect = App.viewportWrapper.getBoundingClientRect();
      const x1 = Math.min(pointerDownPos.x, e.clientX) - wrapRect.left;
      const y1 = Math.min(pointerDownPos.y, e.clientY) - wrapRect.top;
      const w = Math.abs(e.clientX - pointerDownPos.x);
      const h = Math.abs(e.clientY - pointerDownPos.y);
      marqueeBox.style.left = `${x1}px`;
      marqueeBox.style.top = `${y1}px`;
      marqueeBox.style.width = `${w}px`;
      marqueeBox.style.height = `${h}px`;
      marqueeBox.classList.remove('hidden');
    });

    window.addEventListener('pointerup', (e) => {
      if (!isMarquee) return;
      isMarquee = false;
      App.orbitControls.enabled = true;
      marqueeBox?.classList.add('hidden');

      const minX = Math.min(pointerDownPos.x, e.clientX);
      const maxX = Math.max(pointerDownPos.x, e.clientX);
      const minY = Math.min(pointerDownPos.y, e.clientY);
      const maxY = Math.max(pointerDownPos.y, e.clientY);
      if (maxX - minX < 6 || maxY - minY < 6) return;

      const rect = App.renderer.domElement.getBoundingClientRect();
      const pool = getActivePickPool().filter(o => o.visible && !o.userData?.locked);
      const enclosed = [];
      const worldPos = new THREE.Vector3();
      for (const obj of pool) {
        obj.getWorldPosition(worldPos);
        worldPos.project(App.camera);
        const sx = rect.left + (worldPos.x * 0.5 + 0.5) * rect.width;
        const sy = rect.top + (-worldPos.y * 0.5 + 0.5) * rect.height;
        if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
          enclosed.push(obj);
        }
      }
      if (enclosed.length > 0) {
        App.state.selectedObjects = enclosed;
        App.state.selectedObject = enclosed[enclosed.length - 1];
        attachTransformIfUnlocked(App.state.selectedObject);
        App.updateSelectionBox();
        App.notifySelectionChange();
        App.updateToolbarButtonStates();
      }
    });

    App.renderer.domElement.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || App.isGizmoDragging()) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 5) return;

      if (App.state.measureMode && App.handleMeasureClick) {
        App.handleMeasureClick(e.clientX, e.clientY);
        return;
      }

      const rect = App.renderer.domElement.getBoundingClientRect();
      App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      App.raycaster.setFromCamera(App.pointer, App.camera);
      const pickable = getActivePickPool().filter(o => o.visible && !o.userData?.locked);
      const intersects = App.raycaster.intersectObjects(pickable, true);
      if (intersects.length > 0) {
        const topObj = App.findTopLevelObject(intersects[0].object);
        if (topObj) {
          App.selectObject(topObj, { additive: e.shiftKey });
        }
      } else if (!e.shiftKey) {
        App.deselectObject();
      }
    });

    App.renderer.domElement.addEventListener('dblclick', (e) => {
      if (App.state.isolatedGroup) return;
      const rect = App.renderer.domElement.getBoundingClientRect();
      App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      App.raycaster.setFromCamera(App.pointer, App.camera);
      const pickable = App.state.objects.filter(o => o.visible && !o.userData?.locked);
      const hits = App.raycaster.intersectObjects(pickable, true);
      if (hits.length > 0) {
        const topObj = App.findTopLevelObject(hits[0].object);
        if (topObj?.userData?.type === 'group') {
          App.enterGroupIsolation(topObj);
        }
      }
    });

    document.getElementById('btn-exit-isolation')?.addEventListener('click', App.exitGroupIsolation);

    document.querySelectorAll('.transform-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => App.setTransformMode(btn.dataset.transformMode));
    });

    document.getElementById('btn-toggle-snap').addEventListener('click', (e) => {
      App.state.snapEnabled = !App.state.snapEnabled;
      App.transformControls.setTranslationSnap(App.state.snapEnabled ? 0.5 : null);
      App.transformControls.setRotationSnap(App.state.snapEnabled ? THREE.MathUtils.degToRad(15) : null);
      App.transformControls.setScaleSnap(App.state.snapEnabled ? 0.25 : null);
      const btn = e.currentTarget;
      btn.classList.toggle('bg-[#DBEAFE]', App.state.snapEnabled);
      btn.classList.toggle('text-[#1D4ED8]', App.state.snapEnabled);
      App.updateStatusBar();
      App.showToast(App.state.snapEnabled ? 'Snapping enabled (0.5u / 15°)' : 'Snapping disabled', 'info');
    });

    const btnSurfaceSnap = document.getElementById('btn-surface-snap');
    if (btnSurfaceSnap) {
      btnSurfaceSnap.classList.toggle('bg-[#DBEAFE]', App.state.surfaceSnap);
      btnSurfaceSnap.classList.toggle('text-[#1D4ED8]', App.state.surfaceSnap);
      btnSurfaceSnap.addEventListener('click', (e) => {
        App.state.surfaceSnap = !App.state.surfaceSnap;
        e.currentTarget.classList.toggle('bg-[#DBEAFE]', App.state.surfaceSnap);
        e.currentTarget.classList.toggle('text-[#1D4ED8]', App.state.surfaceSnap);
        App.updateStatusBar();
        App.showToast(App.state.surfaceSnap ? 'Place on Surface enabled' : 'Place on Floor only', 'info');
      });
    }

    const btnGrid = document.getElementById('btn-toggle-grid');
    if (btnGrid) {
      btnGrid.addEventListener('click', (e) => {
        App.state.gridVisible = !App.state.gridVisible;
        if (App.gridHelper) App.gridHelper.visible = App.state.gridVisible;
        e.currentTarget.classList.toggle('bg-[#DBEAFE]', App.state.gridVisible);
        e.currentTarget.classList.toggle('text-[#1D4ED8]', App.state.gridVisible);
        App.showToast(App.state.gridVisible ? 'Floor grid enabled' : 'Floor grid hidden', 'info');
      });
    }

    const btnSpace = document.getElementById('btn-toggle-space');
    if (btnSpace) {
      btnSpace.addEventListener('click', (e) => {
        App.state.transformSpace = App.state.transformSpace === 'world' ? 'local' : 'world';
        App.transformControls.setSpace(App.state.transformSpace);
        const label = btnSpace.querySelector('span');
        if (label) label.textContent = App.state.transformSpace === 'local' ? 'Local' : 'World';
        e.currentTarget.classList.toggle('bg-[#DBEAFE]', App.state.transformSpace === 'local');
        e.currentTarget.classList.toggle('text-[#1D4ED8]', App.state.transformSpace === 'local');
        App.updateStatusBar();
        App.showToast(`Transform space: ${App.state.transformSpace}`, 'info');
      });
    }

    document.getElementById('btn-reset-camera').addEventListener('click', () => {
      App.setCameraPreset('iso');
      App.showToast('Camera view reset', 'info');
    });

    document.querySelectorAll('[data-camera-view]').forEach(btn => {
      btn.addEventListener('click', () => App.setCameraPreset(btn.dataset.cameraView));
    });
  };
})();

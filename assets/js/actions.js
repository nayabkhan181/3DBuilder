(() => {
  const App = (window.App3D = window.App3D || {});

  App.reassignCloneIds = function reassignCloneIds(node) {
    node.id = App.generateId(node.type === 'group' ? 'grp' : 'obj');
    if (Array.isArray(node.children)) {
      node.children.forEach(App.reassignCloneIds);
    }
  };

  App.copySelectedObject = function copySelectedObject() {
    if (!App.state.selectedObject) return;
    App.state.clipboard = App.serializeObject(App.state.selectedObject);
    App.updateToolbarButtonStates();
    App.showToast(`Copied "${App.state.selectedObject.name}"`, 'info');
  };

  App.pasteObject = function pasteObject() {
    if (!App.state.clipboard) return;
    const cloneData = JSON.parse(JSON.stringify(App.state.clipboard));
    App.reassignCloneIds(cloneData);
    cloneData.name = `${cloneData.name.replace(/\s*\(Copy\)$/i, '')} (Copy)`;
    cloneData.position.x += 0.6;
    cloneData.position.z += 0.6;
    const created = App.createSceneObject(cloneData, { selectAfter: true, recordHistory: true });
    App.state.clipboard.position.x = created.position.x;
    App.state.clipboard.position.z = created.position.z;
    App.showToast(`Pasted "${created.name}"`, 'success');
  };

  App.duplicateSelectedObject = function duplicateSelectedObject() {
    if (!App.state.selectedObject) return;
    const cloneData = App.serializeObject(App.state.selectedObject);
    App.reassignCloneIds(cloneData);
    cloneData.name = `${cloneData.name.replace(/\s*\(Copy\)$/i, '')} (Copy)`;
    cloneData.position.x += 0.6;
    cloneData.position.z += 0.6;
    const created = App.createSceneObject(cloneData, { selectAfter: true, recordHistory: true });
    App.showToast(`Duplicated "${created.name}"`, 'success');
  };

  App.deleteSelectedObject = function deleteSelectedObject() {
    if (App.state.selectedObjects.length === 0) return;
    const targets = [...App.state.selectedObjects];
    const count = targets.length;
    const firstName = targets[0].name;
    App.state.isApplyingHistory = true;
    for (const obj of targets) {
      App.removeObjectFromScene(obj, { recordHistory: false });
    }
    App.state.isApplyingHistory = false;
    App.pushHistory();
    App.markUnsaved();
    App.showToast(count > 1 ? `Deleted ${count} objects` : `Deleted "${firstName}"`, 'info');
  };

  App.groupSelectedObjects = function groupSelectedObjects() {
    const THREE = App.THREE;
    if (App.state.isolatedGroup) {
      App.showToast('Exit group isolation before grouping', 'info');
      return;
    }
    if (App.state.selectedObjects.length < 2) {
      App.showToast('Shift+Click 2 or more objects to group them', 'info');
      return;
    }
    const targets = [...App.state.selectedObjects];
    const centroid = new THREE.Vector3();
    targets.forEach(o => centroid.add(o.position));
    centroid.divideScalar(targets.length);

    const group = new THREE.Group();
    App.state.objectCounters.group = (App.state.objectCounters.group || 0) + 1;
    group.name = `Group ${App.state.objectCounters.group}`;
    group.position.copy(centroid);
    App.scene.add(group);

    targets.forEach(obj => {
      group.attach(obj);
      App.state.objects = App.state.objects.filter(o => o !== obj);
    });

    const baseMetrics = App.computeLocalBaseSize(group);
    group.userData = {
      id: App.generateId('grp'),
      type: 'group',
      locked: false,
      materialPreset: 'standard',
      texturePreset: 'none',
      textureRepeat: 1,
      customTextureDataUrl: null,
      baseSize: { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d },
      baseMinY: baseMetrics.minY
    };

    App.state.objects.push(group);
    App.selectObject(group);
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Grouped ${targets.length} objects into "${group.name}"`, 'success');
  };

  App.ungroupSelectedObject = function ungroupSelectedObject() {
    const grp = App.state.selectedObject;
    if (!grp || grp.userData.type !== 'group') return;
    const children = [...grp.children];
    const ungrouped = [];
    children.forEach(child => {
      App.scene.attach(child);
      if (!child.userData.id) child.userData.id = App.generateId('obj');
      App.state.objects.push(child);
      ungrouped.push(child);
    });
    App.scene.remove(grp);
    App.state.objects = App.state.objects.filter(o => o !== grp);

    App.state.selectedObjects = ungrouped;
    App.state.selectedObject = ungrouped[ungrouped.length - 1] || null;
    if (App.state.selectedObject && !App.state.selectedObject.userData?.locked) {
      App.transformControls.attach(App.state.selectedObject);
    } else {
      App.transformControls.detach();
    }
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.renderSceneHierarchy();
    App.updateToolbarButtonStates();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Ungrouped ${ungrouped.length} objects`, 'info');
  };

  App.dropSelectedToFloor = function dropSelectedToFloor() {
    const THREE = App.THREE;
    if (App.state.selectedObjects.length === 0) return;
    for (const obj of App.state.selectedObjects) {
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty()) {
        obj.position.y -= box.min.y;
      }
    }
    App.updateSelectionBox();
    App.syncPropertiesPanel();
    App.pushHistory();
    App.markUnsaved();
    App.showToast('Seated selection on floor (y = 0)', 'info');
  };

  App.mirrorSelectedObjects = function mirrorSelectedObjects(axis = 'x', { copy = false } = {}) {
    if (App.state.selectedObjects.length === 0) return;
    const targets = [...App.state.selectedObjects];
    if (copy) {
      const created = [];
      App.state.isApplyingHistory = true;
      for (const obj of targets) {
        const cloneData = App.serializeObject(obj);
        App.reassignCloneIds(cloneData);
        cloneData.name = `${obj.name} (Mirrored)`;
        cloneData.position[axis] = -cloneData.position[axis];
        cloneData.scale[axis] *= -1;
        created.push(App.createSceneObject(cloneData, { selectAfter: false, recordHistory: false }));
      }
      App.state.isApplyingHistory = false;
      if (created.length > 0) App.selectObject(created[created.length - 1]);
      App.pushHistory();
      App.markUnsaved();
      App.showToast(`Created mirrored copy on ${axis.toUpperCase()}`, 'success');
    } else {
      targets.forEach(obj => {
        obj.scale[axis] *= -1;
      });
      App.updateSelectionBox();
      App.syncPropertiesPanel();
      App.pushHistory();
      App.markUnsaved();
      App.showToast(`Mirrored selection on ${axis.toUpperCase()}`, 'info');
    }
  };

  App.alignSelectedObjects = function alignSelectedObjects(axis = 'x', mode = 'center') {
    const THREE = App.THREE;
    const targets = App.state.selectedObjects;
    if (targets.length === 0) return;

    if (targets.length === 1) {
      const obj = targets[0];
      if (axis === 'x' || axis === 'z') {
        obj.position[axis] = 0;
      } else if (axis === 'y' && mode === 'min') {
        App.dropSelectedToFloor();
        return;
      }
    } else {
      const boxes = targets.map(o => {
        o.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(o);
        const c = new THREE.Vector3();
        box.getCenter(c);
        return { obj: o, box, center: c };
      });
      let targetVal = 0;
      if (mode === 'min') targetVal = Math.min(...boxes.map(b => b.box.min[axis]));
      else if (mode === 'max') targetVal = Math.max(...boxes.map(b => b.box.max[axis]));
      else targetVal = boxes.reduce((s, b) => s + b.center[axis], 0) / boxes.length;

      boxes.forEach(({ obj, box, center }) => {
        const cur = mode === 'min' ? box.min[axis] : (mode === 'max' ? box.max[axis] : center[axis]);
        obj.position[axis] += (targetVal - cur);
      });
    }

    App.updateSelectionBox();
    App.syncPropertiesPanel();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Aligned ${axis.toUpperCase()} (${mode})`, 'info');
  };

  App.distributeSelectedObjects = function distributeSelectedObjects(axis = 'x') {
    const THREE = App.THREE;
    const targets = App.state.selectedObjects;
    if (targets.length < 3) {
      App.showToast('Select 3 or more objects to distribute evenly', 'info');
      return;
    }
    const items = targets.map(o => {
      o.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(o);
      const c = new THREE.Vector3();
      box.getCenter(c);
      return { obj: o, center: c[axis] };
    }).sort((a, b) => a.center - b.center);

    const start = items[0].center;
    const end = items[items.length - 1].center;
    const step = (end - start) / (items.length - 1);
    items.forEach((it, idx) => {
      const targetPos = start + step * idx;
      it.obj.position[axis] += (targetPos - it.center);
    });

    App.updateSelectionBox();
    App.syncPropertiesPanel();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Distributed ${items.length} objects along ${axis.toUpperCase()}`, 'info');
  };

  App.saveSelectedToMyParts = function saveSelectedToMyParts() {
    const obj = App.state.selectedObject;
    if (!obj) return;
    const serialized = App.serializeObject(obj);
    App.reassignCloneIds(serialized);
    serialized.position = { x: 0, z: 0 };
    const partName = prompt('Name for custom reusable part:', obj.name) || obj.name;
    if (!partName.trim()) return;
    const parts = App.getCachedMyParts();
    parts.unshift({
      id: App.generateId('mypart'),
      name: partName.trim(),
      createdAt: new Date().toISOString(),
      data: serialized
    });
    App.saveCachedMyParts(parts);
    App.renderComponentsLibrary(document.getElementById('component-search')?.value || '');
    App.showToast(`Saved "${partName.trim()}" to My Parts`, 'success');
  };

  let arrowHistoryTimer = null;
  function scheduleArrowHistory() {
    if (arrowHistoryTimer) clearTimeout(arrowHistoryTimer);
    arrowHistoryTimer = setTimeout(() => {
      arrowHistoryTimer = null;
      App.pushHistory();
    }, 350);
  }

  App.flushArrowHistory = function flushArrowHistory() {
    if (arrowHistoryTimer) {
      clearTimeout(arrowHistoryTimer);
      arrowHistoryTimer = null;
      App.pushHistory();
    }
  };

  function clampScaleVal(val) {
    return Math.abs(val) < 0.05 ? (val < 0 ? -0.05 : 0.05) : val;
  }

  App.handleTransformArrowKey = function handleTransformArrowKey(key, { shiftKey = false, altKey = false, ctrlKey = false } = {}) {
    const THREE = App.THREE;
    if (App.state.selectedObjects.length === 0) {
      const camStep = shiftKey ? 0.15 : 0.6;
      if (key === 'ArrowLeft') { App.camera.position.x -= camStep; App.orbitControls.target.x -= camStep; }
      else if (key === 'ArrowRight') { App.camera.position.x += camStep; App.orbitControls.target.x += camStep; }
      else if (key === 'ArrowUp') { App.camera.position.z -= camStep; App.orbitControls.target.z -= camStep; }
      else if (key === 'ArrowDown') { App.camera.position.z += camStep; App.orbitControls.target.z += camStep; }
      App.orbitControls.update();
      return;
    }

    const targets = App.state.selectedObjects.filter(o => !o.userData?.locked);
    if (targets.length === 0) {
      App.showToast('Selected object is locked', 'info');
      return;
    }

    const mode = App.state.transformMode || 'translate';

    if (mode === 'rotate') {
      const deg = shiftKey ? 5 : 15;
      const rad = THREE.MathUtils.degToRad(deg);
      for (const obj of targets) {
        if (altKey && key === 'ArrowLeft') obj.rotation.z += rad;
        else if (altKey && key === 'ArrowRight') obj.rotation.z -= rad;
        else if (key === 'ArrowLeft') obj.rotation.y -= rad;
        else if (key === 'ArrowRight') obj.rotation.y += rad;
        else if (key === 'ArrowUp') obj.rotation.x -= rad;
        else if (key === 'ArrowDown') obj.rotation.x += rad;
      }
    } else if (mode === 'scale') {
      const delta = shiftKey ? 0.02 : 0.1;
      for (const obj of targets) {
        if (altKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
          obj.scale.y = clampScaleVal(obj.scale.y + (key === 'ArrowUp' ? delta : -delta));
        } else if (ctrlKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
          obj.scale.z = clampScaleVal(obj.scale.z + (key === 'ArrowUp' ? delta : -delta));
        } else if (key === 'ArrowUp' || key === 'ArrowDown') {
          const d = key === 'ArrowUp' ? delta : -delta;
          obj.scale.set(
            clampScaleVal(obj.scale.x + d),
            clampScaleVal(obj.scale.y + d),
            clampScaleVal(obj.scale.z + d)
          );
        } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
          obj.scale.x = clampScaleVal(obj.scale.x + (key === 'ArrowRight' ? delta : -delta));
        }
      }
    } else {
      // Translate mode (default)
      if (ctrlKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        const rad = THREE.MathUtils.degToRad(shiftKey ? 5 : 15);
        for (const obj of targets) {
          obj.rotation.y += (key === 'ArrowRight' ? rad : -rad);
        }
      } else {
        const step = shiftKey ? 0.05 : (App.state.snapEnabled ? 0.5 : 0.25);
        for (const obj of targets) {
          if (altKey && key === 'ArrowUp') obj.position.y += step;
          else if (altKey && key === 'ArrowDown') obj.position.y -= step;
          else if (key === 'ArrowLeft') obj.position.x -= step;
          else if (key === 'ArrowRight') obj.position.x += step;
          else if (key === 'ArrowUp') obj.position.z -= step;
          else if (key === 'ArrowDown') obj.position.z += step;
        }
      }
    }

    App.updateSelectionBox();
    App.syncPropertiesPanel();
    App.markUnsaved();
    scheduleArrowHistory();
  };

  App.scaleSelectedFactor = function scaleSelectedFactor(factor) {
    const targets = App.state.selectedObjects.filter(o => !o.userData?.locked);
    if (targets.length === 0) return;
    for (const obj of targets) {
      obj.scale.set(
        clampScaleVal(obj.scale.x * factor),
        clampScaleVal(obj.scale.y * factor),
        clampScaleVal(obj.scale.z * factor)
      );
    }
    App.updateSelectionBox();
    App.syncPropertiesPanel();
    App.markUnsaved();
    scheduleArrowHistory();
  };

  App.toggleSelectedVisibility = function toggleSelectedVisibility() {
    if (App.state.selectedObjects.length === 0) return;
    const anyVisible = App.state.selectedObjects.some(o => o.visible);
    App.state.selectedObjects.forEach(o => { o.visible = !anyVisible; });
    if (anyVisible) App.transformControls.detach();
    else if (App.state.selectedObject && !App.state.selectedObject.userData?.locked) {
      App.transformControls.attach(App.state.selectedObject);
    }
    App.renderSceneHierarchy();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(anyVisible ? 'Hid selection' : 'Shown selection', 'info');
  };

  App.unhideAllObjects = function unhideAllObjects() {
    let count = 0;
    App.state.objects.forEach(o => {
      if (!o.visible) { o.visible = true; count++; }
    });
    if (count > 0) {
      App.renderSceneHierarchy();
      App.pushHistory();
      App.markUnsaved();
      App.showToast(`Unhid ${count} object${count === 1 ? '' : 's'}`, 'info');
    }
  };

  App.toggleSelectedLock = function toggleSelectedLock() {
    if (App.state.selectedObjects.length === 0) return;
    const anyUnlocked = App.state.selectedObjects.some(o => !o.userData?.locked);
    App.state.selectedObjects.forEach(o => { o.userData.locked = anyUnlocked; });
    if (anyUnlocked) App.transformControls.detach();
    else if (App.state.selectedObject?.visible) App.transformControls.attach(App.state.selectedObject);
    App.renderSceneHierarchy();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(anyUnlocked ? 'Locked selection' : 'Unlocked selection', 'info');
  };

  App.cycleSelection = function cycleSelection(dir = 1) {
    const pool = (App.state.isolatedGroup ? App.state.isolatedGroup.children : App.state.objects)
      .filter(o => o.visible && !o.userData?.locked);
    if (pool.length === 0) return;
    const idx = pool.indexOf(App.state.selectedObject);
    const nextIdx = idx === -1 ? 0 : (idx + dir + pool.length) % pool.length;
    App.selectObject(pool[nextIdx]);
  };

  App.initEditingActions = function initEditingActions() {
    document.getElementById('btn-undo').addEventListener('click', App.undo);
    document.getElementById('btn-redo').addEventListener('click', App.redo);
    document.getElementById('btn-copy').addEventListener('click', App.copySelectedObject);
    document.getElementById('btn-paste').addEventListener('click', App.pasteObject);
    document.getElementById('btn-duplicate').addEventListener('click', App.duplicateSelectedObject);
    document.getElementById('btn-group').addEventListener('click', App.groupSelectedObjects);
    document.getElementById('btn-ungroup').addEventListener('click', App.ungroupSelectedObject);
    document.getElementById('btn-delete').addEventListener('click', App.deleteSelectedObject);

    document.getElementById('btn-drop-floor')?.addEventListener('click', App.dropSelectedToFloor);
    document.getElementById('btn-focus-object')?.addEventListener('click', App.focusSelectedObject);
    document.getElementById('btn-mirror-x')?.addEventListener('click', () => App.mirrorSelectedObjects('x', { copy: false }));
    document.getElementById('btn-mirror-copy-x')?.addEventListener('click', () => App.mirrorSelectedObjects('x', { copy: true }));
    document.getElementById('btn-save-my-part')?.addEventListener('click', App.saveSelectedToMyParts);

    const alignBtn = document.getElementById('btn-align-menu');
    const alignPopover = document.getElementById('align-popover');
    if (alignBtn && alignPopover) {
      alignBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        alignPopover.classList.toggle('hidden');
      });
      document.addEventListener('click', (e) => {
        if (!alignPopover.contains(e.target) && e.target !== alignBtn) {
          alignPopover.classList.add('hidden');
        }
      });
      alignPopover.querySelectorAll('[data-align]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [axis, mode] = btn.dataset.align.split(':');
          App.alignSelectedObjects(axis, mode);
          alignPopover.classList.add('hidden');
        });
      });
      alignPopover.querySelectorAll('[data-distribute]').forEach(btn => {
        btn.addEventListener('click', () => {
          App.distributeSelectedObjects(btn.dataset.distribute);
          alignPopover.classList.add('hidden');
        });
      });
    }
  };
})();

(() => {
  const App = (window.App3D = window.App3D || {});

  function reassignCloneIds(node) {
    node.id = App.generateId(node.type === 'group' ? 'grp' : 'obj');
    if (Array.isArray(node.children)) {
      node.children.forEach(reassignCloneIds);
    }
  }

  App.copySelectedObject = function copySelectedObject() {
    if (!App.state.selectedObject) return;
    App.state.clipboard = App.serializeObject(App.state.selectedObject);
    App.updateToolbarButtonStates();
    App.showToast(`Copied "${App.state.selectedObject.name}"`, 'info');
  };

  App.pasteObject = function pasteObject() {
    if (!App.state.clipboard) return;
    const cloneData = JSON.parse(JSON.stringify(App.state.clipboard));
    reassignCloneIds(cloneData);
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
    reassignCloneIds(cloneData);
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
      materialPreset: 'standard',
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
    if (App.state.selectedObject) App.transformControls.attach(App.state.selectedObject);
    else App.transformControls.detach();
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.renderSceneHierarchy();
    App.updateToolbarButtonStates();
    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Ungrouped ${ungrouped.length} objects`, 'info');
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
  };
})();

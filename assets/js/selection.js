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
      if (App.state.selectedObject) App.transformControls.attach(App.state.selectedObject);
      else App.transformControls.detach();
    } else {
      App.state.selectedObjects = [obj];
      App.state.selectedObject = obj;
      App.transformControls.attach(obj);
    }
    App.updateSelectionBox();
    App.notifySelectionChange();
    App.updateToolbarButtonStates();
  };

  App.deselectObject = function deselectObject() {
    App.selectObject(null);
  };

  App.findTopLevelObject = function findTopLevelObject(hitObj) {
    let curr = hitObj;
    while (curr) {
      if (App.state.objects.includes(curr)) return curr;
      curr = curr.parent;
    }
    return null;
  };

  App.setTransformMode = function setTransformMode(mode) {
    const transformModeBtns = document.querySelectorAll('.transform-mode-btn');
    App.transformControls.setMode(mode);
    transformModeBtns.forEach(btn => {
      const isActive = btn.dataset.transformMode === mode;
      btn.classList.toggle('bg-[#3B82F6]', isActive);
      btn.classList.toggle('text-white', isActive);
      btn.classList.toggle('text-[#334155]', !isActive);
    });
  };

  App.initSelectionControls = function initSelectionControls() {
    const THREE = App.THREE;
    let pointerDownPos = { x: 0, y: 0 };

    App.renderer.domElement.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    App.renderer.domElement.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || App.isGizmoDragging()) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 5) return;

      const rect = App.renderer.domElement.getBoundingClientRect();
      App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      App.raycaster.setFromCamera(App.pointer, App.camera);
      const intersects = App.raycaster.intersectObjects(App.state.objects, true);
      if (intersects.length > 0) {
        const topObj = App.findTopLevelObject(intersects[0].object);
        if (topObj) {
          App.selectObject(topObj, { additive: e.shiftKey });
        }
      } else if (!e.shiftKey) {
        App.deselectObject();
      }
    });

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
      App.showToast(App.state.snapEnabled ? 'Snapping enabled (0.5u / 15°)' : 'Snapping disabled', 'info');
    });

    document.getElementById('btn-reset-camera').addEventListener('click', () => {
      App.camera.position.set(5.5, 4.5, 6.8);
      App.orbitControls.target.set(0, 0.35, 0);
      App.orbitControls.update();
      App.showToast('Camera view reset', 'info');
    });
  };
})();

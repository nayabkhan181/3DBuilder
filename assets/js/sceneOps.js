(() => {
  const App = (window.App3D = window.App3D || {});

  let hooks = {
    onHistoryRecord: null,
    onMarkUnsaved: null
  };

  App.registerSceneHooks = function registerSceneHooks(nextHooks) {
    hooks = { ...hooks, ...nextHooks };
  };

  App.createSceneObject = function createSceneObject(data, { selectAfter = true, recordHistory = true, attachToScene = true } = {}) {
    const rootObj = App.buildObject3D(data);

    if (attachToScene) {
      App.scene.add(rootObj);
      App.state.objects.push(rootObj);
      App.renderSceneHierarchy();
      if (selectAfter) {
        App.selectObject(rootObj);
      }
      if (recordHistory && !App.state.isApplyingHistory) {
        hooks.onHistoryRecord?.();
        hooks.onMarkUnsaved?.();
      }
    }
    return rootObj;
  };

  App.removeObjectFromScene = function removeObjectFromScene(obj, { recordHistory = true } = {}) {
    if (!obj) return;
    if (App.state.selectedObjects.includes(obj)) {
      App.state.selectedObjects = App.state.selectedObjects.filter(o => o !== obj);
      App.state.selectedObject = App.state.selectedObjects[App.state.selectedObjects.length - 1] || null;
      if (App.state.selectedObject) App.transformControls.attach(App.state.selectedObject);
      else App.transformControls.detach();
      App.updateSelectionBox();
      App.notifySelectionChange();
    }
    App.scene.remove(obj);
    App.disposeObject3D(obj);
    App.state.objects = App.state.objects.filter(o => o !== obj);
    App.renderSceneHierarchy();
    App.updateToolbarButtonStates();
    if (recordHistory && !App.state.isApplyingHistory) {
      hooks.onHistoryRecord?.();
      hooks.onMarkUnsaved?.();
    }
  };

  App.clearSceneObjects = function clearSceneObjects({ recordHistory = true } = {}) {
    App.deselectObject();
    for (const obj of App.state.objects) {
      App.scene.remove(obj);
      App.disposeObject3D(obj);
    }
    App.state.objects = [];
    App.state.objectCounters = {};
    App.renderSceneHierarchy();
    if (recordHistory && !App.state.isApplyingHistory) {
      hooks.onHistoryRecord?.();
    }
  };
})();

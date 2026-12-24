(() => {
  const App = (window.App3D = window.App3D || {});

  App.captureSnapshot = function captureSnapshot() {
    return {
      objects: App.state.objects.map(App.serializeObject),
      selectedId: App.state.selectedObject ? App.state.selectedObject.userData.id : null
    };
  };

  App.pushHistory = function pushHistory() {
    if (App.state.isApplyingHistory) return;
    const snap = JSON.stringify(App.captureSnapshot());
    if (App.state.historyIndex >= 0 && App.state.history[App.state.historyIndex] === snap) {
      return;
    }
    App.state.history = App.state.history.slice(0, App.state.historyIndex + 1);
    App.state.history.push(snap);
    if (App.state.history.length > App.MAX_HISTORY) {
      App.state.history.shift();
    } else {
      App.state.historyIndex++;
    }
    App.updateToolbarButtonStates();
  };

  App.applySnapshot = function applySnapshot(snapshotStr) {
    const snap = JSON.parse(snapshotStr);
    App.state.isApplyingHistory = true;
    try {
      App.clearSceneObjects({ recordHistory: false });
      for (const objData of snap.objects) {
        App.createSceneObject(objData, { selectAfter: false, recordHistory: false });
      }
      const toSelect = snap.selectedId
        ? App.state.objects.find(o => o.userData.id === snap.selectedId)
        : null;
      App.selectObject(toSelect || null);
    } finally {
      App.state.isApplyingHistory = false;
    }
    App.updateToolbarButtonStates();
  };

  App.undo = function undo() {
    if (App.state.historyIndex <= 0) return;
    App.state.historyIndex--;
    App.applySnapshot(App.state.history[App.state.historyIndex]);
    App.markUnsaved();
    App.showToast('Undid last action', 'info');
  };

  App.redo = function redo() {
    if (App.state.historyIndex >= App.state.history.length - 1) return;
    App.state.historyIndex++;
    App.applySnapshot(App.state.history[App.state.historyIndex]);
    App.markUnsaved();
    App.showToast('Redid action', 'info');
  };
})();

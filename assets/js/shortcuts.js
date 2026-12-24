(() => {
  const App = (window.App3D = window.App3D || {});

  App.initKeyboardShortcuts = function initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }

      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        App.copySelectedObject();
      } else if (isCtrl && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        App.pasteObject();
      } else if (isCtrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        App.duplicateSelectedObject();
      } else if (isCtrl && e.key.toLowerCase() === 'g' && !e.shiftKey) {
        e.preventDefault();
        App.groupSelectedObjects();
      } else if (isCtrl && e.shiftKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        App.ungroupSelectedObject();
      } else if (isCtrl && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        App.undo();
      } else if ((isCtrl && e.key.toLowerCase() === 'y') || (isCtrl && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        App.redo();
      } else if (isCtrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        App.saveCurrentProject();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (App.state.selectedObject) {
          e.preventDefault();
          App.deleteSelectedObject();
        }
      } else if (e.key.toLowerCase() === 'w') {
        App.setTransformMode('translate');
      } else if (e.key.toLowerCase() === 'e') {
        App.setTransformMode('rotate');
      } else if (e.key.toLowerCase() === 'r') {
        App.setTransformMode('scale');
      } else if (e.key === 'Escape') {
        App.deselectObject();
      }
    });
  };
})();

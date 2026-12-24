(() => {
  const App = (window.App3D = window.App3D || {});

  function hasOpenModal() {
    const ids = [
      'command-palette-modal',
      'shortcuts-modal',
      'load-modal',
      'scene-settings-modal',
      'array-modal',
      'extrude-modal',
      'text3d-modal'
    ];
    return ids.some(id => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
  }

  App.initKeyboardShortcuts = function initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }

      const isCtrl = e.ctrlKey || e.metaKey;
      const lower = e.key.toLowerCase();

      if (isCtrl && lower === 'k') {
        e.preventDefault();
        App.openCommandPalette();
        return;
      }

      if (e.key === 'Escape') {
        const cmdModal = document.getElementById('command-palette-modal');
        const shortcutsModal = document.getElementById('shortcuts-modal');
        const loadModal = document.getElementById('load-modal');
        const sceneModal = document.getElementById('scene-settings-modal');
        const arrayModal = document.getElementById('array-modal');
        const extrudeModal = document.getElementById('extrude-modal');
        const text3dModal = document.getElementById('text3d-modal');
        const exportMenu = document.getElementById('export-menu');
        if (cmdModal && !cmdModal.classList.contains('hidden')) {
          App.closeCommandPalette();
        } else if (shortcutsModal && !shortcutsModal.classList.contains('hidden')) {
          App.closeShortcutsModal();
        } else if (exportMenu && !exportMenu.classList.contains('hidden')) {
          exportMenu.classList.add('hidden');
        } else if (arrayModal && !arrayModal.classList.contains('hidden')) {
          App.closeArrayModal();
        } else if (extrudeModal && !extrudeModal.classList.contains('hidden')) {
          App.closeExtrudeModal();
        } else if (text3dModal && !text3dModal.classList.contains('hidden')) {
          App.closeText3DModal();
        } else if (sceneModal && !sceneModal.classList.contains('hidden')) {
          App.closeSceneSettingsModal();
        } else if (loadModal && !loadModal.classList.contains('hidden')) {
          App.closeLoadModal();
        } else if (App.state.turntableActive) {
          App.toggleTurntableMode(false);
        } else if (App.state.measureMode) {
          App.toggleMeasureMode(false);
        } else if (App.state.isolatedGroup) {
          App.exitGroupIsolation();
        } else {
          App.deselectObject();
        }
        return;
      }

      if (hasOpenModal()) return;

      // Arrow keys: transform active selection (Move / Rotate / Scale) or pan camera
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        App.handleTransformArrowKey(e.key, {
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          ctrlKey: isCtrl
        });
        return;
      }

      if (isCtrl && lower === 'a') {
        e.preventDefault();
        App.selectAllObjects();
      } else if (isCtrl && lower === 'i') {
        e.preventDefault();
        App.invertSelection();
      } else if (isCtrl && lower === 'c') {
        e.preventDefault();
        App.copySelectedObject();
      } else if (isCtrl && lower === 'v') {
        e.preventDefault();
        App.pasteObject();
      } else if (isCtrl && lower === 'd') {
        e.preventDefault();
        App.duplicateSelectedObject();
      } else if (isCtrl && lower === 'g' && !e.shiftKey) {
        e.preventDefault();
        App.groupSelectedObjects();
      } else if (isCtrl && e.shiftKey && lower === 'g') {
        e.preventDefault();
        App.ungroupSelectedObject();
      } else if (isCtrl && lower === 'z' && !e.shiftKey) {
        e.preventDefault();
        App.undo();
      } else if ((isCtrl && lower === 'y') || (isCtrl && e.shiftKey && lower === 'z')) {
        e.preventDefault();
        App.redo();
      } else if (isCtrl && lower === 's') {
        e.preventDefault();
        App.saveCurrentProject();
      } else if (isCtrl && lower === 'b') {
        e.preventDefault();
        App.performBoolean?.('union');
      } else if (!isCtrl && e.altKey && lower === 'h') {
        e.preventDefault();
        App.unhideAllObjects();
      } else if (!isCtrl && e.altKey && lower === 'm') {
        e.preventDefault();
        App.mirrorSelectedObjects('x', { copy: false });
      } else if (isCtrl && e.shiftKey && lower === 'm') {
        e.preventDefault();
        App.mirrorSelectedObjects('x', { copy: true });
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (App.state.selectedObject) {
          e.preventDefault();
          App.deleteSelectedObject();
        }
      } else if (!isCtrl && !e.altKey) {
        if (lower === 'w') App.setTransformMode('translate');
        else if (lower === 'e') App.setTransformMode('rotate');
        else if (lower === 'r') App.setTransformMode('scale');
        else if (lower === 'f') App.focusSelectedObject();
        else if (lower === 'm') App.toggleMeasureMode();
        else if (lower === 'q') document.getElementById('btn-toggle-space')?.click();
        else if (lower === 'x') document.getElementById('btn-toggle-snap')?.click();
        else if (lower === 'g') document.getElementById('btn-toggle-grid')?.click();
        else if (lower === 'u') document.getElementById('btn-surface-snap')?.click();
        else if (lower === 'h') App.toggleSelectedVisibility();
        else if (lower === 'l') App.toggleSelectedLock();
        else if (lower === 'p') App.toggleTurntableMode();
        else if (lower === 't') App.openText3DModal();
        else if (lower === 'b') App.performBoolean?.('subtract');
        else if (e.key === '1') App.setCameraPreset('iso');
        else if (e.key === '2') App.setCameraPreset('front');
        else if (e.key === '3') App.setCameraPreset('side');
        else if (e.key === '4') App.setCameraPreset('top');
        else if (e.key === 'Home') { App.setCameraPreset('iso'); App.showToast('Camera view reset', 'info'); }
        else if (e.key === 'End' || e.key === '0') App.dropSelectedToFloor();
        else if (e.key === '[') App.scaleSelectedFactor(0.9);
        else if (e.key === ']') App.scaleSelectedFactor(1.1);
        else if (e.key === 'Tab') { e.preventDefault(); App.cycleSelection(e.shiftKey ? -1 : 1); }
        else if (e.key === 'Enter' && App.state.selectedObject?.userData?.type === 'group' && !App.state.isolatedGroup) {
          App.enterGroupIsolation(App.state.selectedObject);
        } else if (e.key === '/') {
          e.preventDefault();
          document.getElementById('component-search')?.focus();
        } else if (e.key === '?') {
          App.openShortcutsModal();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (
        e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' || e.key === 'ArrowDown' ||
        e.key === '[' || e.key === ']'
      ) {
        App.flushArrowHistory?.();
      }
    });
  };
})();

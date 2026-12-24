(() => {
  const App = (window.App3D = window.App3D || {});

  const modal = document.getElementById('command-palette-modal');
  const input = document.getElementById('command-palette-input');
  const listEl = document.getElementById('command-palette-list');
  const shortcutsModal = document.getElementById('shortcuts-modal');

  function getCommands() {
    const actions = [
      { label: 'Action: Drop Selection to Floor', hint: 'End / 0', run: () => App.dropSelectedToFloor() },
      { label: 'Action: Mirror Selection (X)', hint: 'Alt+M', run: () => App.mirrorSelectedObjects('x', { copy: false }) },
      { label: 'Action: Mirror Copy (X)', hint: 'Ctrl+Shift+M', run: () => App.mirrorSelectedObjects('x', { copy: true }) },
      { label: 'Action: Toggle Floor Grid', hint: 'G', run: () => document.getElementById('btn-toggle-grid')?.click() },
      { label: 'Action: Toggle Snap', hint: 'X', run: () => document.getElementById('btn-toggle-snap')?.click() },
      { label: 'Action: Toggle World / Local Space', hint: 'Q', run: () => document.getElementById('btn-toggle-space')?.click() },
      { label: 'Action: Hide / Show Selected', hint: 'H', run: () => App.toggleSelectedVisibility() },
      { label: 'Action: Unhide All Objects', hint: 'Alt+H', run: () => App.unhideAllObjects() },
      { label: 'Action: Lock / Unlock Selected', hint: 'L', run: () => App.toggleSelectedLock() },
      { label: 'Action: Open Array / Pattern Generator', hint: 'Modeling', run: () => App.openArrayModal() },
      { label: 'Action: Open 2D Extrude / Lathe Editor', hint: 'Create', run: () => App.openExtrudeModal() },
      { label: 'Action: Create 3D Text', hint: 'T', run: () => App.openText3DModal() },
      { label: 'Action: Boolean Union (Combine)', hint: 'Ctrl+B', run: () => App.performBoolean('union') },
      { label: 'Action: Boolean Subtract (Cut)', hint: 'B', run: () => App.performBoolean('subtract') },
      { label: 'Action: Boolean Intersect', hint: 'CSG', run: () => App.performBoolean('intersect') },
      { label: 'Action: Group Selected', hint: 'Ctrl+G', run: () => App.groupSelectedObjects() },
      { label: 'Action: Ungroup Selected', hint: 'Ctrl+Shift+G', run: () => App.ungroupSelectedObject() },
      { label: 'Action: Select All Objects', hint: 'Ctrl+A', run: () => App.selectAllObjects() },
      { label: 'Action: Focus Camera on Selection', hint: 'F', run: () => App.focusSelectedObject() },
      { label: 'Action: Toggle Ruler Measurement', hint: 'M', run: () => App.toggleMeasureMode() },
      { label: 'Action: Toggle Turntable Presentation', hint: 'P', run: () => App.toggleTurntableMode() },
      { label: 'Action: Toggle Light / Dark Theme', hint: 'View', run: () => App.toggleTheme() },
      { label: 'Action: Open Scene & Lighting Settings', hint: 'Settings', run: () => App.openSceneSettingsModal() },
      { label: 'Action: Export GLB 3D Model', hint: 'Export', run: () => App.exportModelAsGlb() },
      { label: 'Action: Export STL (3D Print)', hint: 'Export', run: () => App.exportModelAsStl() },
      { label: 'Action: Capture PNG Render', hint: 'Export', run: () => App.exportViewportPng() },
      { label: 'Action: Save Current Project', hint: 'Ctrl+S', run: () => App.saveCurrentProject() },
      { label: 'Action: Open Saved Projects / Templates', hint: 'Projects', run: () => App.openLoadModal() }
    ];

    const parts = App.COMPONENT_CATALOG.map(c => ({
      label: `Add Component: ${c.name}`,
      hint: c.category,
      run: () => {
        const offset = (App.state.objects.length % 5) * 0.35;
        const obj = App.createSceneObject({ type: c.type, position: { x: offset, z: offset } });
        App.showToast(`Added ${obj.name} to scene`, 'success');
      }
    }));

    return [...actions, ...parts];
  }

  function renderPaletteItems(query = '') {
    if (!listEl) return;
    const q = query.trim().toLowerCase();
    const matches = getCommands().filter(c =>
      c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    ).slice(0, 18);

    if (matches.length === 0) {
      listEl.innerHTML = `<div class="text-xs text-[#64748B] text-center py-6">No matching commands or components</div>`;
      return;
    }

    listEl.innerHTML = matches.map((m, idx) => `
      <button type="button" data-cmd-idx="${idx}" class="w-full text-left px-3 py-2 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF] flex items-center justify-between gap-2 transition">
        <span class="font-medium truncate">${App.escapeHtml(m.label)}</span>
        <span class="text-[10px] font-mono text-[#64748B] shrink-0">${App.escapeHtml(m.hint)}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('[data-cmd-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = matches[parseInt(btn.dataset.cmdIdx, 10)];
        App.closeCommandPalette();
        cmd?.run();
      });
    });
  }

  App.openCommandPalette = function openCommandPalette() {
    if (!modal || !input) return;
    modal.classList.remove('hidden');
    input.value = '';
    renderPaletteItems('');
    requestAnimationFrame(() => input.focus());
  };

  App.closeCommandPalette = function closeCommandPalette() {
    modal?.classList.add('hidden');
  };

  App.openShortcutsModal = function openShortcutsModal() {
    shortcutsModal?.classList.remove('hidden');
  };

  App.closeShortcutsModal = function closeShortcutsModal() {
    shortcutsModal?.classList.add('hidden');
  };

  App.applyTheme = function applyTheme(theme) {
    App.state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', App.state.theme);
    try { localStorage.setItem(App.THEME_KEY, App.state.theme); } catch {}
    if (App.state.sceneSettings.background === '#F1F5F9' && App.state.theme === 'dark') {
      App.applySceneSettings?.({ background: '#1e293b' });
    } else if (App.state.sceneSettings.background === '#1e293b' && App.state.theme === 'light') {
      App.applySceneSettings?.({ background: '#F1F5F9' });
    }
  };

  App.toggleTheme = function toggleTheme() {
    App.applyTheme(App.state.theme === 'dark' ? 'light' : 'dark');
    App.showToast(`Switched to ${App.state.theme} studio theme`, 'info');
  };

  App.initCommandPalette = function initCommandPalette() {
    App.applyTheme(App.state.theme);

    input?.addEventListener('input', (e) => renderPaletteItems(e.target.value));
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = listEl?.querySelector('[data-cmd-idx]');
        first?.click();
      } else if (e.key === 'Escape') {
        App.closeCommandPalette();
      }
    });
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) App.closeCommandPalette();
    });

    document.getElementById('btn-command-palette')?.addEventListener('click', App.openCommandPalette);
    document.getElementById('btn-shortcuts-help')?.addEventListener('click', App.openShortcutsModal);
    document.getElementById('close-shortcuts-modal')?.addEventListener('click', App.closeShortcutsModal);
    shortcutsModal?.addEventListener('click', (e) => {
      if (e.target === shortcutsModal) App.closeShortcutsModal();
    });
    document.getElementById('btn-theme-toggle')?.addEventListener('click', App.toggleTheme);
  };
})();

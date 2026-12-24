(() => {
  const App = (window.App3D = window.App3D || {});

  const menuEl = document.getElementById('context-menu');

  function hideMenu() {
    menuEl?.classList.add('hidden');
  }

  function openMenuAt(x, y, obj) {
    if (!menuEl || !obj) return;
    if (!App.state.selectedObjects.includes(obj)) {
      App.selectObject(obj);
    }

    const isGroup = obj.userData?.type === 'group';
    const isLocked = Boolean(obj.userData?.locked);
    const isHidden = !obj.visible;

    menuEl.innerHTML = `
      <div class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] truncate border-b border-[#E2E8F0] mb-1">${App.escapeHtml(obj.name)}</div>
      <button data-ctx="focus" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF] flex justify-between"><span>Focus Camera</span><span class="text-[10px] font-mono text-[#64748B]">F</span></button>
      <button data-ctx="duplicate" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF] flex justify-between"><span>Duplicate</span><span class="text-[10px] font-mono text-[#64748B]">Ctrl+D</span></button>
      <button data-ctx="mirror-copy" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">Mirror Copy (X)</button>
      <button data-ctx="drop-floor" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">Drop to Floor</button>
      ${isGroup ? `<button data-ctx="isolate" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#3B82F6] hover:bg-[#EFF6FF]">Edit Inside Group</button>` : ''}
      ${isGroup ? `<button data-ctx="ungroup" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">Ungroup</button>` : ''}
      <button data-ctx="save-part" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">Save to My Parts</button>
      <div class="h-px bg-[#E2E8F0] my-1"></div>
      <button data-ctx="toggle-vis" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">${isHidden ? 'Show Object' : 'Hide Object'}</button>
      <button data-ctx="toggle-lock" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#334155] hover:bg-[#EFF6FF]">${isLocked ? 'Unlock Object' : 'Lock Object'}</button>
      <button data-ctx="delete" class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#EF4444] hover:bg-[#EF4444]/10 flex justify-between"><span>Delete</span><span class="text-[10px] font-mono">Del</span></button>
    `;

    menuEl.classList.remove('hidden');
    const maxLeft = window.innerWidth - menuEl.offsetWidth - 8;
    const maxTop = window.innerHeight - menuEl.offsetHeight - 8;
    menuEl.style.left = `${Math.max(8, Math.min(x, maxLeft))}px`;
    menuEl.style.top = `${Math.max(8, Math.min(y, maxTop))}px`;

    menuEl.querySelectorAll('[data-ctx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.ctx;
        hideMenu();
        if (act === 'focus') App.focusSelectedObject();
        else if (act === 'duplicate') App.duplicateSelectedObject();
        else if (act === 'mirror-copy') App.mirrorSelectedObjects('x', { copy: true });
        else if (act === 'drop-floor') App.dropSelectedToFloor();
        else if (act === 'isolate') App.enterGroupIsolation(obj);
        else if (act === 'ungroup') App.ungroupSelectedObject();
        else if (act === 'save-part') App.saveSelectedToMyParts();
        else if (act === 'toggle-vis') {
          obj.visible = !obj.visible;
          if (!obj.visible) App.transformControls.detach();
          App.renderSceneHierarchy();
          App.pushHistory();
          App.markUnsaved();
        } else if (act === 'toggle-lock') {
          obj.userData.locked = !obj.userData.locked;
          if (obj.userData.locked) App.transformControls.detach();
          else if (obj.visible) App.transformControls.attach(obj);
          App.renderSceneHierarchy();
          App.pushHistory();
          App.markUnsaved();
        } else if (act === 'delete') App.deleteSelectedObject();
      });
    });
  }

  App.initContextMenu = function initContextMenu() {
    if (!menuEl) return;

    App.renderer.domElement.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const rect = App.renderer.domElement.getBoundingClientRect();
      App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      App.raycaster.setFromCamera(App.pointer, App.camera);
      const pool = (App.state.isolatedGroup ? App.state.isolatedGroup.children : App.state.objects).filter(o => o.visible);
      const hits = App.raycaster.intersectObjects(pool, true);
      if (hits.length > 0) {
        const topObj = App.findTopLevelObject(hits[0].object);
        if (topObj) openMenuAt(e.clientX, e.clientY, topObj);
      } else {
        hideMenu();
      }
    });

    document.getElementById('scene-hierarchy-list')?.addEventListener('contextmenu', (e) => {
      const row = e.target.closest('[data-ctx-obj-id]');
      if (!row || !row.dataset.ctxObjId) return;
      e.preventDefault();
      const target = App.state.objects.find(o => o.userData.id === row.dataset.ctxObjId);
      if (target) openMenuAt(e.clientX, e.clientY, target);
    });

    document.addEventListener('click', (e) => {
      if (!menuEl.contains(e.target)) hideMenu();
    });
    window.addEventListener('blur', hideMenu);
  };
})();

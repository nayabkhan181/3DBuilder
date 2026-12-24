(() => {
  const App = (window.App3D = window.App3D || {});

  const componentsContainer = document.getElementById('components-container');
  const searchInput = document.getElementById('component-search');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const dropOverlay = document.getElementById('drop-overlay');
  const hoverPopover = document.getElementById('library-hover-popover');
  let hoverHideTimer = null;

  function positionHoverPopover(anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    const sidebarRect = document.getElementById('left-sidebar').getBoundingClientRect();
    const left = sidebarRect.right + 10;
    const maxTop = window.innerHeight - hoverPopover.offsetHeight - 12;
    const top = Math.max(64, Math.min(rect.top, maxTop));
    hoverPopover.style.left = `${left}px`;
    hoverPopover.style.top = `${top}px`;
  }

  function showHoverPopover(anchorEl, htmlContent) {
    if (hoverHideTimer) {
      clearTimeout(hoverHideTimer);
      hoverHideTimer = null;
    }
    hoverPopover.innerHTML = htmlContent;
    hoverPopover.classList.remove('hidden');
    positionHoverPopover(anchorEl);
    requestAnimationFrame(() => {
      hoverPopover.classList.remove('opacity-0', '-translate-x-1');
      hoverPopover.classList.add('opacity-100', 'translate-x-0');
    });
  }

  function hideHoverPopover(immediate = false) {
    if (hoverHideTimer) clearTimeout(hoverHideTimer);
    if (immediate) {
      hoverPopover.classList.add('hidden', 'opacity-0', '-translate-x-1');
      hoverPopover.classList.remove('opacity-100', 'translate-x-0');
      return;
    }
    hoverPopover.classList.add('opacity-0', '-translate-x-1');
    hoverPopover.classList.remove('opacity-100', 'translate-x-0');
    hoverHideTimer = setTimeout(() => {
      hoverPopover.classList.add('hidden');
    }, 150);
  }

  function showCategoryHoverDetails(anchorEl, category, items) {
    const desc = App.CATEGORY_DESCRIPTIONS[category] || `Collection of ${items.length} customizable 3D ${category.toLowerCase()} components.`;
    const previewItems = items.slice(0, 6);
    const extraCount = items.length - previewItems.length;
    showHoverPopover(anchorEl, `
      <div class="space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h4 class="text-xs font-semibold text-[#334155]">${App.escapeHtml(category)}</h4>
            <p class="text-[11px] text-[#64748B] mt-0.5 leading-snug">${App.escapeHtml(desc)}</p>
          </div>
          <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1D4ED8] shrink-0">${items.length} items</span>
        </div>
        <div class="border-t border-[#E2E8F0] pt-2">
          <span class="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block mb-1.5">Available Components</span>
          <div class="grid grid-cols-2 gap-1.5">
            ${previewItems.map(it => `
              <div class="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2 py-1">
                <span class="w-5 h-5 rounded bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#3B82F6] shrink-0 [&>svg]:w-3.5 [&>svg]:h-3.5">${it.icon}</span>
                <span class="text-[11px] text-[#334155] truncate">${App.escapeHtml(it.name)}</span>
              </div>
            `).join('')}
          </div>
          ${extraCount > 0 ? `<p class="text-[10px] text-[#64748B] mt-1.5">+${extraCount} more component${extraCount === 1 ? '' : 's'}</p>` : ''}
        </div>
      </div>
    `);
  }

  function showComponentHoverDetails(anchorEl, item) {
    const catDesc = App.CATEGORY_DESCRIPTIONS[item.category] || 'Customizable 3D studio component.';
    const partCount = item.parts ? item.parts.length : 1;
    showHoverPopover(anchorEl, `
      <div class="space-y-2">
        <div class="flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#3B82F6] shrink-0">
            ${item.icon}
          </div>
          <div class="min-w-0">
            <h4 class="text-xs font-semibold text-[#334155] truncate">${App.escapeHtml(item.name)}</h4>
            <p class="text-[10px] text-[#64748B] truncate">${App.escapeHtml(item.category)}${item.subcategory ? ' • ' + App.escapeHtml(item.subcategory) : ''}</p>
          </div>
        </div>
        <p class="text-[11px] text-[#64748B] leading-snug">
          Editable 3D ${App.escapeHtml(item.name.toLowerCase())} (${partCount} mesh part${partCount === 1 ? '' : 's'}). ${App.escapeHtml(catDesc)}
        </p>
        <div class="flex items-center justify-between pt-1 border-t border-[#E2E8F0] text-[10px] text-[#64748B]">
          <span>Drag onto canvas or click to add</span>
          <span class="inline-block w-3 h-3 rounded-sm border border-[#CBD5E1]" style="background:${item.defaultColor}"></span>
        </div>
      </div>
    `);
  }

  function toggleFavorite(type) {
    if (App.state.favorites.includes(type)) {
      App.state.favorites = App.state.favorites.filter(t => t !== type);
    } else {
      App.state.favorites.unshift(type);
    }
    App.safeSetStorage(App.FAVORITES_KEY, App.state.favorites);
    App.renderComponentsLibrary(searchInput.value);
  }

  function recordRecent(type) {
    App.state.recent = [type, ...App.state.recent.filter(t => t !== type)].slice(0, 6);
    App.safeSetStorage(App.RECENT_KEY, App.state.recent);
    App.renderComponentsLibrary(searchInput.value);
  }

  function renderComponentCard(item) {
    const isFav = App.state.favorites.includes(item.type);
    return `
      <div
        draggable="true"
        data-component-type="${item.type}"
        title="${App.escapeHtml(item.name)} (${App.escapeHtml(item.subcategory || item.category)}) — Drag or click to add"
        class="component-card relative group bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#60A5FA] rounded-xl p-2 flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing transition duration-150 shadow-sm"
      >
        <button
          type="button"
          data-fav-type="${item.type}"
          title="${isFav ? 'Remove from Favorites' : 'Add to Favorites'}"
          class="fav-btn absolute top-1.5 right-1.5 p-0.5 rounded transition ${isFav ? 'text-amber-400 opacity-100' : 'text-[#CBD5E1] opacity-0 group-hover:opacity-100 hover:text-amber-400'}"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </button>
        <div class="w-9 h-9 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#334155] group-hover:text-[#3B82F6] group-hover:scale-105 transition">
          ${item.icon}
        </div>
        <span class="text-[11px] font-medium text-[#334155] group-hover:text-[#1E293B] text-center leading-tight line-clamp-1">${App.escapeHtml(item.name)}</span>
        <span class="text-[9px] text-[#64748B] truncate max-w-full">${App.escapeHtml(item.subcategory || '')}</span>
      </div>
    `;
  }

  function renderMyPartCard(part) {
    return `
      <div
        draggable="true"
        data-mypart-id="${part.id}"
        title="${App.escapeHtml(part.name)} — Custom reusable part"
        class="mypart-card relative group bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#60A5FA] rounded-xl p-2 flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing transition duration-150 shadow-sm"
      >
        <button
          type="button"
          data-del-mypart="${part.id}"
          title="Delete Custom Part"
          class="del-mypart-btn absolute top-1 right-1 p-0.5 rounded text-[#CBD5E1] opacity-0 group-hover:opacity-100 hover:text-[#EF4444] transition"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div class="w-9 h-9 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#3B82F6]">
          ${App.ICONS.cube}
        </div>
        <span class="text-[11px] font-medium text-[#334155] text-center leading-tight line-clamp-1">${App.escapeHtml(part.name)}</span>
        <span class="text-[9px] text-[#64748B]">Custom</span>
      </div>
    `;
  }

  App.renderComponentsLibrary = function renderComponentsLibrary(filterText = '') {
    const query = filterText.trim().toLowerCase();
    const myParts = (App.getCachedMyParts ? App.getCachedMyParts() : []).filter(p =>
      !query || p.name.toLowerCase().includes(query) || 'my parts'.includes(query)
    );
    const filtered = App.COMPONENT_CATALOG.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      (item.subcategory && item.subcategory.toLowerCase().includes(query))
    );

    if (filtered.length === 0 && myParts.length === 0) {
      componentsContainer.innerHTML = `
        <div class="text-center py-8 px-3">
          <p class="text-xs font-medium text-[#64748B]">No components match "${App.escapeHtml(filterText)}"</p>
        </div>
      `;
      return;
    }

    let html = '';

    if (myParts.length > 0) {
      html += `
        <div class="space-y-1.5 pb-2 border-b border-[#E2E8F0]">
          <div class="flex items-center justify-between px-0.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">My Parts</span>
            <span class="text-[10px] text-[#64748B]">${myParts.length}</span>
          </div>
          <div class="grid grid-cols-2 gap-2">${myParts.map(renderMyPartCard).join('')}</div>
        </div>
      `;
    }

    if (!query) {
      const favItems = App.state.favorites.map(t => App.COMPONENT_CATALOG.find(c => c.type === t)).filter(Boolean);
      if (favItems.length > 0) {
        html += `
          <div class="space-y-1.5 pb-2 border-b border-[#E2E8F0]">
            <div class="flex items-center justify-between px-0.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-amber-600 flex items-center gap-1">★ Favorites</span>
              <span class="text-[10px] text-[#64748B]">${favItems.length}</span>
            </div>
            <div class="grid grid-cols-2 gap-2">${favItems.map(renderComponentCard).join('')}</div>
          </div>
        `;
      }

      const recentItems = App.state.recent.map(t => App.COMPONENT_CATALOG.find(c => c.type === t)).filter(Boolean);
      if (recentItems.length > 0) {
        html += `
          <div class="space-y-1.5 pb-2 border-b border-[#E2E8F0]">
            <div class="flex items-center justify-between px-0.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#3B82F6]">Recently Used</span>
              <span class="text-[10px] text-[#64748B]">${recentItems.length}</span>
            </div>
            <div class="grid grid-cols-2 gap-2">${recentItems.map(renderComponentCard).join('')}</div>
          </div>
        `;
      }
    }

    const groups = {};
    for (const item of filtered) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }

    html += Object.entries(groups).map(([category, items]) => {
      const isExpanded = Boolean(query) || App.state.expandedCategories.has(category);
      return `
        <div class="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#FFFFFF]">
          <button
            type="button"
            data-cat-toggle="${App.escapeHtml(category)}"
            class="w-full px-2.5 py-2 flex items-center justify-between bg-[#F8FAFC] hover:bg-[#EFF6FF] transition text-left"
          >
            <div class="flex items-center gap-1.5 min-w-0">
              <svg class="w-3.5 h-3.5 text-[#64748B] shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span class="text-[11px] font-semibold text-[#334155] truncate">${App.escapeHtml(category)}</span>
            </div>
            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#E2E8F0] text-[#64748B] shrink-0">${items.length}</span>
          </button>
          ${isExpanded ? `<div class="p-2 grid grid-cols-2 gap-2 border-t border-[#E2E8F0]">${items.map(renderComponentCard).join('')}</div>` : ''}
        </div>
      `;
    }).join('');

    componentsContainer.innerHTML = html;

    componentsContainer.querySelectorAll('[data-cat-toggle]').forEach(btn => {
      const cat = btn.dataset.catToggle;
      btn.addEventListener('click', () => {
        hideHoverPopover(true);
        if (App.state.expandedCategories.has(cat)) App.state.expandedCategories.delete(cat);
        else App.state.expandedCategories.add(cat);
        App.renderComponentsLibrary(searchInput.value);
      });
      btn.addEventListener('mouseenter', () => {
        if (groups[cat]) showCategoryHoverDetails(btn, cat, groups[cat]);
      });
      btn.addEventListener('mouseleave', () => hideHoverPopover(false));
    });

    componentsContainer.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.favType);
      });
    });

    componentsContainer.querySelectorAll('.del-mypart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = App.getCachedMyParts().filter(p => p.id !== btn.dataset.delMypart);
        App.saveCachedMyParts(next);
        App.renderComponentsLibrary(searchInput.value);
        App.showToast('Removed custom part', 'info');
      });
    });

    componentsContainer.querySelectorAll('.mypart-card').forEach(card => {
      const pid = card.dataset.mypartId;
      card.addEventListener('dragstart', (e) => {
        hideHoverPopover(true);
        e.dataTransfer.setData('text/plain', `mypart:${pid}`);
        e.dataTransfer.effectAllowed = 'copy';
      });
      card.addEventListener('click', (e) => {
        if (e.target.closest('.del-mypart-btn')) return;
        const part = App.getCachedMyParts().find(p => p.id === pid);
        if (!part) return;
        const clone = JSON.parse(JSON.stringify(part.data));
        App.reassignCloneIds(clone);
        const offset = (App.state.objects.length % 5) * 0.35;
        clone.position = { x: offset, z: offset };
        const obj = App.createSceneObject(clone);
        App.showToast(`Added "${obj.name}"`, 'success');
      });
    });

    componentsContainer.querySelectorAll('.component-card').forEach(card => {
      const type = card.dataset.componentType;
      const item = App.getCatalogItem(type);
      card.addEventListener('mouseenter', () => showComponentHoverDetails(card, item));
      card.addEventListener('mouseleave', () => hideHoverPopover(false));
      card.addEventListener('dragstart', (e) => {
        hideHoverPopover(true);
        e.dataTransfer.setData('text/plain', type);
        e.dataTransfer.effectAllowed = 'copy';
      });
      card.addEventListener('click', (e) => {
        if (e.target.closest('.fav-btn')) return;
        const offset = (App.state.objects.length % 5) * 0.35;
        const obj = App.createSceneObject({
          type,
          position: { x: offset, z: offset }
        });
        recordRecent(type);
        App.showToast(`Added ${obj.name} to scene`, 'success');
      });
    });
  };

  App.initLibraryPanel = function initLibraryPanel() {
    const THREE = App.THREE;
    const viewportWrapper = App.viewportWrapper;

    componentsContainer.addEventListener('scroll', () => hideHoverPopover(true));

    document.getElementById('btn-expand-all').addEventListener('click', () => {
      App.COMPONENT_CATALOG.forEach(c => App.state.expandedCategories.add(c.category));
      App.renderComponentsLibrary(searchInput.value);
    });

    document.getElementById('btn-collapse-all').addEventListener('click', () => {
      App.state.expandedCategories.clear();
      App.renderComponentsLibrary(searchInput.value);
    });

    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      clearSearchBtn.classList.toggle('hidden', !val);
      App.renderComponentsLibrary(val);
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      App.renderComponentsLibrary('');
    });

    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    viewportWrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      dropOverlay.classList.remove('hidden');
      viewportWrapper.classList.add('canvas-drop-active');
    });

    viewportWrapper.addEventListener('dragleave', (e) => {
      if (!viewportWrapper.contains(e.relatedTarget)) {
        dropOverlay.classList.add('hidden');
        viewportWrapper.classList.remove('canvas-drop-active');
      }
    });

    viewportWrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      dropOverlay.classList.add('hidden');
      viewportWrapper.classList.remove('canvas-drop-active');

      const payload = e.dataTransfer.getData('text/plain');
      if (!payload) return;

      const rect = App.renderer.domElement.getBoundingClientRect();
      App.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      App.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      App.raycaster.setFromCamera(App.pointer, App.camera);

      // Smart Surface Stacking: raycast against visible scene objects first
      let surfaceHit = null;
      if (App.state.surfaceSnap) {
        const visibleObjs = App.state.objects.filter(o => o.visible);
        const hits = App.raycaster.intersectObjects(visibleObjs, true);
        if (hits.length > 0) surfaceHit = hits[0].point;
      }

      let dropPoint = surfaceHit;
      if (!dropPoint) {
        const pt = new THREE.Vector3();
        if (App.raycaster.ray.intersectPlane(groundPlane, pt)) dropPoint = pt;
      }

      const posX = dropPoint ? Math.max(-12, Math.min(12, dropPoint.x)) : 0;
      const posZ = dropPoint ? Math.max(-12, Math.min(12, dropPoint.z)) : 0;
      const snapX = App.state.snapEnabled ? Math.round(posX * 2) / 2 : Number(posX.toFixed(2));
      const snapZ = App.state.snapEnabled ? Math.round(posZ * 2) / 2 : Number(posZ.toFixed(2));

      let created = null;
      if (payload.startsWith('mypart:')) {
        const pid = payload.slice('mypart:'.length);
        const part = App.getCachedMyParts().find(p => p.id === pid);
        if (!part) return;
        const clone = JSON.parse(JSON.stringify(part.data));
        App.reassignCloneIds(clone);
        clone.position = { x: snapX, z: snapZ };
        created = App.createSceneObject(clone);
      } else {
        if (!App.COMPONENT_CATALOG.some(c => c.type === payload)) return;
        created = App.createSceneObject({
          type: payload,
          position: { x: snapX, z: snapZ }
        });
        recordRecent(payload);
      }

      if (created && surfaceHit) {
        created.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(created);
        if (!box.isEmpty()) {
          created.position.y += (surfaceHit.y - box.min.y);
          App.updateSelectionBox();
          App.syncPropertiesPanel();
          App.pushHistory();
        }
      }

      if (created) {
        App.showToast(`Dropped ${created.name} onto workspace`, 'success');
      }
    });
  };
})();

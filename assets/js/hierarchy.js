(() => {
  const App = (window.App3D = window.App3D || {});

  function renderHierarchyRow(obj, { depth = 0, parentGroup = null } = {}) {
    const isSelected = App.state.selectedObjects.includes(obj);
    const mat = App.getPrimaryMaterial(obj);
    const colorHex = mat && mat.color ? '#' + mat.color.getHexString() : '#3b82f6';
    const isGroup = obj.userData.type === 'group';
    const isExpanded = isGroup && App.state.expandedGroups.has(obj.userData.id);
    const isHidden = !obj.visible;
    const isLocked = Boolean(obj.userData.locked);
    const inIsolatedThisGroup = parentGroup && App.state.isolatedGroup === parentGroup;
    const isChildReadonly = Boolean(parentGroup && !inIsolatedThisGroup);
    const typeLabel = isGroup ? `group (${obj.children.length})` : (obj.userData.isHole ? 'hole' : obj.userData.type.replace(/_/g, ' '));

    const rowHtml = `
      <div
        data-ctx-obj-id="${!parentGroup ? obj.userData.id : ''}"
        class="hierarchy-row group flex items-center gap-1 px-1.5 py-1 rounded-lg transition ${
          isSelected
            ? 'bg-[#DBEAFE] text-[#1D4ED8] border border-[#60A5FA]'
            : 'text-[#334155] hover:bg-[#EFF6FF] border border-transparent'
        }"
        style="padding-left: ${6 + depth * 14}px"
      >
        ${isGroup ? `
          <button type="button" data-group-toggle="${obj.userData.id}" title="${isExpanded ? 'Collapse group' : 'Expand group'}" class="p-0.5 rounded hover:bg-white/70 text-[#64748B] shrink-0">
            <svg class="w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        ` : `<span class="w-4 shrink-0"></span>`}

        <button
          type="button"
          data-obj-id="${obj.userData.id}"
          ${parentGroup ? `data-parent-group-id="${parentGroup.userData.id}"` : ''}
          title="${isChildReadonly ? 'Double-click group to edit children' : 'Click to select, Shift+Click to multi-select'}"
          class="hierarchy-item flex-1 flex items-center justify-between min-w-0 text-left text-xs ${isHidden ? 'opacity-50' : ''}"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2.5 h-2.5 rounded-sm shrink-0 border border-[#CBD5E1]" style="background:${obj.userData.isHole ? '#ef4444' : colorHex}"></span>
            <span class="truncate font-medium">${App.escapeHtml(obj.name)}</span>
          </div>
          <span class="text-[10px] text-[#64748B] capitalize ml-1.5 shrink-0">${App.escapeHtml(typeLabel)}</span>
        </button>

        ${!parentGroup ? `
          <div class="flex items-center gap-0.5 shrink-0">
            <button type="button" data-toggle-vis="${obj.userData.id}" title="${isHidden ? 'Show object' : 'Hide object'}" class="p-1 rounded hover:bg-white text-[#64748B] hover:text-[#334155] ${isHidden ? 'text-amber-600' : 'opacity-60 group-hover:opacity-100'}">
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${isHidden
                  ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'
                  : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'}
              </svg>
            </button>
            <button type="button" data-toggle-lock="${obj.userData.id}" title="${isLocked ? 'Unlock object' : 'Lock object'}" class="p-1 rounded hover:bg-white text-[#64748B] hover:text-[#334155] ${isLocked ? 'text-[#3B82F6] opacity-100' : 'opacity-60 group-hover:opacity-100'}">
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${isLocked
                  ? '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
                  : '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'}
              </svg>
            </button>
          </div>
        ` : ''}
      </div>
    `;

    let childrenHtml = '';
    if (isGroup && isExpanded) {
      childrenHtml = obj.children.map(child => renderHierarchyRow(child, { depth: depth + 1, parentGroup: obj })).join('');
    }
    return rowHtml + childrenHtml;
  }

  App.renderSceneHierarchy = function renderSceneHierarchy() {
    const list = document.getElementById('scene-hierarchy-list');
    const countBadge = document.getElementById('scene-object-count');
    countBadge.textContent = App.state.objects.length;

    if (App.state.objects.length === 0) {
      list.innerHTML = `<div class="text-[11px] text-[#64748B] text-center py-6">Scene is empty</div>`;
      return;
    }

    list.innerHTML = App.state.objects.map(obj => renderHierarchyRow(obj)).join('');

    list.querySelectorAll('[data-group-toggle]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const gid = btn.dataset.groupToggle;
        if (App.state.expandedGroups.has(gid)) App.state.expandedGroups.delete(gid);
        else App.state.expandedGroups.add(gid);
        App.renderSceneHierarchy();
      });
    });

    list.querySelectorAll('.hierarchy-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const parentGid = btn.dataset.parentGroupId;
        if (parentGid) {
          if (App.state.isolatedGroup && App.state.isolatedGroup.userData.id === parentGid) {
            const child = App.state.isolatedGroup.children.find(c => c.userData.id === btn.dataset.objId);
            if (child) App.selectObject(child, { additive: e.shiftKey });
          } else {
            const grp = App.state.objects.find(o => o.userData.id === parentGid);
            if (grp) App.enterGroupIsolation(grp);
          }
          return;
        }
        if (App.state.isolatedGroup) App.exitGroupIsolation();
        const target = App.state.objects.find(o => o.userData.id === btn.dataset.objId);
        if (target) App.selectObject(target, { additive: e.shiftKey });
      });
    });

    list.querySelectorAll('[data-toggle-vis]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = App.state.objects.find(o => o.userData.id === btn.dataset.toggleVis);
        if (!target) return;
        target.visible = !target.visible;
        if (!target.visible && App.state.selectedObject === target) {
          App.transformControls.detach();
        } else if (target.visible && App.state.selectedObject === target && !target.userData.locked) {
          App.transformControls.attach(target);
        }
        App.renderSceneHierarchy();
        App.pushHistory();
        App.markUnsaved();
      });
    });

    list.querySelectorAll('[data-toggle-lock]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = App.state.objects.find(o => o.userData.id === btn.dataset.toggleLock);
        if (!target) return;
        target.userData.locked = !target.userData.locked;
        if (App.state.selectedObject === target) {
          if (target.userData.locked) App.transformControls.detach();
          else if (target.visible) App.transformControls.attach(target);
        }
        App.renderSceneHierarchy();
        App.pushHistory();
        App.markUnsaved();
      });
    });
  };
})();

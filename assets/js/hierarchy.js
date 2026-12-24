(() => {
  const App = (window.App3D = window.App3D || {});

  App.renderSceneHierarchy = function renderSceneHierarchy() {
    const list = document.getElementById('scene-hierarchy-list');
    const countBadge = document.getElementById('scene-object-count');
    countBadge.textContent = App.state.objects.length;

    if (App.state.objects.length === 0) {
      list.innerHTML = `<div class="text-[11px] text-[#64748B] text-center py-6">Scene is empty</div>`;
      return;
    }

    list.innerHTML = App.state.objects.map(obj => {
      const isSelected = App.state.selectedObjects.includes(obj);
      const mat = App.getPrimaryMaterial(obj);
      const colorHex = mat ? '#' + mat.color.getHexString() : '#3b82f6';
      const typeLabel = obj.userData.type === 'group' ? `group (${obj.children.length})` : obj.userData.type.replace(/_/g, ' ');
      return `
        <button
          data-obj-id="${obj.userData.id}"
          title="Click to select, Shift+Click to multi-select"
          class="hierarchy-item w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition ${
            isSelected
              ? 'bg-[#DBEAFE] text-[#1D4ED8] border border-[#60A5FA]'
              : 'text-[#334155] hover:bg-[#EFF6FF] border border-transparent'
          }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2.5 h-2.5 rounded-sm shrink-0 border border-[#CBD5E1]" style="background:${colorHex}"></span>
            <span class="truncate font-medium">${App.escapeHtml(obj.name)}</span>
          </div>
          <span class="text-[10px] text-[#64748B] capitalize ml-2 shrink-0">${App.escapeHtml(typeLabel)}</span>
        </button>
      `;
    }).join('');

    list.querySelectorAll('.hierarchy-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = App.state.objects.find(o => o.userData.id === btn.dataset.objId);
        if (target) App.selectObject(target, { additive: e.shiftKey });
      });
    });
  };
})();

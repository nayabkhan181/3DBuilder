(() => {
  const App = (window.App3D = window.App3D || {});

  const propEmpty = document.getElementById('properties-empty');
  const propForm = document.getElementById('properties-form');
  const selectedTypeBadge = document.getElementById('selected-type-badge');

  const elName = document.getElementById('prop-name');
  const elPosX = document.getElementById('prop-pos-x');
  const elPosY = document.getElementById('prop-pos-y');
  const elPosZ = document.getElementById('prop-pos-z');
  const elRotX = document.getElementById('prop-rot-x');
  const elRotY = document.getElementById('prop-rot-y');
  const elRotZ = document.getElementById('prop-rot-z');
  const elDimW = document.getElementById('prop-dim-w');
  const elDimH = document.getElementById('prop-dim-h');
  const elDimD = document.getElementById('prop-dim-d');
  const elScaleUniform = document.getElementById('prop-scale-uniform');
  const elScaleX = document.getElementById('prop-scale-x');
  const elScaleY = document.getElementById('prop-scale-y');
  const elScaleZ = document.getElementById('prop-scale-z');
  const elColor = document.getElementById('prop-color');
  const elColorHex = document.getElementById('prop-color-hex');
  const elMaterialType = document.getElementById('prop-material-type');
  const elRoughness = document.getElementById('prop-roughness');
  const elRoughnessVal = document.getElementById('prop-roughness-val');
  const elMetalness = document.getElementById('prop-metalness');
  const elMetalnessVal = document.getElementById('prop-metalness-val');
  const elOpacity = document.getElementById('prop-opacity');
  const elOpacityVal = document.getElementById('prop-opacity-val');
  const elWireframe = document.getElementById('prop-wireframe');

  App.syncPropertiesPanel = function syncPropertiesPanel() {
    const THREE = App.THREE;
    const obj = App.state.selectedObject;
    if (!obj) {
      propEmpty.classList.remove('hidden');
      propForm.classList.add('hidden');
      selectedTypeBadge.classList.add('hidden');
      return;
    }

    propEmpty.classList.add('hidden');
    propForm.classList.remove('hidden');
    selectedTypeBadge.classList.remove('hidden');
    selectedTypeBadge.textContent = obj.userData.type.toUpperCase();

    const base = obj.userData.baseSize || { w: 1, h: 1, d: 1 };

    elName.value = obj.name;
    elPosX.value = obj.position.x.toFixed(2);
    elPosY.value = obj.position.y.toFixed(2);
    elPosZ.value = obj.position.z.toFixed(2);

    elRotX.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.x));
    elRotY.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.y));
    elRotZ.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.z));

    elDimW.value = (base.w * obj.scale.x).toFixed(2);
    elDimH.value = (base.h * obj.scale.y).toFixed(2);
    elDimD.value = (base.d * obj.scale.z).toFixed(2);

    elScaleX.value = obj.scale.x.toFixed(2);
    elScaleY.value = obj.scale.y.toFixed(2);
    elScaleZ.value = obj.scale.z.toFixed(2);

    const mat = App.getPrimaryMaterial(obj);
    const hex = mat ? '#' + mat.color.getHexString() : '#3b82f6';
    elColor.value = hex;
    elColorHex.value = hex.toUpperCase();

    elMaterialType.value = obj.userData.materialPreset || 'standard';
    elRoughness.value = mat ? mat.roughness : 0.4;
    elRoughnessVal.textContent = Number(elRoughness.value).toFixed(2);
    elMetalness.value = mat ? mat.metalness : 0.15;
    elMetalnessVal.textContent = Number(elMetalness.value).toFixed(2);
    elOpacity.value = mat ? mat.opacity : 1;
    elOpacityVal.textContent = `${Math.round(Number(elOpacity.value) * 100)}%`;
    elWireframe.checked = mat ? mat.wireframe : false;
  };

  function bindNumericProperty(inputEl, applyFn) {
    inputEl.addEventListener('input', () => {
      if (!App.state.selectedObject) return;
      const val = parseFloat(inputEl.value);
      if (Number.isNaN(val)) return;
      applyFn(App.state.selectedObject, val);
      App.updateSelectionBox();
      App.markUnsaved();
    });
    inputEl.addEventListener('change', () => {
      App.syncPropertiesPanel();
      App.pushHistory();
    });
  }

  function bindDimensionInput(inputEl, axis, baseKey) {
    inputEl.addEventListener('input', () => {
      const obj = App.state.selectedObject;
      if (!obj) return;
      const val = parseFloat(inputEl.value);
      if (Number.isNaN(val) || val <= 0.01) return;
      const base = obj.userData.baseSize[baseKey] || 1;
      obj.scale[axis] = Math.max(0.05, val / base);
      elScaleX.value = obj.scale.x.toFixed(2);
      elScaleY.value = obj.scale.y.toFixed(2);
      elScaleZ.value = obj.scale.z.toFixed(2);
      App.updateSelectionBox();
      App.markUnsaved();
    });
    inputEl.addEventListener('change', () => {
      App.syncPropertiesPanel();
      App.pushHistory();
    });
  }

  function bindScaleInput(inputEl, axis) {
    inputEl.addEventListener('input', () => {
      const obj = App.state.selectedObject;
      if (!obj) return;
      const val = parseFloat(inputEl.value);
      if (Number.isNaN(val) || val < 0.05) return;
      if (elScaleUniform.checked) {
        obj.scale.set(val, val, val);
        elScaleX.value = val.toFixed(2);
        elScaleY.value = val.toFixed(2);
        elScaleZ.value = val.toFixed(2);
      } else {
        obj.scale[axis] = val;
      }
      const base = obj.userData.baseSize;
      elDimW.value = (base.w * obj.scale.x).toFixed(2);
      elDimH.value = (base.h * obj.scale.y).toFixed(2);
      elDimD.value = (base.d * obj.scale.z).toFixed(2);
      App.updateSelectionBox();
      App.markUnsaved();
    });
    inputEl.addEventListener('change', () => {
      App.syncPropertiesPanel();
      App.pushHistory();
    });
  }

  function applyColor(hex, record = false) {
    if (!App.state.selectedObject) return;
    const includeAccent = App.state.selectedObject.userData.type === 'group';
    App.applyToObjectMaterials(App.state.selectedObject, (mat, isAccent) => {
      if (!isAccent || includeAccent) mat.color.set(hex);
    });
    elColor.value = hex;
    elColorHex.value = hex.toUpperCase();
    App.renderSceneHierarchy();
    App.markUnsaved();
    if (record) App.pushHistory();
  }

  App.initPropertiesPanel = function initPropertiesPanel({ onDelete } = {}) {
    const THREE = App.THREE;

    elName.addEventListener('input', () => {
      if (!App.state.selectedObject) return;
      App.state.selectedObject.name = elName.value || 'Unnamed Object';
      App.renderSceneHierarchy();
      App.markUnsaved();
    });
    elName.addEventListener('change', () => App.pushHistory());

    bindNumericProperty(elPosX, (o, v) => { o.position.x = v; });
    bindNumericProperty(elPosY, (o, v) => { o.position.y = v; });
    bindNumericProperty(elPosZ, (o, v) => { o.position.z = v; });

    bindNumericProperty(elRotX, (o, v) => { o.rotation.x = THREE.MathUtils.degToRad(v); });
    bindNumericProperty(elRotY, (o, v) => { o.rotation.y = THREE.MathUtils.degToRad(v); });
    bindNumericProperty(elRotZ, (o, v) => { o.rotation.z = THREE.MathUtils.degToRad(v); });

    bindDimensionInput(elDimW, 'x', 'w');
    bindDimensionInput(elDimH, 'y', 'h');
    bindDimensionInput(elDimD, 'z', 'd');

    bindScaleInput(elScaleX, 'x');
    bindScaleInput(elScaleY, 'y');
    bindScaleInput(elScaleZ, 'z');

    elColor.addEventListener('input', (e) => applyColor(e.target.value, false));
    elColor.addEventListener('change', () => App.pushHistory());

    elColorHex.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        applyColor(val, false);
      }
    });
    elColorHex.addEventListener('change', () => App.pushHistory());

    document.querySelectorAll('[data-swatch]').forEach(btn => {
      btn.addEventListener('click', () => applyColor(btn.dataset.swatch, true));
    });

    elMaterialType.addEventListener('change', () => {
      const obj = App.state.selectedObject;
      if (!obj) return;
      const preset = elMaterialType.value;
      obj.userData.materialPreset = preset;
      let r = 0.4, m = 0.15;
      if (preset === 'matte') { r = 0.92; m = 0.0; }
      else if (preset === 'glossy') { r = 0.08; m = 0.05; }
      else if (preset === 'metallic') { r = 0.25; m = 0.9; }
      App.applyToObjectMaterials(obj, (mat) => {
        mat.roughness = r;
        mat.metalness = m;
      });
      App.syncPropertiesPanel();
      App.pushHistory();
      App.markUnsaved();
    });

    elRoughness.addEventListener('input', () => {
      if (!App.state.selectedObject) return;
      const v = parseFloat(elRoughness.value);
      App.applyToObjectMaterials(App.state.selectedObject, (mat) => { mat.roughness = v; });
      elRoughnessVal.textContent = v.toFixed(2);
      App.markUnsaved();
    });
    elRoughness.addEventListener('change', () => App.pushHistory());

    elMetalness.addEventListener('input', () => {
      if (!App.state.selectedObject) return;
      const v = parseFloat(elMetalness.value);
      App.applyToObjectMaterials(App.state.selectedObject, (mat) => { mat.metalness = v; });
      elMetalnessVal.textContent = v.toFixed(2);
      App.markUnsaved();
    });
    elMetalness.addEventListener('change', () => App.pushHistory());

    elOpacity.addEventListener('input', () => {
      if (!App.state.selectedObject) return;
      const v = parseFloat(elOpacity.value);
      App.applyToObjectMaterials(App.state.selectedObject, (mat) => {
        mat.opacity = v;
        mat.transparent = v < 1;
        mat.needsUpdate = true;
      });
      elOpacityVal.textContent = `${Math.round(v * 100)}%`;
      App.markUnsaved();
    });
    elOpacity.addEventListener('change', () => App.pushHistory());

    elWireframe.addEventListener('change', () => {
      if (!App.state.selectedObject) return;
      App.applyToObjectMaterials(App.state.selectedObject, (mat) => { mat.wireframe = elWireframe.checked; });
      App.pushHistory();
      App.markUnsaved();
    });

    document.getElementById('btn-reset-transform').addEventListener('click', () => {
      const obj = App.state.selectedObject;
      if (!obj) return;
      const baseH = obj.userData.baseSize?.h || 1;
      const baseMinY = obj.userData.baseMinY || 0;
      const restY = obj.isMesh ? baseH / 2 : Math.max(0, -baseMinY);
      obj.position.set(0, restY, 0);
      obj.rotation.set(0, 0, 0);
      obj.scale.set(1, 1, 1);
      App.updateSelectionBox();
      App.syncPropertiesPanel();
      App.pushHistory();
      App.markUnsaved();
      App.showToast('Object transformation reset', 'info');
    });

    document.getElementById('btn-prop-delete').addEventListener('click', () => {
      onDelete?.();
    });
  };
})();

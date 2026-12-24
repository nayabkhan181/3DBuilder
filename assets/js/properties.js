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
  const elIsHole = document.getElementById('prop-is-hole');
  const elEmissiveColor = document.getElementById('prop-emissive-color');
  const elEmissiveIntensity = document.getElementById('prop-emissive-intensity');
  const elEmissiveIntensityVal = document.getElementById('prop-emissive-intensity-val');
  const elTexturePreset = document.getElementById('prop-texture-preset');
  const elTextureRepeat = document.getElementById('prop-texture-repeat');
  const elTextureRepeatVal = document.getElementById('prop-texture-repeat-val');
  const elTextureFile = document.getElementById('prop-texture-file');
  const btnUploadTexture = document.getElementById('btn-upload-texture');
  const btnClearTexture = document.getElementById('btn-clear-texture');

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
    selectedTypeBadge.textContent = obj.userData.isHole ? 'HOLE' : obj.userData.type.toUpperCase();

    const base = obj.userData.baseSize || { w: 1, h: 1, d: 1 };

    elName.value = obj.name;
    elPosX.value = obj.position.x.toFixed(2);
    elPosY.value = obj.position.y.toFixed(2);
    elPosZ.value = obj.position.z.toFixed(2);

    elRotX.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.x));
    elRotY.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.y));
    elRotZ.value = Math.round(THREE.MathUtils.radToDeg(obj.rotation.z));

    elDimW.value = (base.w * Math.abs(obj.scale.x)).toFixed(2);
    elDimH.value = (base.h * Math.abs(obj.scale.y)).toFixed(2);
    elDimD.value = (base.d * Math.abs(obj.scale.z)).toFixed(2);

    elScaleX.value = obj.scale.x.toFixed(2);
    elScaleY.value = obj.scale.y.toFixed(2);
    elScaleZ.value = obj.scale.z.toFixed(2);

    const mat = App.getPrimaryMaterial(obj);
    const hex = mat && mat.color ? '#' + mat.color.getHexString() : '#3b82f6';
    elColor.value = hex;
    elColorHex.value = hex.toUpperCase();

    elMaterialType.value = obj.userData.materialPreset || 'standard';
    elRoughness.value = mat && typeof mat.roughness === 'number' ? mat.roughness : 0.4;
    elRoughnessVal.textContent = Number(elRoughness.value).toFixed(2);
    elMetalness.value = mat && typeof mat.metalness === 'number' ? mat.metalness : 0.15;
    elMetalnessVal.textContent = Number(elMetalness.value).toFixed(2);
    elOpacity.value = mat && typeof mat.opacity === 'number' ? mat.opacity : 1;
    elOpacityVal.textContent = `${Math.round(Number(elOpacity.value) * 100)}%`;
    elWireframe.checked = mat ? Boolean(mat.wireframe) : false;
    if (elIsHole) elIsHole.checked = Boolean(obj.userData.isHole);

    if (elEmissiveColor && elEmissiveIntensity && elEmissiveIntensityVal) {
      const emHex = mat && mat.emissive ? '#' + mat.emissive.getHexString() : '#000000';
      elEmissiveColor.value = emHex;
      const emInt = mat && typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0;
      elEmissiveIntensity.value = emInt;
      elEmissiveIntensityVal.textContent = Number(emInt).toFixed(2);
    }

    if (elTexturePreset && elTextureRepeat && elTextureRepeatVal) {
      elTexturePreset.value = obj.userData.texturePreset || 'none';
      const rep = obj.userData.textureRepeat || 1;
      elTextureRepeat.value = rep;
      elTextureRepeatVal.textContent = `${rep}x`;
      if (btnClearTexture) {
        btnClearTexture.classList.toggle('hidden', (obj.userData.texturePreset || 'none') === 'none');
      }
    }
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
      const sign = obj.scale[axis] < 0 ? -1 : 1;
      obj.scale[axis] = sign * Math.max(0.05, val / base);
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
      if (Number.isNaN(val) || Math.abs(val) < 0.05) return;
      if (elScaleUniform.checked) {
        obj.scale.set(val, val, val);
        elScaleX.value = val.toFixed(2);
        elScaleY.value = val.toFixed(2);
        elScaleZ.value = val.toFixed(2);
      } else {
        obj.scale[axis] = val;
      }
      const base = obj.userData.baseSize;
      elDimW.value = (base.w * Math.abs(obj.scale.x)).toFixed(2);
      elDimH.value = (base.h * Math.abs(obj.scale.y)).toFixed(2);
      elDimD.value = (base.d * Math.abs(obj.scale.z)).toFixed(2);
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
    App.state.selectedObject.userData.savedColor = hex;
    App.applyToObjectMaterials(App.state.selectedObject, (mat, isAccent) => {
      if (!isAccent || includeAccent) mat.color.set(hex);
    });
    elColor.value = hex;
    elColorHex.value = hex.toUpperCase();
    App.renderSceneHierarchy();
    App.markUnsaved();
    if (record) App.pushHistory();
  }

  function downscaleImageFile(file, maxSize = 512) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/webp', 0.86));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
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
      let r = 0.4, m = 0.15, op = 1, emInt = 0;
      if (preset === 'matte') { r = 0.92; m = 0.0; }
      else if (preset === 'glossy') { r = 0.08; m = 0.05; }
      else if (preset === 'metallic') { r = 0.22; m = 0.92; }
      else if (preset === 'glass') { r = 0.05; m = 0.05; op = 0.38; }
      else if (preset === 'neon') { r = 0.2; m = 0.1; emInt = 1.25; }

      const primaryMat = App.getPrimaryMaterial(obj);
      const colHex = primaryMat?.color ? '#' + primaryMat.color.getHexString() : '#3b82f6';

      App.applyToObjectMaterials(obj, (mat, isAccent) => {
        mat.roughness = r;
        mat.metalness = m;
        mat.opacity = op;
        mat.transparent = op < 1;
        if (preset === 'neon' && (!isAccent || obj.userData.type === 'group')) {
          mat.emissive?.set(colHex);
          mat.emissiveIntensity = emInt;
        } else if (preset !== 'neon') {
          mat.emissiveIntensity = 0;
        }
        mat.needsUpdate = true;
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
      App.state.selectedObject.userData.savedOpacity = v;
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

    if (elIsHole) {
      elIsHole.addEventListener('change', () => {
        const obj = App.state.selectedObject;
        if (!obj) return;
        const makeHole = elIsHole.checked;
        const primaryMat = App.getPrimaryMaterial(obj);
        if (makeHole) {
          obj.userData.savedColor = obj.userData.savedColor || (primaryMat?.color ? '#' + primaryMat.color.getHexString() : '#3b82f6');
          obj.userData.savedOpacity = typeof primaryMat?.opacity === 'number' ? primaryMat.opacity : 1;
          obj.userData.isHole = true;
          App.applyToObjectMaterials(obj, (mat) => {
            mat.color.set('#ef4444');
            mat.opacity = 0.42;
            mat.transparent = true;
            mat.needsUpdate = true;
          });
          obj.traverse(c => { if (c.isMesh) c.castShadow = false; });
        } else {
          obj.userData.isHole = false;
          const restoreColor = obj.userData.savedColor || '#3b82f6';
          const restoreOpacity = typeof obj.userData.savedOpacity === 'number' ? obj.userData.savedOpacity : 1;
          App.applyToObjectMaterials(obj, (mat, isAccent) => {
            if (!isAccent || obj.userData.type === 'group') mat.color.set(restoreColor);
            mat.opacity = restoreOpacity;
            mat.transparent = restoreOpacity < 1;
            mat.needsUpdate = true;
          });
          obj.traverse(c => { if (c.isMesh) c.castShadow = true; });
        }
        App.syncPropertiesPanel();
        App.renderSceneHierarchy();
        App.pushHistory();
        App.markUnsaved();
      });
    }

    if (elEmissiveColor && elEmissiveIntensity) {
      elEmissiveColor.addEventListener('input', (e) => {
        const obj = App.state.selectedObject;
        if (!obj) return;
        const hex = e.target.value;
        App.applyToObjectMaterials(obj, (mat, isAccent) => {
          if (!isAccent || obj.userData.type === 'group') mat.emissive?.set(hex);
        });
        App.markUnsaved();
      });
      elEmissiveColor.addEventListener('change', () => App.pushHistory());

      elEmissiveIntensity.addEventListener('input', () => {
        const obj = App.state.selectedObject;
        if (!obj) return;
        const v = parseFloat(elEmissiveIntensity.value);
        App.applyToObjectMaterials(obj, (mat, isAccent) => {
          if (!isAccent || obj.userData.type === 'group') mat.emissiveIntensity = v;
        });
        if (elEmissiveIntensityVal) elEmissiveIntensityVal.textContent = v.toFixed(2);
        App.markUnsaved();
      });
      elEmissiveIntensity.addEventListener('change', () => App.pushHistory());
    }

    if (elTexturePreset && elTextureRepeat) {
      elTexturePreset.addEventListener('change', () => {
        const obj = App.state.selectedObject;
        if (!obj || !App.applyTextureToObject) return;
        const preset = elTexturePreset.value;
        if (preset === 'custom' && !obj.userData.customTextureDataUrl) {
          elTextureFile?.click();
          return;
        }
        const repeat = parseInt(elTextureRepeat.value, 10) || 1;
        App.applyTextureToObject(obj, preset, repeat, obj.userData.customTextureDataUrl);
        if (btnClearTexture) btnClearTexture.classList.toggle('hidden', preset === 'none');
        App.pushHistory();
        App.markUnsaved();
      });

      elTextureRepeat.addEventListener('input', () => {
        const obj = App.state.selectedObject;
        if (!obj || !App.applyTextureToObject) return;
        const repeat = parseInt(elTextureRepeat.value, 10) || 1;
        if (elTextureRepeatVal) elTextureRepeatVal.textContent = `${repeat}x`;
        const preset = obj.userData.texturePreset || 'none';
        if (preset !== 'none') {
          App.applyTextureToObject(obj, preset, repeat, obj.userData.customTextureDataUrl);
        } else {
          obj.userData.textureRepeat = repeat;
        }
        App.markUnsaved();
      });
      elTextureRepeat.addEventListener('change', () => App.pushHistory());
    }

    if (btnUploadTexture && elTextureFile) {
      btnUploadTexture.addEventListener('click', () => {
        elTextureFile.value = '';
        elTextureFile.click();
      });

      elTextureFile.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        const obj = App.state.selectedObject;
        if (!file || !obj || !App.applyTextureToObject) return;
        try {
          const dataUrl = await downscaleImageFile(file, 512);
          const repeat = parseInt(elTextureRepeat?.value || '1', 10) || 1;
          App.applyTextureToObject(obj, 'custom', repeat, dataUrl);
          if (elTexturePreset) elTexturePreset.value = 'custom';
          if (btnClearTexture) btnClearTexture.classList.remove('hidden');
          App.pushHistory();
          App.markUnsaved();
          App.showToast(`Applied texture "${file.name}"`, 'success');
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      });
    }

    if (btnClearTexture) {
      btnClearTexture.addEventListener('click', () => {
        const obj = App.state.selectedObject;
        if (!obj || !App.applyTextureToObject) return;
        App.applyTextureToObject(obj, 'none', 1, null);
        if (elTexturePreset) elTexturePreset.value = 'none';
        btnClearTexture.classList.add('hidden');
        App.pushHistory();
        App.markUnsaved();
        App.showToast('Cleared texture', 'info');
      });
    }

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

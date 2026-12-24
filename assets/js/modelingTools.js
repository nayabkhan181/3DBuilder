(() => {
  const App = (window.App3D = window.App3D || {});

  // ==================== ARRAY GENERATOR ====================
  App.openArrayModal = function openArrayModal() {
    if (!App.state.selectedObject) {
      App.showToast('Select an object first', 'info');
      return;
    }
    document.getElementById('array-modal')?.classList.remove('hidden');
  };

  App.closeArrayModal = function closeArrayModal() {
    document.getElementById('array-modal')?.classList.add('hidden');
  };

  function applyArrayPattern() {
    const src = App.state.selectedObject;
    if (!src) return;
    const type = document.getElementById('array-type').value;
    const baseData = App.serializeObject(src);
    const created = [];

    App.state.isApplyingHistory = true;
    try {
      if (type === 'linear') {
        const count = Math.max(2, Math.min(24, parseInt(document.getElementById('array-count').value, 10) || 4));
        const dx = parseFloat(document.getElementById('array-dx').value) || 0;
        const dy = parseFloat(document.getElementById('array-dy').value) || 0;
        const dz = parseFloat(document.getElementById('array-dz').value) || 0;
        for (let i = 1; i < count; i++) {
          const clone = JSON.parse(JSON.stringify(baseData));
          App.reassignCloneIds(clone);
          clone.name = `${src.name} #${i + 1}`;
          clone.position.x += dx * i;
          clone.position.y += dy * i;
          clone.position.z += dz * i;
          created.push(App.createSceneObject(clone, { selectAfter: false, recordHistory: false }));
        }
      } else if (type === 'radial') {
        const count = Math.max(2, Math.min(32, parseInt(document.getElementById('array-radial-count').value, 10) || 6));
        const radius = parseFloat(document.getElementById('array-radial-radius').value) || 2;
        const angleDeg = parseFloat(document.getElementById('array-radial-angle').value) || 360;
        const rotateAlign = document.getElementById('array-radial-rotate').checked;
        const totalRad = App.THREE.MathUtils.degToRad(angleDeg);
        const cx = src.position.x;
        const cz = src.position.z;
        for (let i = 1; i < count; i++) {
          const theta = (totalRad / count) * i;
          const clone = JSON.parse(JSON.stringify(baseData));
          App.reassignCloneIds(clone);
          clone.name = `${src.name} #${i + 1}`;
          clone.position.x = cx + Math.sin(theta) * radius;
          clone.position.z = cz + (Math.cos(theta) - 1) * radius;
          if (rotateAlign) clone.rotation.y += theta;
          created.push(App.createSceneObject(clone, { selectAfter: false, recordHistory: false }));
        }
      } else if (type === 'grid') {
        const rows = Math.max(1, Math.min(10, parseInt(document.getElementById('array-grid-rows').value, 10) || 3));
        const cols = Math.max(1, Math.min(10, parseInt(document.getElementById('array-grid-cols').value, 10) || 3));
        const sx = parseFloat(document.getElementById('array-grid-sx').value) || 1.5;
        const sz = parseFloat(document.getElementById('array-grid-sz').value) || 1.5;
        let idx = 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (r === 0 && c === 0) continue;
            const clone = JSON.parse(JSON.stringify(baseData));
            App.reassignCloneIds(clone);
            clone.name = `${src.name} #${idx++}`;
            clone.position.x += c * sx;
            clone.position.z += r * sz;
            created.push(App.createSceneObject(clone, { selectAfter: false, recordHistory: false }));
          }
        }
      }
    } finally {
      App.state.isApplyingHistory = false;
    }

    if (created.length > 0) {
      App.selectObject(created[created.length - 1]);
      App.pushHistory();
      App.markUnsaved();
      App.showToast(`Created ${created.length} array copies`, 'success');
    }
    App.closeArrayModal();
  }

  // ==================== 2D EXTRUDE / LATHE EDITOR ====================
  let profilePoints = [
    { x: -0.6, y: -0.6 },
    { x: 0.6, y: -0.6 },
    { x: 0.6, y: 0.1 },
    { x: 0.0, y: 0.7 },
    { x: -0.6, y: 0.1 }
  ];

  function drawProfileCanvas() {
    const canvas = document.getElementById('extrude-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= w; i += 28) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Axes
    ctx.strokeStyle = '#94A3B8';
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

    if (profilePoints.length === 0) return;
    const scale = 100;
    const toPx = (pt) => ({ x: w / 2 + pt.x * scale, y: h / 2 - pt.y * scale });

    ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    profilePoints.forEach((pt, idx) => {
      const p = toPx(pt);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    if (profilePoints.length >= 3) ctx.closePath();
    ctx.fill();
    ctx.stroke();

    profilePoints.forEach((pt, idx) => {
      const p = toPx(pt);
      ctx.fillStyle = idx === 0 ? '#22C55E' : '#1D4ED8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  App.openExtrudeModal = function openExtrudeModal() {
    document.getElementById('extrude-modal')?.classList.remove('hidden');
    drawProfileCanvas();
  };

  App.closeExtrudeModal = function closeExtrudeModal() {
    document.getElementById('extrude-modal')?.classList.add('hidden');
  };

  function createProfileMesh() {
    const THREE = App.THREE;
    if (profilePoints.length < 3) {
      App.showToast('Plot at least 3 points on the 2D profile', 'info');
      return;
    }
    const mode = document.getElementById('extrude-mode').value;
    const depth = Math.max(0.1, parseFloat(document.getElementById('extrude-depth').value) || 0.6);
    const bevel = document.getElementById('extrude-bevel').checked;

    let geo;
    if (mode === 'lathe') {
      const lathePts = profilePoints.map(p => new THREE.Vector2(Math.max(0.02, Math.abs(p.x)), p.y));
      geo = new THREE.LatheGeometry(lathePts, 28);
    } else {
      const shape = new THREE.Shape();
      shape.moveTo(profilePoints[0].x, profilePoints[0].y);
      for (let i = 1; i < profilePoints.length; i++) {
        shape.lineTo(profilePoints[i].x, profilePoints[i].y);
      }
      shape.closePath();
      geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevel,
        bevelThickness: bevel ? 0.05 : 0,
        bevelSize: bevel ? 0.04 : 0,
        bevelSegments: bevel ? 2 : 0
      });
      geo.center();
    }

    const geoData = App.serializeGeometryData(geo);
    geo.dispose();
    const created = App.createSceneObject({
      type: 'custom_geo',
      name: mode === 'lathe' ? 'Revolved Profile' : 'Extruded Shape',
      geometryData: geoData,
      material: { color: '#3b82f6', preset: 'standard', roughness: 0.35, metalness: 0.15 }
    });
    App.closeExtrudeModal();
    App.showToast(`Created "${created.name}"`, 'success');
  }

  // ==================== 3D TEXT GENERATOR ====================
  let cachedFont = null;

  App.openText3DModal = function openText3DModal() {
    document.getElementById('text3d-modal')?.classList.remove('hidden');
  };

  App.closeText3DModal = function closeText3DModal() {
    document.getElementById('text3d-modal')?.classList.add('hidden');
  };

  function create3DTextObject() {
    const THREE = App.THREE;
    const text = (document.getElementById('text3d-input').value || '3D').trim();
    const size = Math.max(0.2, parseFloat(document.getElementById('text3d-size').value) || 0.8);
    const depth = Math.max(0.05, parseFloat(document.getElementById('text3d-depth').value) || 0.25);
    const color = document.getElementById('text3d-color').value || '#3b82f6';
    if (!text) return;

    const buildWithFont = (font) => {
      const geo = new App.TextGeometry(text, {
        font,
        size,
        height: depth,
        curveSegments: 6,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 2
      });
      geo.center();
      const geoData = App.serializeGeometryData(geo);
      geo.dispose();
      const created = App.createSceneObject({
        type: 'custom_geo',
        name: `Text: ${text.slice(0, 14)}`,
        geometryData: geoData,
        material: { color, preset: 'standard', roughness: 0.35, metalness: 0.15 }
      });
      App.closeText3DModal();
      App.showToast(`Created 3D text "${text}"`, 'success');
      return created;
    };

    if (App.FontLoader && App.TextGeometry) {
      if (cachedFont) {
        buildWithFont(cachedFont);
        return;
      }
      const fontUrl = 'https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json';
      new App.FontLoader().load(
        fontUrl,
        (font) => {
          cachedFont = font;
          buildWithFont(font);
        },
        undefined,
        () => {
          // Offline fallback: crisp textured plaque
          const created = createTextPlaqueFallback(THREE, text, size, depth, color);
          App.closeText3DModal();
          App.showToast(`Created text plaque "${text}" (offline fallback)`, 'info');
          return created;
        }
      );
    } else {
      createTextPlaqueFallback(THREE, text, size, depth, color);
      App.closeText3DModal();
      App.showToast(`Created text plaque "${text}"`, 'info');
    }
  }

  function createTextPlaqueFallback(THREE, text, size, depth, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = color;
    ctx.font = 'bold 72px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 80);
    const dataUrl = canvas.toDataURL('image/png');
    const geo = new THREE.BoxGeometry(Math.max(1.2, text.length * size * 0.65), size * 1.1, depth);
    const geoData = App.serializeGeometryData(geo);
    geo.dispose();
    return App.createSceneObject({
      type: 'custom_geo',
      name: `Text: ${text.slice(0, 14)}`,
      geometryData: geoData,
      material: { color: '#ffffff', preset: 'standard', texturePreset: 'custom', customTextureDataUrl: dataUrl }
    });
  }

  App.initModelingTools = function initModelingTools() {
    // Array Modal
    const arrayType = document.getElementById('array-type');
    if (arrayType) {
      arrayType.addEventListener('change', () => {
        const v = arrayType.value;
        document.getElementById('array-linear-fields')?.classList.toggle('hidden', v !== 'linear');
        document.getElementById('array-radial-fields')?.classList.toggle('hidden', v !== 'radial');
        document.getElementById('array-grid-fields')?.classList.toggle('hidden', v !== 'grid');
      });
    }
    document.getElementById('btn-array-open')?.addEventListener('click', App.openArrayModal);
    document.getElementById('close-array-modal')?.addEventListener('click', App.closeArrayModal);
    document.getElementById('btn-apply-array')?.addEventListener('click', applyArrayPattern);

    // Extrude Modal
    const extrudeCanvas = document.getElementById('extrude-canvas');
    if (extrudeCanvas) {
      extrudeCanvas.addEventListener('click', (e) => {
        const rect = extrudeCanvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const x = Number(((px - extrudeCanvas.width / 2) / 100).toFixed(2));
        const y = Number(((extrudeCanvas.height / 2 - py) / 100).toFixed(2));
        profilePoints.push({ x, y });
        drawProfileCanvas();
      });
    }
    document.getElementById('btn-extrude-open')?.addEventListener('click', App.openExtrudeModal);
    document.getElementById('close-extrude-modal')?.addEventListener('click', App.closeExtrudeModal);
    document.getElementById('btn-extrude-clear')?.addEventListener('click', () => {
      profilePoints = [];
      drawProfileCanvas();
    });
    document.getElementById('btn-extrude-preset-star')?.addEventListener('click', () => {
      profilePoints = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 0.9 : 0.42;
        profilePoints.push({ x: Number((Math.cos(a) * r).toFixed(2)), y: Number((Math.sin(a) * r).toFixed(2)) });
      }
      drawProfileCanvas();
    });
    document.getElementById('btn-extrude-preset-bracket')?.addEventListener('click', () => {
      profilePoints = [
        { x: -0.8, y: -0.8 }, { x: 0.8, y: -0.8 }, { x: 0.8, y: -0.3 },
        { x: -0.3, y: -0.3 }, { x: -0.3, y: 0.8 }, { x: -0.8, y: 0.8 }
      ];
      drawProfileCanvas();
    });
    document.getElementById('btn-apply-extrude')?.addEventListener('click', createProfileMesh);

    // 3D Text Modal
    document.getElementById('btn-text3d-open')?.addEventListener('click', App.openText3DModal);
    document.getElementById('close-text3d-modal')?.addEventListener('click', App.closeText3DModal);
    document.getElementById('btn-apply-text3d')?.addEventListener('click', create3DTextObject);
  };
})();

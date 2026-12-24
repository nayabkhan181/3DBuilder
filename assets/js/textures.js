(() => {
  const App = (window.App3D = window.App3D || {});

  const TEXTURE_CACHE = new Map();
  const BUMP_PRESETS = new Set(['wood', 'brick', 'concrete', 'metal', 'carbon']);

  function buildProceduralCanvas(preset, isBump = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    if (preset === 'wood') {
      ctx.fillStyle = isBump ? '#808080' : '#c89b6e';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        ctx.strokeStyle = isBump
          ? (y % 12 === 0 ? '#404040' : '#a0a0a0')
          : (y % 12 === 0 ? 'rgba(92,56,28,0.35)' : 'rgba(120,76,38,0.18)');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + Math.sin(y * 0.08) * 6, 170, y - Math.cos(y * 0.06) * 6, 256, y);
        ctx.stroke();
      }
    } else if (preset === 'brick') {
      ctx.fillStyle = isBump ? '#303030' : '#cbd5e1';
      ctx.fillRect(0, 0, 256, 256);
      const bw = 64, bh = 32, gap = 4;
      for (let row = 0; row < 8; row++) {
        const offset = (row % 2) * (bw / 2);
        for (let col = -1; col < 5; col++) {
          ctx.fillStyle = isBump ? '#d8d8d8' : ((row + col) % 2 === 0 ? '#b94a3e' : '#a84035');
          ctx.fillRect(col * bw + offset + gap / 2, row * bh + gap / 2, bw - gap, bh - gap);
        }
      }
    } else if (preset === 'concrete') {
      ctx.fillStyle = isBump ? '#808080' : '#cbd5e1';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2400; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        ctx.fillStyle = isBump
          ? (i % 2 === 0 ? '#555555' : '#b5b5b5')
          : (i % 2 === 0 ? 'rgba(100,116,139,0.22)' : 'rgba(255,255,255,0.25)');
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (preset === 'metal') {
      ctx.fillStyle = isBump ? '#808080' : '#e2e8f0';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        ctx.fillStyle = isBump
          ? (y % 4 === 0 ? '#686868' : '#9c9c9c')
          : (y % 4 === 0 ? 'rgba(148,163,184,0.35)' : 'rgba(255,255,255,0.3)');
        ctx.fillRect(0, y, 256, 1);
      }
    } else if (preset === 'checker') {
      const size = 32;
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#64748b';
          ctx.fillRect(x * size, y * size, size, size);
        }
      }
    } else if (preset === 'marble') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      for (let i = 0; i < 14; i++) {
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, (i * 22) % 256);
        ctx.bezierCurveTo(80, (i * 35 + 40) % 256, 170, (i * 19 + 120) % 256, 256, (i * 29 + 60) % 256);
        ctx.stroke();
      }
    } else if (preset === 'grid') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
    } else if (preset === 'carbon') {
      ctx.fillStyle = isBump ? '#404040' : '#1e293b';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        for (let x = 0; x < 256; x += 16) {
          ctx.fillStyle = isBump
            ? (((x + y) / 16) % 2 === 0 ? '#c0c0c0' : '#606060')
            : (((x + y) / 16) % 2 === 0 ? '#334155' : '#0f172a');
          ctx.fillRect(x, y, 14, 14);
        }
      }
    }
    return canvas;
  }

  App.createProceduralTexture = function createProceduralTexture(preset, repeat = 1, isBump = false) {
    const THREE = App.THREE;
    if (!THREE || !preset || preset === 'none') return null;
    const key = `proc:${preset}:${repeat}:${isBump ? 'bump' : 'map'}`;
    if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);

    const canvas = buildProceduralCanvas(preset, isBump);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    if (!isBump && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    TEXTURE_CACHE.set(key, tex);
    return tex;
  };

  App.loadCustomImageTexture = function loadCustomImageTexture(dataUrl, repeat = 1) {
    const THREE = App.THREE;
    if (!THREE || !dataUrl) return null;
    const key = `img:${dataUrl.slice(0, 64)}:${dataUrl.length}:${repeat}`;
    if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);

    const loader = new THREE.TextureLoader();
    const tex = loader.load(dataUrl, () => {
      tex.needsUpdate = true;
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    TEXTURE_CACHE.set(key, tex);
    return tex;
  };

  App.applyTextureToObject = function applyTextureToObject(obj, preset, repeat = 1, customDataUrl = null) {
    if (!obj) return;
    obj.userData.texturePreset = preset || 'none';
    obj.userData.textureRepeat = Number(repeat) || 1;
    obj.userData.customTextureDataUrl = preset === 'custom' ? (customDataUrl || obj.userData.customTextureDataUrl || null) : null;

    let tex = null;
    let bumpTex = null;
    if (obj.userData.texturePreset === 'custom' && obj.userData.customTextureDataUrl) {
      tex = App.loadCustomImageTexture(obj.userData.customTextureDataUrl, obj.userData.textureRepeat);
    } else if (obj.userData.texturePreset !== 'none' && obj.userData.texturePreset !== 'custom') {
      tex = App.createProceduralTexture(obj.userData.texturePreset, obj.userData.textureRepeat, false);
      if (BUMP_PRESETS.has(obj.userData.texturePreset)) {
        bumpTex = App.createProceduralTexture(obj.userData.texturePreset, obj.userData.textureRepeat, true);
      }
    }

    App.applyToObjectMaterials(obj, (mat, isAccent) => {
      if (!isAccent || obj.userData.type === 'group') {
        mat.map = tex;
        mat.bumpMap = bumpTex;
        mat.bumpScale = bumpTex ? 0.025 : 0;
        mat.needsUpdate = true;
      }
    });
  };
})();

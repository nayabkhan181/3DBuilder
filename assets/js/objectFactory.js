(() => {
  const App = (window.App3D = window.App3D || {});

  App.buildPartGeometry = function buildPartGeometry(part) {
    const THREE = App.THREE;
    const a = part.args || [1, 1, 1];
    switch (part.geo) {
      case 'box': return new THREE.BoxGeometry(...a);
      case 'sphere': return new THREE.SphereGeometry(...a);
      case 'cylinder': return new THREE.CylinderGeometry(...a);
      case 'cone': return new THREE.ConeGeometry(...a);
      case 'torus': return new THREE.TorusGeometry(...a);
      case 'capsule': return new THREE.CapsuleGeometry(...a);
      case 'dodecahedron': return new THREE.DodecahedronGeometry(...a);
      case 'icosahedron': return new THREE.IcosahedronGeometry(...a);
      case 'octahedron': return new THREE.OctahedronGeometry(...a);
      default: return new THREE.BoxGeometry(1, 1, 1);
    }
  };

  function buildCustomGeometryFromData(geoData) {
    const THREE = App.THREE;
    const geo = new THREE.BufferGeometry();
    if (Array.isArray(geoData?.positions)) {
      geo.setAttribute('position', new THREE.Float32BufferAttribute(geoData.positions, 3));
    }
    if (Array.isArray(geoData?.normals) && geoData.normals.length > 0) {
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(geoData.normals, 3));
    } else {
      geo.computeVertexNormals();
    }
    if (Array.isArray(geoData?.uvs) && geoData.uvs.length > 0) {
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(geoData.uvs, 2));
    }
    return geo;
  }

  App.serializeGeometryData = function serializeGeometryData(geometry) {
    const nonIdx = geometry.index ? geometry.toNonIndexed() : geometry;
    const pos = nonIdx.getAttribute('position');
    const norm = nonIdx.getAttribute('normal');
    const uv = nonIdx.getAttribute('uv');
    return {
      positions: pos ? Array.from(pos.array) : [],
      normals: norm ? Array.from(norm.array) : [],
      uvs: uv ? Array.from(uv.array) : []
    };
  };

  App.getPrimaryMaterial = function getPrimaryMaterial(obj) {
    if (!obj) return null;
    if (obj.isMesh) return Array.isArray(obj.material) ? obj.material[0] : obj.material;
    let fallback = null;
    let primary = null;
    obj.traverse(child => {
      if (child.isMesh && child.material) {
        const mat = Array.isArray(child.material) ? child.material[0] : child.material;
        if (!fallback) fallback = mat;
        if (!primary && !child.userData?.isAccent) primary = mat;
      }
    });
    return primary || fallback;
  };

  App.applyToObjectMaterials = function applyToObjectMaterials(obj, fn, { includeAccentColor = false } = {}) {
    if (!obj) return;
    obj.traverse(child => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(m => fn(m, Boolean(child.userData?.isAccent), includeAccentColor));
      }
    });
  };

  App.computeLocalBaseSize = function computeLocalBaseSize(obj) {
    const THREE = App.THREE;
    const prevScale = obj.scale.clone();
    const prevPos = obj.position.clone();
    const prevRot = obj.rotation.clone();
    obj.scale.set(1, 1, 1);
    obj.position.set(0, 0, 0);
    obj.rotation.set(0, 0, 0);
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    obj.scale.copy(prevScale);
    obj.position.copy(prevPos);
    obj.rotation.copy(prevRot);
    obj.updateMatrixWorld(true);
    if (box.isEmpty()) return { w: 1, h: 1, d: 1, minY: 0 };
    return {
      w: Math.max(0.05, box.max.x - box.min.x),
      h: Math.max(0.05, box.max.y - box.min.y),
      d: Math.max(0.05, box.max.z - box.min.z),
      minY: box.min.y
    };
  };

  App.buildObject3D = function buildObject3D(data) {
    const THREE = App.THREE;
    const matData = data.material || {};
    const isHole = Boolean(data.isHole);
    const opacity = isHole ? 0.42 : (typeof matData.opacity === 'number' ? matData.opacity : 1);
    const roughness = typeof matData.roughness === 'number' ? matData.roughness : 0.4;
    const metalness = typeof matData.metalness === 'number' ? matData.metalness : 0.15;
    const wireframe = Boolean(matData.wireframe);
    const emissiveHex = matData.emissive || '#000000';
    const emissiveIntensity = typeof matData.emissiveIntensity === 'number' ? matData.emissiveIntensity : 0;

    let rootObj;

    if (data.type === 'group') {
      rootObj = new THREE.Group();
      rootObj.name = data.name || 'Group';
      const children = Array.isArray(data.children) ? data.children : [];
      for (const childData of children) {
        const childObj = App.buildObject3D(childData);
        rootObj.add(childObj);
      }
    } else if (data.type === 'custom_geo' && data.geometryData) {
      const geo = buildCustomGeometryFromData(data.geometryData);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isHole ? '#ef4444' : (matData.color || '#3b82f6')),
        roughness,
        metalness,
        transparent: opacity < 1,
        opacity,
        wireframe,
        emissive: new THREE.Color(emissiveHex),
        emissiveIntensity
      });
      rootObj = new THREE.Mesh(geo, mat);
      rootObj.castShadow = !isHole;
      rootObj.receiveShadow = true;
      rootObj.name = data.name || 'Custom Shape';
    } else if (data.type === 'imported' && data.objectJson && THREE.ObjectLoader) {
      rootObj = new THREE.ObjectLoader().parse(data.objectJson);
      rootObj.name = data.name || rootObj.name || 'Imported Model';
      rootObj.traverse(c => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
    } else {
      const catalogItem = App.getCatalogItem(data.type);
      const primaryColor = isHole ? '#ef4444' : (matData.color || catalogItem.defaultColor);
      const parts = catalogItem.parts || [{ geo: 'box', args: [1, 1, 1], pos: [0, 0.5, 0] }];

      if (parts.length === 1 && !parts[0].rot && !parts[0].accent) {
        const geometry = App.buildPartGeometry(parts[0]);
        const material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(primaryColor),
          roughness,
          metalness,
          transparent: opacity < 1,
          opacity,
          wireframe,
          emissive: new THREE.Color(emissiveHex),
          emissiveIntensity
        });
        rootObj = new THREE.Mesh(geometry, material);
        rootObj.castShadow = !isHole;
        rootObj.receiveShadow = true;
      } else {
        rootObj = new THREE.Group();
        for (const part of parts) {
          const pGeo = App.buildPartGeometry(part);
          const pColor = part.accent ? (part.color || '#64748b') : primaryColor;
          const pMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(pColor),
            roughness: typeof part.roughness === 'number' ? part.roughness : roughness,
            metalness: typeof part.metalness === 'number' ? part.metalness : metalness,
            transparent: opacity < 1,
            opacity,
            wireframe: Boolean(part.wireframe) || wireframe,
            emissive: new THREE.Color(part.accent ? '#000000' : emissiveHex),
            emissiveIntensity: part.accent ? 0 : emissiveIntensity
          });
          const pMesh = new THREE.Mesh(pGeo, pMat);
          pMesh.castShadow = !isHole;
          pMesh.receiveShadow = true;
          if (part.pos) pMesh.position.set(...part.pos);
          if (part.rot) pMesh.rotation.set(...part.rot);
          pMesh.userData = { isAccent: Boolean(part.accent) };
          rootObj.add(pMesh);
        }

        // Real Three.js lights for Studio Lights catalog items
        if (data.type === 'point_light' && THREE.PointLight) {
          const pl = new THREE.PointLight(primaryColor, 2.5, 16, 1.5);
          pl.position.set(0, 1.2, 0);
          pl.castShadow = true;
          rootObj.add(pl);
        } else if (data.type === 'spot_light' && THREE.SpotLight) {
          const sl = new THREE.SpotLight(primaryColor, 4, 20, Math.PI / 5, 0.35, 1.2);
          sl.position.set(0, 1.32, 0);
          sl.target.position.set(0, 0, 0);
          sl.castShadow = true;
          rootObj.add(sl);
          rootObj.add(sl.target);
        }
      }

      if (!data.name) {
        App.state.objectCounters[data.type] = (App.state.objectCounters[data.type] || 0) + 1;
        rootObj.name = `${catalogItem.name} ${App.state.objectCounters[data.type]}`;
      } else {
        rootObj.name = data.name;
      }
    }

    const baseMetrics = App.computeLocalBaseSize(rootObj);
    const restY = Math.max(0, rootObj.isMesh ? baseMetrics.h / 2 : -baseMetrics.minY);

    if (data.position) {
      const posY = typeof data.position.y === 'number' ? data.position.y : restY;
      rootObj.position.set(data.position.x, posY, data.position.z);
    } else {
      rootObj.position.set(0, restY, 0);
    }

    if (data.rotation) {
      rootObj.rotation.set(data.rotation.x, data.rotation.y, data.rotation.z);
    }

    if (data.scale) {
      const sx = Math.abs(data.scale.x) < 0.05 ? (data.scale.x < 0 ? -0.05 : 0.05) : data.scale.x;
      const sy = Math.abs(data.scale.y) < 0.05 ? (data.scale.y < 0 ? -0.05 : 0.05) : data.scale.y;
      const sz = Math.abs(data.scale.z) < 0.05 ? (data.scale.z < 0 ? -0.05 : 0.05) : data.scale.z;
      rootObj.scale.set(sx, sy, sz);
    }

    rootObj.visible = data.visible !== false;
    rootObj.userData = {
      id: data.id || App.generateId('obj'),
      type: data.type,
      locked: Boolean(data.locked),
      isHole,
      savedColor: matData.savedColor || matData.color || null,
      savedOpacity: typeof matData.savedOpacity === 'number' ? matData.savedOpacity : (typeof matData.opacity === 'number' ? matData.opacity : 1),
      materialPreset: matData.preset || 'standard',
      texturePreset: matData.texturePreset || 'none',
      textureRepeat: matData.textureRepeat || 1,
      customTextureDataUrl: matData.customTextureDataUrl || null,
      baseSize: { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d },
      baseMinY: baseMetrics.minY
    };

    if (App.applyTextureToObject && rootObj.userData.texturePreset !== 'none') {
      App.applyTextureToObject(
        rootObj,
        rootObj.userData.texturePreset,
        rootObj.userData.textureRepeat,
        rootObj.userData.customTextureDataUrl
      );
    }

    return rootObj;
  };

  App.serializeObject = function serializeObject(obj) {
    const mat = App.getPrimaryMaterial(obj);
    const base = {
      id: obj.userData.id,
      type: obj.userData.type,
      name: obj.name,
      visible: obj.visible !== false,
      locked: Boolean(obj.userData.locked),
      isHole: Boolean(obj.userData.isHole),
      position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
      rotation: { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z },
      scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z },
      material: mat ? {
        color: mat.color ? '#' + mat.color.getHexString() : '#3b82f6',
        savedColor: obj.userData.savedColor || (mat.color ? '#' + mat.color.getHexString() : '#3b82f6'),
        savedOpacity: typeof obj.userData.savedOpacity === 'number' ? obj.userData.savedOpacity : (typeof mat.opacity === 'number' ? mat.opacity : 1),
        preset: obj.userData.materialPreset || 'standard',
        roughness: typeof mat.roughness === 'number' ? mat.roughness : 0.4,
        metalness: typeof mat.metalness === 'number' ? mat.metalness : 0.15,
        opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
        wireframe: Boolean(mat.wireframe),
        emissive: mat.emissive ? '#' + mat.emissive.getHexString() : '#000000',
        emissiveIntensity: typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0,
        texturePreset: obj.userData.texturePreset || 'none',
        textureRepeat: obj.userData.textureRepeat || 1,
        customTextureDataUrl: obj.userData.customTextureDataUrl || null
      } : {
        color: '#3b82f6', preset: 'standard', roughness: 0.4, metalness: 0.15,
        opacity: 1, wireframe: false, emissive: '#000000', emissiveIntensity: 0,
        texturePreset: obj.userData.texturePreset || 'none',
        textureRepeat: obj.userData.textureRepeat || 1,
        customTextureDataUrl: obj.userData.customTextureDataUrl || null
      }
    };
    if (obj.userData.type === 'group') {
      base.children = obj.children.map(App.serializeObject);
    } else if (obj.userData.type === 'custom_geo' && obj.geometry) {
      base.geometryData = App.serializeGeometryData(obj.geometry);
    } else if (obj.userData.type === 'imported' && typeof obj.toJSON === 'function') {
      base.objectJson = obj.toJSON();
    }
    return base;
  };

  App.disposeObject3D = function disposeObject3D(obj) {
    obj.traverse(child => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
          else child.material.dispose();
        }
      }
    });
  };
})();

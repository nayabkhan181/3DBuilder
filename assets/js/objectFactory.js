import * as THREE from 'three';
import { getCatalogItem } from './catalog.js';
import { state } from './state.js';
import { generateId } from './utils.js';

export function buildPartGeometry(part) {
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
}

export function getPrimaryMaterial(obj) {
  if (!obj) return null;
  if (obj.isMesh) return obj.material;
  let fallback = null;
  let primary = null;
  obj.traverse(child => {
    if (child.isMesh && child.material) {
      if (!fallback) fallback = child.material;
      if (!primary && !child.userData?.isAccent) primary = child.material;
    }
  });
  return primary || fallback;
}

export function applyToObjectMaterials(obj, fn, { includeAccentColor = false } = {}) {
  if (!obj) return;
  obj.traverse(child => {
    if (child.isMesh && child.material) {
      fn(child.material, Boolean(child.userData?.isAccent), includeAccentColor);
    }
  });
}

export function computeLocalBaseSize(obj) {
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
}

export function buildObject3D(data) {
  const matData = data.material || {};
  const opacity = typeof matData.opacity === 'number' ? matData.opacity : 1;
  const roughness = typeof matData.roughness === 'number' ? matData.roughness : 0.4;
  const metalness = typeof matData.metalness === 'number' ? matData.metalness : 0.15;
  const wireframe = Boolean(matData.wireframe);

  let rootObj;

  if (data.type === 'group') {
    rootObj = new THREE.Group();
    rootObj.name = data.name || 'Group';
    const children = Array.isArray(data.children) ? data.children : [];
    for (const childData of children) {
      const childObj = buildObject3D(childData);
      rootObj.add(childObj);
    }
  } else {
    const catalogItem = getCatalogItem(data.type);
    const primaryColor = matData.color || catalogItem.defaultColor;
    const parts = catalogItem.parts || [{ geo: 'box', args: [1, 1, 1], pos: [0, 0.5, 0] }];

    if (parts.length === 1 && !parts[0].rot && !parts[0].accent) {
      const geometry = buildPartGeometry(parts[0]);
      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(primaryColor),
        roughness,
        metalness,
        transparent: opacity < 1,
        opacity,
        wireframe
      });
      rootObj = new THREE.Mesh(geometry, material);
      rootObj.castShadow = true;
      rootObj.receiveShadow = true;
      if (parts[0].pos) {
        geometry.translate(0, 0, 0);
      }
    } else {
      rootObj = new THREE.Group();
      for (const part of parts) {
        const pGeo = buildPartGeometry(part);
        const pColor = part.accent ? (part.color || '#64748b') : primaryColor;
        const pMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(pColor),
          roughness: typeof part.roughness === 'number' ? part.roughness : roughness,
          metalness: typeof part.metalness === 'number' ? part.metalness : metalness,
          transparent: opacity < 1,
          opacity,
          wireframe: Boolean(part.wireframe) || wireframe
        });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.castShadow = true;
        pMesh.receiveShadow = true;
        if (part.pos) pMesh.position.set(...part.pos);
        if (part.rot) pMesh.rotation.set(...part.rot);
        pMesh.userData = { isAccent: Boolean(part.accent) };
        rootObj.add(pMesh);
      }
    }

    if (!data.name) {
      state.objectCounters[data.type] = (state.objectCounters[data.type] || 0) + 1;
      rootObj.name = `${catalogItem.name} ${state.objectCounters[data.type]}`;
    } else {
      rootObj.name = data.name;
    }
  }

  const baseMetrics = computeLocalBaseSize(rootObj);

  // Position, Rotation, Scale
  if (data.position) {
    rootObj.position.set(data.position.x, data.position.y, data.position.z);
  } else {
    const restY = rootObj.isMesh ? baseMetrics.h / 2 : -baseMetrics.minY;
    rootObj.position.set(0, Math.max(0, restY), 0);
  }

  if (data.rotation) {
    rootObj.rotation.set(data.rotation.x, data.rotation.y, data.rotation.z);
  }

  if (data.scale) {
    rootObj.scale.set(
      Math.max(0.05, data.scale.x),
      Math.max(0.05, data.scale.y),
      Math.max(0.05, data.scale.z)
    );
  }

  rootObj.userData = {
    id: data.id || generateId('obj'),
    type: data.type,
    materialPreset: matData.preset || 'standard',
    baseSize: { w: baseMetrics.w, h: baseMetrics.h, d: baseMetrics.d }
  };

  return rootObj;
}

export function serializeObject(obj) {
  const mat = getPrimaryMaterial(obj);
  const base = {
    id: obj.userData.id,
    type: obj.userData.type,
    name: obj.name,
    position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
    rotation: { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z },
    scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z },
    material: mat ? {
      color: '#' + mat.color.getHexString(),
      preset: obj.userData.materialPreset || 'standard',
      roughness: mat.roughness,
      metalness: mat.metalness,
      opacity: mat.opacity,
      wireframe: mat.wireframe
    } : { color: '#3b82f6', preset: 'standard', roughness: 0.4, metalness: 0.15, opacity: 1, wireframe: false }
  };
  if (obj.userData.type === 'group') {
    base.children = obj.children.map(serializeObject);
  }
  return base;
}

export function disposeObject3D(obj) {
  obj.traverse(child => {
    if (child.isMesh) {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material.dispose();
      }
    }
  });
}

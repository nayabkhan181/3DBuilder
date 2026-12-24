import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

export const canvasContainer = document.getElementById('canvas-container');
export const viewportWrapper = document.getElementById('viewport-wrapper');

export const scene = new THREE.Scene();
scene.background = new THREE.Color('#F1F5F9');
scene.fog = new THREE.Fog('#F1F5F9', 34, 85);

export const camera = new THREE.PerspectiveCamera(
  45,
  canvasContainer.clientWidth / Math.max(canvasContainer.clientHeight, 1),
  0.1,
  200
);
camera.position.set(5.5, 4.5, 6.8);

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
canvasContainer.appendChild(renderer.domElement);

// 3-Point Studio Lighting for Bright Light Design Workspace
const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.75);
hemiLight.position.set(0, 20, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
dirLight.position.set(9, 16, 11);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 50;
const d = 14;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
dirLight.shadow.bias = -0.0004;
dirLight.shadow.normalBias = 0.02;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xf8fafc, 0.45);
fillLight.position.set(-10, 8, -9);
scene.add(fillLight);

// White 3D Working Platform with Depth & Soft Studio Shadows (top surface at y = 0)
const stageGroup = new THREE.Group();

const deckGeo = new THREE.BoxGeometry(24, 0.14, 24);
const deckMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.72,
  metalness: 0.02
});
const deckMesh = new THREE.Mesh(deckGeo, deckMat);
deckMesh.position.y = -0.07;
deckMesh.receiveShadow = true;
deckMesh.castShadow = true;
stageGroup.add(deckMesh);

const plinthGeo = new THREE.BoxGeometry(24.36, 0.14, 24.36);
const plinthMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  roughness: 0.85,
  metalness: 0.02
});
const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
plinthMesh.position.y = -0.21;
plinthMesh.receiveShadow = true;
plinthMesh.castShadow = true;
stageGroup.add(plinthMesh);

// Outer studio floor to catch soft platform shadow against #F1F5F9 background
const shadowFloorGeo = new THREE.PlaneGeometry(120, 120);
const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.08 });
const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
shadowFloor.rotation.x = -Math.PI / 2;
shadowFloor.position.y = -0.282;
shadowFloor.receiveShadow = true;
stageGroup.add(shadowFloor);

scene.add(stageGroup);

// OrbitControls
export const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.target.set(0, 0.35, 0);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.07;
orbitControls.maxPolarAngle = Math.PI * 0.485;
orbitControls.minDistance = 1.8;
orbitControls.maxDistance = 55;

// Compact TransformControls
export const transformControls = new TransformControls(camera, renderer.domElement);
transformControls.setSize(0.65);
scene.add(transformControls);

export const raycaster = new THREE.Raycaster();
export const pointer = new THREE.Vector2();

let gizmoDragging = false;
export function isGizmoDragging() {
  return gizmoDragging;
}

export function resizeThreeViewport() {
  const w = canvasContainer.clientWidth;
  const h = Math.max(canvasContainer.clientHeight, 1);
  if (w <= 0 || h <= 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

export function initWorkspace({ onTransformDragEnd, onTransformChange, onAnimateFrame } = {}) {
  transformControls.addEventListener('dragging-changed', (event) => {
    orbitControls.enabled = !event.value;
    gizmoDragging = event.value;
    if (!event.value && onTransformDragEnd) {
      onTransformDragEnd();
    }
  });

  transformControls.addEventListener('objectChange', () => {
    if (onTransformChange) {
      onTransformChange();
    }
  });

  const resizeObserver = new ResizeObserver(resizeThreeViewport);
  resizeObserver.observe(canvasContainer);

  function animate() {
    requestAnimationFrame(animate);
    orbitControls.update();
    if (onAnimateFrame) {
      onAnimateFrame();
    }
    renderer.render(scene, camera);
  }
  animate();
}

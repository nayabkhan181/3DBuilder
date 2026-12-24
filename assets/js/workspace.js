(() => {
  const App = (window.App3D = window.App3D || {});

  let gizmoDragging = false;
  App.isGizmoDragging = () => gizmoDragging;

  App.resizeThreeViewport = function resizeThreeViewport() {
    if (!App.canvasContainer || !App.camera || !App.renderer) return;
    const w = App.canvasContainer.clientWidth;
    const h = Math.max(App.canvasContainer.clientHeight, 1);
    if (w <= 0 || h <= 0) return;
    App.camera.aspect = w / h;
    App.camera.updateProjectionMatrix();
    App.renderer.setSize(w, h);
  };

  App.applySceneSettings = function applySceneSettings(nextSettings = {}) {
    const THREE = App.THREE;
    const s = Object.assign(App.state.sceneSettings, nextSettings);
    if (App.scene && THREE) {
      App.scene.background = new THREE.Color(s.background);
      App.scene.fog = new THREE.Fog(s.background, 34, 85);
    }
    if (App.stageGroup) App.stageGroup.visible = Boolean(s.showPlatform);
    if (App.ambientLight) App.ambientLight.intensity = Number(s.ambientIntensity);
    if (App.dirLight) {
      App.dirLight.intensity = Number(s.sunIntensity);
      App.dirLight.castShadow = Boolean(s.shadows);
    }
    if (App.renderer) {
      App.renderer.shadowMap.enabled = Boolean(s.shadows);
    }
  };

  App.enableStudioEnvironment = function enableStudioEnvironment() {
    const THREE = App.THREE;
    if (!App.RoomEnvironment || !THREE?.PMREMGenerator || !App.renderer || !App.scene) return;
    if (App.scene.environment) return;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(App.renderer);
      const envRT = pmremGenerator.fromScene(new App.RoomEnvironment(), 0.04);
      App.scene.environment = envRT.texture;
      pmremGenerator.dispose();
    } catch {
      // Optional environment reflections
    }
  };

  App.initWorkspace = function initWorkspace({ onTransformDragEnd, onTransformChange, onAnimateFrame } = {}) {
    const THREE = App.THREE;
    const OrbitControls = App.OrbitControls;
    const TransformControls = App.TransformControls;

    const canvasContainer = document.getElementById('canvas-container');
    const viewportWrapper = document.getElementById('viewport-wrapper');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(App.state.sceneSettings.background);
    scene.fog = new THREE.Fog(App.state.sceneSettings.background, 34, 85);

    const camera = new THREE.PerspectiveCamera(
      45,
      canvasContainer.clientWidth / Math.max(canvasContainer.clientHeight, 1),
      0.1,
      200
    );
    camera.position.set(5.5, 4.5, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    canvasContainer.appendChild(renderer.domElement);

    // Procedural Studio PBR Environment Reflections
    if (App.RoomEnvironment && THREE.PMREMGenerator) {
      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const envRT = pmremGenerator.fromScene(new App.RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;
        pmremGenerator.dispose();
      } catch {
        // Optional environment reflections
      }
    }

    // 3-Point Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, App.state.sceneSettings.ambientIntensity);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.75);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, App.state.sceneSettings.sunIntensity);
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

    // White 3D Working Platform with Depth & Soft Studio Shadows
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

    const shadowFloorGeo = new THREE.PlaneGeometry(120, 120);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.08 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.282;
    shadowFloor.receiveShadow = true;
    stageGroup.add(shadowFloor);

    scene.add(stageGroup);

    // Toggleable Floor Grid Overlay
    let gridHelper = null;
    if (THREE.GridHelper) {
      gridHelper = new THREE.GridHelper(24, 24, 0x94a3b8, 0xe2e8f0);
      gridHelper.position.y = 0.002;
      gridHelper.visible = App.state.gridVisible;
      scene.add(gridHelper);
    }

    // OrbitControls
    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.target.set(0, 0.35, 0);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.07;
    orbitControls.maxPolarAngle = Math.PI * 0.485;
    orbitControls.minDistance = 1.8;
    orbitControls.maxDistance = 55;

    // Compact TransformControls
    const transformControls = new TransformControls(camera, renderer.domElement);
    transformControls.setSize(0.65);
    scene.add(transformControls);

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

    App.canvasContainer = canvasContainer;
    App.viewportWrapper = viewportWrapper;
    App.scene = scene;
    App.camera = camera;
    App.renderer = renderer;
    App.orbitControls = orbitControls;
    App.transformControls = transformControls;
    App.stageGroup = stageGroup;
    App.gridHelper = gridHelper;
    App.ambientLight = ambientLight;
    App.dirLight = dirLight;
    App.raycaster = new THREE.Raycaster();
    App.pointer = new THREE.Vector2();

    const resizeObserver = new ResizeObserver(App.resizeThreeViewport);
    resizeObserver.observe(canvasContainer);

    function animate() {
      requestAnimationFrame(animate);
      orbitControls.autoRotate = Boolean(App.state.turntableActive);
      orbitControls.autoRotateSpeed = 2.4;
      orbitControls.update();
      if (onAnimateFrame) {
        onAnimateFrame();
      }
      renderer.render(scene, camera);
    }
    animate();
  };
})();

(() => {
  const App = (window.App3D = window.App3D || {});

  let pointA = null;
  let measureLine = null;
  let markerA = null;
  let markerB = null;

  function clearMeasureVisuals() {
    if (measureLine) {
      App.scene.remove(measureLine);
      measureLine.geometry?.dispose();
      measureLine.material?.dispose();
      measureLine = null;
    }
    if (markerA) {
      App.scene.remove(markerA);
      markerA.geometry?.dispose();
      markerA.material?.dispose();
      markerA = null;
    }
    if (markerB) {
      App.scene.remove(markerB);
      markerB.geometry?.dispose();
      markerB.material?.dispose();
      markerB = null;
    }
    pointA = null;
    const readout = document.getElementById('measure-readout');
    if (readout) readout.classList.add('hidden');
  }

  function createPointMarker(pos) {
    const THREE = App.THREE;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x2563eb })
    );
    mesh.position.copy(pos);
    App.scene.add(mesh);
    return mesh;
  }

  App.toggleMeasureMode = function toggleMeasureMode(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !App.state.measureMode;
    App.state.measureMode = next;
    const btn = document.getElementById('btn-measure-tool');
    if (btn) {
      btn.classList.toggle('bg-[#DBEAFE]', next);
      btn.classList.toggle('text-[#1D4ED8]', next);
    }
    if (!next) {
      clearMeasureVisuals();
    } else {
      App.showToast('Ruler active: click two points in the 3D view', 'info');
    }
    App.updateStatusBar();
  };

  App.handleMeasureClick = function handleMeasureClick(clientX, clientY) {
    const THREE = App.THREE;
    const rect = App.renderer.domElement.getBoundingClientRect();
    App.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    App.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    App.raycaster.setFromCamera(App.pointer, App.camera);
    const targets = App.state.objects.filter(o => o.visible);
    const hits = App.raycaster.intersectObjects(targets, true);
    let hitPos = null;
    if (hits.length > 0) {
      hitPos = hits[0].point.clone();
    } else {
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const pt = new THREE.Vector3();
      if (App.raycaster.ray.intersectPlane(groundPlane, pt)) hitPos = pt;
    }
    if (!hitPos) return;

    if (!pointA) {
      clearMeasureVisuals();
      pointA = hitPos;
      markerA = createPointMarker(pointA);
    } else {
      const pointB = hitPos;
      markerB = createPointMarker(pointB);
      if (THREE.BufferGeometry && THREE.Line && THREE.LineBasicMaterial) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([pointA, pointB]);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x2563eb });
        measureLine = new THREE.Line(lineGeo, lineMat);
        App.scene.add(measureLine);
      }

      const dist = pointA.distanceTo(pointB);
      const dx = Math.abs(pointB.x - pointA.x);
      const dy = Math.abs(pointB.y - pointA.y);
      const dz = Math.abs(pointB.z - pointA.z);
      const readout = document.getElementById('measure-readout');
      if (readout) {
        readout.textContent = `Dist: ${dist.toFixed(2)}u (ΔX ${dx.toFixed(2)} • ΔY ${dy.toFixed(2)} • ΔZ ${dz.toFixed(2)})`;
        readout.classList.remove('hidden');
      }
      pointA = null;
    }
  };

  App.initMeasureTool = function initMeasureTool() {
    document.getElementById('btn-measure-tool')?.addEventListener('click', () => App.toggleMeasureMode());
  };
})();

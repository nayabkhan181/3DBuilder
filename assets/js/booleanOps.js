(() => {
  const App = (window.App3D = window.App3D || {});

  App.performBoolean = function performBoolean(mode) {
    if (App.state.isolatedGroup) {
      App.showToast('Exit group isolation before boolean operations', 'info');
      return;
    }
    if (App.state.selectedObjects.length < 2) {
      App.showToast('Select 2 or more objects for boolean operations', 'info');
      return;
    }

    const targets = [...App.state.selectedObjects];
    // For subtract, keep solid objects first and subtract holes (or first minus rest)
    let baseObj = targets.find(o => !o.userData?.isHole) || targets[0];
    const others = targets.filter(o => o !== baseObj);

    let resultCsg = App.CSG.fromObject(baseObj);
    if (resultCsg.polygons.length === 0) {
      App.showToast('Selected object has no valid geometry', 'error');
      return;
    }

    try {
      for (const other of others) {
        const otherCsg = App.CSG.fromObject(other);
        if (otherCsg.polygons.length === 0) continue;
        if (mode === 'union') {
          resultCsg = other.userData?.isHole ? resultCsg.subtract(otherCsg) : resultCsg.union(otherCsg);
        } else if (mode === 'subtract') {
          resultCsg = resultCsg.subtract(otherCsg);
        } else if (mode === 'intersect') {
          resultCsg = resultCsg.intersect(otherCsg);
        }
      }
    } catch (err) {
      App.showToast(`Boolean failed: ${err.message}`, 'error');
      return;
    }

    const baked = App.CSG.toCenteredGeometry(resultCsg);
    if (!baked) {
      App.showToast('Boolean operation produced empty geometry (shapes may not overlap)', 'info');
      return;
    }

    const serializedBase = App.serializeObject(baseObj);
    const geoData = App.serializeGeometryData(baked.geometry);
    baked.geometry.dispose();

    App.state.isApplyingHistory = true;
    for (const o of targets) {
      App.removeObjectFromScene(o, { recordHistory: false });
    }
    const labelMap = { union: 'Union', subtract: 'Cut', intersect: 'Intersect' };
    const created = App.createSceneObject({
      type: 'custom_geo',
      name: `${baseObj.name} (${labelMap[mode] || 'CSG'})`,
      position: baked.center,
      material: {
        ...serializedBase.material,
        color: serializedBase.material.savedColor || serializedBase.material.color
      },
      geometryData: geoData
    }, { selectAfter: true, recordHistory: false });
    App.state.isApplyingHistory = false;

    App.pushHistory();
    App.markUnsaved();
    App.showToast(`Created "${created.name}"`, 'success');
  };

  App.initBooleanOps = function initBooleanOps() {
    document.getElementById('btn-bool-union')?.addEventListener('click', () => App.performBoolean('union'));
    document.getElementById('btn-bool-sub')?.addEventListener('click', () => App.performBoolean('subtract'));
    document.getElementById('btn-bool-int')?.addEventListener('click', () => App.performBoolean('intersect'));
  };
})();

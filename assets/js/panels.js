(() => {
  const App = (window.App3D = window.App3D || {});

  App.initPanelToggles = function initPanelToggles() {
    const leftSidebar = document.getElementById('left-sidebar');
    const leftRail = document.getElementById('left-collapsed-rail');
    const leftContent = document.getElementById('left-expanded-content');
    const btnCollapseLeft = document.getElementById('btn-collapse-left-panel');
    const btnExpandLeft = document.getElementById('btn-expand-left-panel');

    const scenePanel = document.getElementById('scene-objects-panel');
    const sceneList = document.getElementById('scene-hierarchy-list');
    const sceneArrow = document.getElementById('scene-objects-arrow');
    const btnToggleScene = document.getElementById('btn-toggle-scene-objects');

    const rightSidebar = document.getElementById('right-sidebar');
    const rightRail = document.getElementById('right-collapsed-rail');
    const rightContent = document.getElementById('right-expanded-content');
    const btnCollapseRight = document.getElementById('btn-collapse-right-panel');
    const btnExpandRight = document.getElementById('btn-expand-right-panel');

    let sceneMinimized = false;

    function syncViewportAfterTransition() {
      App.resizeThreeViewport();
      setTimeout(App.resizeThreeViewport, 220);
    }

    function setLeftCollapsed(collapsed) {
      leftSidebar.classList.toggle('w-64', !collapsed);
      leftSidebar.classList.toggle('lg:w-72', !collapsed);
      leftSidebar.classList.toggle('w-10', collapsed);
      leftRail.classList.toggle('hidden', !collapsed);
      leftContent.classList.toggle('hidden', collapsed);
      syncViewportAfterTransition();
    }

    function setSceneMinimized(minimized) {
      sceneMinimized = minimized;
      scenePanel.classList.toggle('h-48', !minimized);
      scenePanel.classList.toggle('h-9', minimized);
      sceneList.classList.toggle('hidden', minimized);
      sceneArrow.classList.toggle('rotate-180', minimized);
      btnToggleScene.title = minimized ? 'Maximize Panel' : 'Minimize Panel';
    }

    function setRightCollapsed(collapsed) {
      rightSidebar.classList.toggle('w-72', !collapsed);
      rightSidebar.classList.toggle('lg:w-80', !collapsed);
      rightSidebar.classList.toggle('w-10', collapsed);
      rightRail.classList.toggle('hidden', !collapsed);
      rightContent.classList.toggle('hidden', collapsed);
      syncViewportAfterTransition();
    }

    btnCollapseLeft.addEventListener('click', () => setLeftCollapsed(true));
    btnExpandLeft.addEventListener('click', () => setLeftCollapsed(false));
    btnToggleScene.addEventListener('click', () => setSceneMinimized(!sceneMinimized));
    btnCollapseRight.addEventListener('click', () => setRightCollapsed(true));
    btnExpandRight.addEventListener('click', () => setRightCollapsed(false));

    leftSidebar.addEventListener('transitionend', App.resizeThreeViewport);
    rightSidebar.addEventListener('transitionend', App.resizeThreeViewport);
  };
})();

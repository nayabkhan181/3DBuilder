(() => {
  const App = (window.App3D = window.App3D || {});

  const DB_NAME = '3d_builder_studio_db';
  const DB_VERSION = 1;
  const STORE_KV = 'kv_store';

  const memoryCache = {
    projects: null,
    myParts: null
  };

  function openDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
    });
  }

  async function idbGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbSet(key, val) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  App.initStorage = async function initStorage(onHydrated) {
    // Load initial fallback from localStorage synchronously
    try {
      const rawProj = localStorage.getItem(App.STORAGE_KEY);
      memoryCache.projects = rawProj ? JSON.parse(rawProj) : {};
    } catch {
      memoryCache.projects = {};
    }
    try {
      const rawParts = localStorage.getItem(App.MY_PARTS_KEY);
      memoryCache.myParts = rawParts ? JSON.parse(rawParts) : [];
    } catch {
      memoryCache.myParts = [];
    }

    // Hydrate from IndexedDB & migrate existing localStorage data if needed
    try {
      const idbProjects = await idbGet(App.STORAGE_KEY);
      if (idbProjects && typeof idbProjects === 'object') {
        memoryCache.projects = idbProjects;
      } else if (Object.keys(memoryCache.projects).length > 0) {
        await idbSet(App.STORAGE_KEY, memoryCache.projects);
      }

      const idbParts = await idbGet(App.MY_PARTS_KEY);
      if (Array.isArray(idbParts)) {
        memoryCache.myParts = idbParts;
      } else if (memoryCache.myParts.length > 0) {
        await idbSet(App.MY_PARTS_KEY, memoryCache.myParts);
      }
      onHydrated?.();
    } catch {
      // Fallback gracefully to localStorage/in-memory if IndexedDB blocked
    }
  };

  App.getCachedProjects = function getCachedProjects() {
    if (memoryCache.projects) return memoryCache.projects;
    try {
      const raw = localStorage.getItem(App.STORAGE_KEY);
      memoryCache.projects = raw ? JSON.parse(raw) : {};
    } catch {
      memoryCache.projects = {};
    }
    return memoryCache.projects;
  };

  App.saveCachedProjects = function saveCachedProjects(projectsMap) {
    memoryCache.projects = projectsMap;
    idbSet(App.STORAGE_KEY, projectsMap).catch(() => {});
    try {
      localStorage.setItem(App.STORAGE_KEY, JSON.stringify(projectsMap));
    } catch {
      // Large projects exceed 5MB localStorage; IndexedDB still persists them
    }
    return true;
  };

  App.getCachedMyParts = function getCachedMyParts() {
    if (memoryCache.myParts) return memoryCache.myParts;
    try {
      const raw = localStorage.getItem(App.MY_PARTS_KEY);
      memoryCache.myParts = raw ? JSON.parse(raw) : [];
    } catch {
      memoryCache.myParts = [];
    }
    return memoryCache.myParts;
  };

  App.saveCachedMyParts = function saveCachedMyParts(partsList) {
    memoryCache.myParts = partsList;
    idbSet(App.MY_PARTS_KEY, partsList).catch(() => {});
    try {
      localStorage.setItem(App.MY_PARTS_KEY, JSON.stringify(partsList));
    } catch {
      // IndexedDB handles large custom parts
    }
    return true;
  };
})();

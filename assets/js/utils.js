(() => {
  const App = (window.App3D = window.App3D || {});

  /**
   * Generate a unique identifier with an optional prefix.
   */
  App.generateId = function generateId(prefix = 'obj') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  };

  /**
   * Load a JSON-serialized array from localStorage safely.
   */
  App.loadStoredList = function loadStoredList(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  /**
   * Safely write JSON data to localStorage, returning false on quota errors.
   */
  App.safeSetStorage = function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      return true;
    } catch (err) {
      App.showToast?.(`Storage full or unavailable: ${err.message}`, 'error');
      return false;
    }
  };

  /**
   * Escape HTML special characters for safe template insertion.
   */
  App.escapeHtml = function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  /**
   * Display a temporary toast notification in the bottom-right corner.
   */
  App.showToast = function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colors = {
      success: 'border-[#22C55E]/40 bg-[#FFFFFF] text-[#334155]',
      error: 'border-[#EF4444]/40 bg-[#FFFFFF] text-[#EF4444]',
      info: 'border-[#E2E8F0] bg-[#FFFFFF] text-[#334155]'
    };
    const dotColors = {
      success: 'bg-[#22C55E]',
      error: 'bg-[#EF4444]',
      info: 'bg-[#3B82F6]'
    };

    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-lg text-xs font-medium ${colors[type] || colors.info}`;
    toast.innerHTML = `
      <span class="w-2 h-2 rounded-full shrink-0 ${dotColors[type] || dotColors.info}"></span>
      <span>${App.escapeHtml(message)}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  };
})();

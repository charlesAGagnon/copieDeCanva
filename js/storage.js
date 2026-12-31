(function (global) {
  'use strict';

  const STORAGE_KEY_PROJECTS = 'atelier_projects_v1';
  const STORAGE_KEY_CURRENT = 'atelier_current_id_v1';
  const STORAGE_KEY_BRAND = 'atelier_brand_v1';
  const STORAGE_KEY_THEME = 'atelier_theme_v1';
  const STORAGE_KEY_UPLOADS_FALLBACK = 'atelier_uploads_fb_v1';
  const DB_NAME = 'atelier_media_db';
  const STORE_NAME = 'uploads';

  let _db = null;

  function openDb() {
    if (_db) return Promise.resolve(_db);
    return new Promise((resolve) => {
      if (!global.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = (e) => {
          _db = e.target.result;
          resolve(_db);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  const Storage = {
    loadProjects() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },

    saveProjects(list) {
      try {
        localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(list));
        return true;
      } catch {
        return false;
      }
    },

    saveProject(project) {
      const list = this.loadProjects();
      const idx = list.findIndex((p) => p.id === project.id);
      const copy = Utils.clone(project);
      copy.updatedAt = Date.now();
      if (idx >= 0) list[idx] = copy;
      else list.unshift(copy);
      // Limiter à 25 projets récents pour ménager localStorage
      if (list.length > 25) list.length = 25;
      const ok = this.saveProjects(list);
      if (ok) {
        try { localStorage.setItem(STORAGE_KEY_CURRENT, project.id); } catch {}
      }
      return ok;
    },

    deleteProject(id) {
      const list = this.loadProjects().filter((p) => p.id !== id);
      this.saveProjects(list);
    },

    getCurrentProjectId() {
      try { return localStorage.getItem(STORAGE_KEY_CURRENT); } catch { return null; }
    },

    loadBrand() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_BRAND);
        if (raw) return JSON.parse(raw);
      } catch {}
      return {
        name: 'Ma Marque',
        colors: ['#7c3aed', '#06b6d4', '#0f172a', '#f59e0b', '#f8fafc'],
        fonts: { heading: 'Syne', subheading: 'Montserrat', body: 'Inter' },
        logos: []
      };
    },

    saveBrand(brand) {
      try { localStorage.setItem(STORAGE_KEY_BRAND, JSON.stringify(brand)); } catch {}
    },

    loadTheme() {
      try { return localStorage.getItem(STORAGE_KEY_THEME) || 'light'; } catch { return 'light'; }
    },

    saveTheme(theme) {
      try { localStorage.setItem(STORAGE_KEY_THEME, theme); } catch {}
    },

    async getUploads() {
      const db = await openDb();
      if (!db) {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY_UPLOADS_FALLBACK) || '[]'); } catch { return []; }
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
    },

    async addUpload(item) {
      const db = await openDb();
      if (!db) {
        try {
          const arr = JSON.parse(localStorage.getItem(STORAGE_KEY_UPLOADS_FALLBACK) || '[]');
          arr.unshift(item);
          localStorage.setItem(STORAGE_KEY_UPLOADS_FALLBACK, JSON.stringify(arr.slice(0, 12)));
        } catch {}
        return;
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(item);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    },

    async removeUpload(id) {
      const db = await openDb();
      if (!db) {
        try {
          const arr = JSON.parse(localStorage.getItem(STORAGE_KEY_UPLOADS_FALLBACK) || '[]').filter((x) => x.id !== id);
          localStorage.setItem(STORAGE_KEY_UPLOADS_FALLBACK, JSON.stringify(arr));
        } catch {}
        return;
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
  };

  global.Storage = Storage;
})(window);

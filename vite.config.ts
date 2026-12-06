import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const LEGACY_JS_PATHS = new Set([
  '/app.js',
  '/audio.js',
  '/bot-ai.js',
  '/firebase-pvp.js',
  '/firebase-config.js',
]);

const LEGACY_CLEANUP_SCRIPT = `
(function() {
  if (window.__neogridLegacyCleanupRan) return;
  window.__neogridLegacyCleanupRan = true;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs) {
      return Promise.all(regs.map(function(r) { return r.unregister(); }));
    }).then(function() {
      if ('caches' in window) {
        return caches.keys().then(function(keys) {
          return Promise.all(keys.map(function(k) { return caches.delete(k); }));
        });
      }
    }).finally(function() {
      window.location.reload();
    });
  } else {
    window.location.reload();
  }
})();
`;

function legacySwCleanupPlugin(): Plugin {
  return {
    name: 'legacy-sw-cleanup',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (LEGACY_JS_PATHS.has(pathname)) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(LEGACY_CLEANUP_SCRIPT);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [legacySwCleanupPlugin(), react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend URL — apna IP/port yahan change karo agar alag ho
const BACKEND = 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],

  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        }
      }
    },
    chunkSizeWarningLimit: 1000,
  },

  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    cors: true,

    proxy: {
      '/auth':       { target: BACKEND, changeOrigin: true },

      // ✅ FIXED: /pg proxy — sirf API calls proxy karo, frontend routes NAHI
      // Problem: /pg/1 refresh pe Vite /pg/1 ko backend pe proxy karta tha
      // jahan Spring REST GET /pg/{id} JSON return karta tha
      // Fix: Regex use karo — sirf /pg/admin/*, /pg (exact), /pg?* API calls proxy karo
      // /pg/1, /pg/2 (numeric id wale) frontend routes hain — unhe proxy mat karo
      '/pg/admin':   { target: BACKEND, changeOrigin: true },
      '/pg/city':    { target: BACKEND, changeOrigin: true },

      // Exact /pg endpoint (GET all PGs)
      '^/pg$':       { target: BACKEND, changeOrigin: true, rewrite: (path) => path },

      // /pg/N/images, /pg/N/rooms etc. — API calls with sub-paths after numeric id
      '^/pg/(\\d+)/(images|rooms|reviews)':  { target: BACKEND, changeOrigin: true },

      // /pg/N exact — only if followed by nothing (this is the tricky one)
      // We handle this via rewrite: treat /pg/N as API only when Accept header is JSON
      // Simplest fix: use regex to proxy /pg/ only for known API sub-paths
      '^/pg/(\\d+)$': {
        target: BACKEND,
        changeOrigin: true,
        bypass(req) {
          // Agar browser page request hai (HTML accept karta hai) toh proxy mat karo
          // Sirf JSON/API calls ko proxy karo
          const accept = req.headers['accept'] || ''
          if (accept.includes('text/html')) {
            return req.url // index.html serve hoga
          }
          return null // proxy karo
        }
      },

      '/room':       { target: BACKEND, changeOrigin: true },
      '/bed':        { target: BACKEND, changeOrigin: true },
      '/booking':    { target: BACKEND, changeOrigin: true },
      '/review':     { target: BACKEND, changeOrigin: true },
      '/category':   { target: BACKEND, changeOrigin: true },
      '/search':     { target: BACKEND, changeOrigin: true },

      // ✅ FIX: /admin frontend route hai — browser refresh pe HTML chahiye, JSON nahi
      // bypass use karo: agar browser HTML maang raha hai toh proxy mat karo
      // Sirf API calls (jo JSON accept karte hain) backend pe jaayenge
      '/admin': {
        target: BACKEND,
        changeOrigin: true,
        bypass(req) {
          const accept = req.headers['accept'] || ''
          if (accept.includes('text/html')) {
            return req.url // Vite khud index.html serve karega
          }
          return null // API call hai — backend pe proxy karo
        }
      },

      '/api':        { target: BACKEND, changeOrigin: true },
      '/superadmin': { target: BACKEND, changeOrigin: true },
      '/payment':    { target: BACKEND, changeOrigin: true },
      '/user':       { target: BACKEND, changeOrigin: true },
      '/complaint':  { target: BACKEND, changeOrigin: true },
      '/test':       { target: BACKEND, changeOrigin: true },
    }
  },

  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom']
  }
})
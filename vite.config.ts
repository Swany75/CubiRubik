import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Large dependencies get their own chunks: the app code changes on every
// release, while three.js and React rarely do, so browsers keep them cached.
function vendorChunk(id: string) {
  if (!id.includes('node_modules')) return
  if (/node_modules\/(three|three-stdlib|@react-three|camera-controls|maath)\//.test(id)) return 'three'
  if (/node_modules\/(react|react-dom|scheduler|zustand)\//.test(id)) return 'react'
}

// Relative base so the build works both at the domain root and under
// a GitHub Pages project path (/CubiRubik/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // three.js alone is ~880 kB minified; it is cached separately (see above).
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: vendorChunk } },
  },
})

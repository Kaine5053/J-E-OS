import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local-only: Vite serves the UI, server.js serves the vault at :5179.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5179',
    },
  },
})

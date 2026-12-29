import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { devApi } from './server/devApi.js'
import { sitePages } from './server/sitePages.js'
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devApi(),
    sitePages(),
  ],
  base: '/',
  // These names end up in the public code of the site. The Web3Forms key is public by design.
  envPrefix: ['VITE_', 'WEB3_FORMS_API_KEY'],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

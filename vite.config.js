import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// /seawrapped/ is the public name for the static page in public/wrapped/.
// vercel.json does this rewrite in production; this does the same for dev and preview.
const rewriteSeaWrapped = (server) => {
  server.middlewares.use((req, _res, next) => {
    req.url = req.url
      .replace(/^\/seawrapped\/?(?=$|[?#])/, '/wrapped/index.html')
      .replace(/^\/seawrapped\//, '/wrapped/')
    next()
  })
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    { name: 'sea-wrapped-url', configureServer: rewriteSeaWrapped, configurePreviewServer: rewriteSeaWrapped },
  ],
})

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const port = Number(process.env.PORT ?? "5000");
const basePath = process.env.BASE_PATH ?? "/";

export default defineConfig({
  base: basePath,
  plugins: [
    vue(),
    tailwindcss(),
    runtimeErrorOverlay(),
    // Dev-only: proxy /api/stream to Google Drive so Plyr works locally
    {
      name: 'gdrive-stream-proxy',
      configureServer(server) {
        server.middlewares.use(async (req: any, res: any, next: any) => {
          if (!req.url?.startsWith('/api/stream')) return next()

          if (req.method === 'OPTIONS') {
            res.statusCode = 200
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD')
            res.setHeader('Access-Control-Allow-Headers', 'Range')
            res.end()
            return
          }

          const url = new URL(req.url, 'http://localhost')
          const id = url.searchParams.get('id')
          if (!id) { res.statusCode = 400; res.end('Missing id'); return }

          const driveUrl = `https://drive.usercontent.google.com/download?id=${id}&export=view&authuser=0`
          const fetchHeaders: Record<string, string> = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          }
          if (req.headers.range) fetchHeaders['Range'] = req.headers.range

          try {
            const driveRes = await fetch(driveUrl, { headers: fetchHeaders, redirect: 'follow' })

            res.statusCode = driveRes.status
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges')
            res.setHeader('Accept-Ranges', 'bytes')
            res.setHeader('Cache-Control', 'public, max-age=3600')
            res.setHeader('Content-Type', driveRes.headers.get('Content-Type') || 'video/mp4')

            const contentLength = driveRes.headers.get('Content-Length')
            if (contentLength) res.setHeader('Content-Length', contentLength)
            const contentRange = driveRes.headers.get('Content-Range')
            if (contentRange) res.setHeader('Content-Range', contentRange)

            if (driveRes.body) {
              const { Readable } = await import('stream')
              // @ts-ignore — ReadableStream → Node Readable
              const readable = Readable.fromWeb(driveRes.body)
              readable.pipe(res)
              readable.on('error', () => { if (!res.headersSent) res.end() })
              res.on('close', () => readable.destroy())
            } else {
              res.end()
            }
          } catch (err) {
            console.error('[gdrive-stream-proxy]', err)
            if (!res.headersSent) { res.statusCode = 502; res.end('Proxy error') }
          }
        })
      },
    },
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
    proxy: {
      "/api/pesapal": {
        target: "https://pay.pesapal.com/v3",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/pesapal/, ""),
        secure: true,
      },
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});

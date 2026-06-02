---
name: GDrive video proxy
description: How Google Drive video streaming is implemented for the custom Plyr player
---

## Rule
Never use Google Drive share/embed URLs directly in a `<video>` tag — they fail with CORS errors. All video playback must go through the `/api/stream?id={driveId}` proxy.

**Why:** Google Drive's `drive.usercontent.google.com` domain blocks cross-origin requests from browsers (CORS). A server-side proxy has no CORS restrictions and can forward the stream with `Access-Control-Allow-Origin: *`, enabling any HTML5 player (Plyr, Video.js, native `<video>`) to work.

**How to apply:**
- Production (Vercel): `api/stream.ts` — Vercel Edge Function (`runtime: 'edge'`) that fetches from `drive.usercontent.google.com/download?id={id}&export=view&authuser=0`, forwards Range headers for seeking, returns streaming response with CORS headers.
- Development (Replit/Vite): `configureServer` plugin in `vite.config.ts` that handles `/api/stream` via Node.js `fetch` + `Readable.fromWeb().pipe(res)`.
- `toStreamUrl()` in `utils.ts` converts any GDrive share/embed URL to `/api/stream?id={driveId}`.
- `VideoPlayer.vue` uses Plyr.js (`plyr` npm package) with VJ Piles brand colour `#00ff9d`. Import Plyr CSS in the component's non-scoped `<style>` block.
- Vercel API functions take priority over `vercel.json` rewrites, so the catch-all `/(.*) → /index.html` does NOT need modification.

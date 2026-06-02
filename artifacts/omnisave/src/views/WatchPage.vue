<template>
  <main class="watch-main" @contextmenu.prevent>
    <!-- Back nav -->
    <div class="watch-topbar">
      <button class="back-btn" @click="router.back()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        Back
      </button>
    </div>

    <!-- Not found -->
    <div v-if="!dbLoading && !movie" class="not-found">
      <p class="text-white/40 text-sm">Content not found.</p>
      <button class="back-btn mt-4" @click="router.push('/')">Go Home</button>
    </div>

    <template v-else-if="movie">
      <!-- PLAYER SECTION -->
      <div class="player-section">
        <!-- Gate: not logged in -->
        <div v-if="!isLoggedIn" class="player-gate">
          <div class="gate-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          </div>
          <p class="gate-title">Login Required</p>
          <p class="gate-desc">Sign in to watch this content</p>
          <button class="gate-btn gate-btn--primary" @click="loginOpen = true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            LOGIN TO WATCH
          </button>
        </div>

        <!-- Gate: subscribed required -->
        <div v-else-if="!isSubscribedUser" class="player-gate">
          <div class="gate-icon gate-icon--sub">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffa600" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <p class="gate-title">Subscription Required</p>
          <p class="gate-desc">Subscribe to watch HD content. Plans from 1,000 UGX/day.</p>
          <button class="gate-btn gate-btn--sub" @click="subscribeOpen = true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            Subscribe Now
          </button>
        </div>

        <!-- Player: TV Series — player first, episodes below -->
        <template v-else-if="movie.type === 'TV SERIES'">
          <div class="custom-player-shell">
            <div class="custom-player-bar">
              <div class="cpb-brand">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#00ff9d"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span class="cpb-name">VJ PILES UG</span>
              </div>
              <div class="cpb-title">{{ selectedEpisode ? `EP ${selectedEpisode.episodeNumber} · ${movie.title}` : movie.title }}</div>
              <div class="cpb-hd"><span>HD</span></div>
            </div>
            <div class="player-wrap">
              <div v-if="!selectedEpisode" class="player-placeholder">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>Select an episode below to watch</span>
              </div>
              <div v-else-if="!selectedEpisode.streamlink" class="player-placeholder">
                <span>No stream link for this episode</span>
              </div>
              <template v-else>
                <div v-if="iframeLoading" class="player-loading">
                  <div class="player-spinner"></div>
                  <span>Loading stream…</span>
                </div>
                <div class="iframe-clip">
                  <iframe
                    :key="embedUrl"
                    :src="embedUrl"
                    class="player-iframe"
                    frameborder="0"
                    allowfullscreen
                    allow="autoplay; fullscreen; encrypted-media"
                    @load="iframeLoading = false"
                  ></iframe>
                </div>
              </template>
            </div>
          </div>
        </template>

        <!-- Player: Movie / Animation -->
        <template v-else>
          <div class="custom-player-shell">
            <div class="custom-player-bar">
              <div class="cpb-brand">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#00ff9d"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span class="cpb-name">VJ PILES UG</span>
              </div>
              <div class="cpb-title">{{ movie.title }}</div>
              <div class="cpb-hd"><span>HD</span></div>
            </div>
            <div class="player-wrap">
              <div v-if="!movie.streamlink" class="player-placeholder">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>No stream link available</span>
              </div>
              <template v-else>
                <div v-if="iframeLoading" class="player-loading">
                  <div class="player-spinner"></div>
                  <span>Loading stream…</span>
                </div>
                <div class="iframe-clip">
                  <iframe
                    :key="embedUrl"
                    :src="embedUrl"
                    class="player-iframe"
                    frameborder="0"
                    allowfullscreen
                    allow="autoplay; fullscreen; encrypted-media"
                    @load="iframeLoading = false"
                  ></iframe>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>

      <!-- EPISODE SELECTOR (TV Series only, below the player) -->
      <div v-if="movie.type === 'TV SERIES' && isLoggedIn && isSubscribedUser" class="episode-selector">
        <p class="ep-label">SELECT EPISODE</p>
        <div v-if="movie.episodes && movie.episodes.length > 0" class="ep-grid">
          <button
            v-for="ep in movie.episodes"
            :key="ep.episodeNumber"
            class="ep-chip"
            :class="{ active: selectedEpNum === ep.episodeNumber, 'ep-chip--no-link': !ep.streamlink }"
            @click="selectedEpNum = ep.episodeNumber"
          >{{ ep.episodeNumber }}</button>
        </div>
        <p v-else class="ep-empty">No episodes available yet.</p>
        <div v-if="selectedEpisode" class="ep-selected-info">
          <span class="ep-tag">EP {{ selectedEpisode.episodeNumber }}</span>
          <span class="ep-eptitle">{{ selectedEpisode.title }}</span>
        </div>
      </div>

      <!-- MOVIE INFO -->
      <div class="info-section">
        <div class="info-inner">
          <div class="info-top">
            <div class="info-left">
              <div class="info-badges">
                <span class="info-badge" :class="typeBadgeClass">{{ shortType }}</span>
                <span v-if="movie.rating >= 8.5" class="info-badge badge-hot">HOT</span>
              </div>
              <h1 class="info-title">{{ movie.title }}</h1>
              <div class="info-meta">
                <span class="meta-rating">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#ffc107"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  {{ movie.rating }}
                </span>
                <span class="meta-sep">·</span>
                <span class="meta-year">{{ movie.date }}</span>
                <template v-if="movie.genres && movie.genres.length">
                  <span class="meta-sep">·</span>
                  <span class="meta-genres">{{ movie.genres.join(', ') }}</span>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RELATED MOVIES -->
      <div class="related-section">
        <div class="related-inner">
          <div class="related-header">
            <p class="related-kicker">MORE LIKE THIS</p>
            <h2 class="related-title">Related {{ shortType === 'Series' ? 'Series' : shortType + 's' }}</h2>
          </div>
          <div v-if="relatedMovies.length > 0" class="poster-grid">
            <MovieCard
              v-for="rel in relatedMovies"
              :key="rel.id"
              :movie="rel"
              @click="goToWatch(rel)"
            />
          </div>
          <p v-else class="related-empty">No related content found.</p>
        </div>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MovieCard from '../components/MovieCard.vue'
import type { Movie } from '../data/movies'
import { publicAll, dbLoading } from '../store/db'
import { useAuth } from '../store/auth'
import { isSubscribed } from '../store/subscription'
import { loginOpen, subscribeOpen } from '../store/ui'
import { toEmbedUrl } from '../lib/utils'

const route = useRoute()
const router = useRouter()
const { isLoggedIn } = useAuth()
const isSubscribedUser = isSubscribed

const movie = computed<Movie | null>(() => {
  const id = Number(route.params.id)
  return publicAll.value.find(m => m.id === id) ?? null
})

// Episode selection
const selectedEpNum = ref<number | null>(null)
watch(movie, () => { selectedEpNum.value = null })

const selectedEpisode = computed(() => {
  if (!movie.value?.episodes || selectedEpNum.value === null) return null
  return movie.value.episodes.find(ep => ep.episodeNumber === selectedEpNum.value) ?? null
})

// Embed URL — Google Drive /preview iframe is the only reliable way to stream GDrive files
const iframeLoading = ref(false)
const embedUrl = computed(() => {
  if (movie.value?.type === 'TV SERIES') {
    if (!selectedEpisode.value?.streamlink) return ''
    return toEmbedUrl(selectedEpisode.value.streamlink)
  }
  if (!movie.value?.streamlink) return ''
  return toEmbedUrl(movie.value.streamlink)
})

watch(embedUrl, (v) => { if (v) iframeLoading.value = true })

// Badge helpers
const typeBadgeClass = computed(() => {
  if (!movie.value) return ''
  if (movie.value.type === 'MOVIES') return 'badge-movie'
  if (movie.value.type === 'TV SERIES') return 'badge-series'
  return 'badge-anim'
})
const shortType = computed(() => {
  if (!movie.value) return ''
  if (movie.value.type === 'MOVIES') return 'Movie'
  if (movie.value.type === 'TV SERIES') return 'Series'
  return 'Anime'
})

// Related movies: same type, exclude current, max 12
const relatedMovies = computed<Movie[]>(() => {
  if (!movie.value) return []
  return publicAll.value
    .filter(m => m.type === movie.value!.type && m.id !== movie.value!.id)
    .slice(0, 12)
})

function goToWatch(m: Movie) {
  router.push(`/watch/${m.id}`)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Block devtools/right-click while on watch page
function blockMenu(e: MouseEvent) { e.preventDefault() }
function blockDevTools(e: KeyboardEvent) {
  const ctrl = e.ctrlKey || e.metaKey
  if (
    e.key === 'F12' ||
    (ctrl && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
    (ctrl && e.key.toUpperCase() === 'U')
  ) { e.preventDefault(); e.stopPropagation() }
}
document.addEventListener('contextmenu', blockMenu)
document.addEventListener('keydown', blockDevTools, true)
import { onUnmounted } from 'vue'
onUnmounted(() => {
  document.removeEventListener('contextmenu', blockMenu)
  document.removeEventListener('keydown', blockDevTools, true)
})
</script>

<style scoped>
.watch-main {
  min-height: 100vh;
  background: #050c08;
  padding-bottom: 60px;
}

/* ── Top bar ── */
.watch-topbar {
  display: flex;
  align-items: center;
  padding: 10px 12px;
}
@media (min-width: 768px) { .watch-topbar { padding: 14px 24px; } }

.back-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: 8px;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.7); font-size: 0.78rem; font-weight: 600;
  cursor: pointer; transition: background 0.15s, color 0.15s;
}
.back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

/* ── Player section ── */
.player-section {
  width: 100%;
  background: #000;
}

/* Custom branded player shell */
.custom-player-shell {
  width: 100%;
  background: #000;
}
.custom-player-bar {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 14px;
  background: #090909;
  border-bottom: 1px solid rgba(0,255,157,0.12);
}
.cpb-brand {
  display: flex; align-items: center; gap: 5px;
  flex-shrink: 0;
}
.cpb-name {
  font-size: 0.62rem; font-weight: 900; letter-spacing: 0.12em;
  color: #00ff9d; text-transform: uppercase;
}
.cpb-title {
  flex: 1; font-size: 0.7rem; font-weight: 600;
  color: rgba(255,255,255,0.65);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  text-align: center;
}
.cpb-hd span {
  font-size: 0.5rem; font-weight: 800; letter-spacing: 0.1em;
  color: #00ff9d; border: 1px solid rgba(0,255,157,0.4);
  padding: 1px 5px; border-radius: 3px;
  background: rgba(0,255,157,0.07);
}

.player-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  overflow: hidden;
}
/* iframe-clip: overflow:hidden on player-wrap already clips; iframe is oversized to push
   GDrive's top toolbar out of view. The toolbar is ~56px; we push the iframe up by that amount
   and make it taller so the video content fills the full 16:9 area. */
.iframe-clip {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.player-iframe {
  position: absolute;
  top: -56px; left: 0;
  width: 100%;
  height: calc(100% + 56px);
  border: none; display: block;
  background: #000;
  pointer-events: auto;
}
.player-loading {
  position: absolute; inset: 0; z-index: 2;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  background: #000; color: rgba(255,255,255,0.4); font-size: 0.82rem;
}
.player-spinner {
  width: 36px; height: 36px; border-radius: 50%;
  border: 3px solid rgba(0,255,157,0.15);
  border-top-color: #00ff9d;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.player-placeholder {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  color: rgba(255,255,255,0.25); font-size: 0.82rem;
  background: #050c08;
}

/* ── Auth gates ── */
.player-gate {
  display: flex; flex-direction: column; align-items: center;
  text-align: center; padding: 48px 20px;
  background: #050c08;
  gap: 0;
}
.gate-icon {
  width: 72px; height: 72px; border-radius: 50%;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
  display: flex; align-items: center; justify-content: center; margin-bottom: 14px;
}
.gate-icon--sub { background: rgba(255,166,0,0.08); border-color: rgba(255,166,0,0.2); }
.gate-title { font-size: 1.15rem; font-weight: 800; color: #fff; margin-bottom: 6px; }
.gate-desc { font-size: 0.8rem; color: rgba(255,255,255,0.42); margin-bottom: 20px; line-height: 1.6; }
.gate-btn {
  padding: 13px 32px; border: none; border-radius: 12px;
  font-size: 0.78rem; font-weight: 800; letter-spacing: 0.08em;
  cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
  transition: filter 0.2s;
}
.gate-btn--primary {
  background: linear-gradient(135deg, #00ff9d, #00c8b8, #00d4ff);
  color: #021a10; box-shadow: 0 8px 24px rgba(0,255,157,0.25);
}
.gate-btn--sub {
  background: linear-gradient(135deg, #ffa600, #ff7c00);
  color: #1a0a00; box-shadow: 0 8px 24px rgba(255,166,0,0.25);
}
.gate-btn:hover { filter: brightness(1.07); }

/* ── Episode selector ── */
.episode-selector {
  padding: 14px 12px 10px;
  background: rgba(0,0,0,0.5);
  border-bottom: 1px solid rgba(255,255,255,0.05);
}
@media (min-width: 768px) { .episode-selector { padding: 16px 24px 12px; } }

.ep-label {
  font-size: 0.6rem; font-weight: 800; letter-spacing: 0.14em;
  color: rgba(0,255,157,0.7); margin-bottom: 8px; text-transform: uppercase;
}
.ep-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 5px; max-height: 130px; overflow-y: auto; padding-right: 2px;
}
@media (min-width: 768px) { .ep-grid { grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); } }

.ep-chip {
  aspect-ratio: 1; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.55);
  font-size: 0.7rem; font-weight: 700; cursor: pointer; transition: all 0.15s;
  display: flex; align-items: center; justify-content: center;
}
.ep-chip:hover { border-color: rgba(0,255,157,0.3); color: #fff; background: rgba(0,255,157,0.06); }
.ep-chip.active { border-color: rgba(0,255,157,0.6); background: rgba(0,255,157,0.15); color: #00ff9d; }
.ep-chip--no-link { opacity: 0.35; pointer-events: none; }
.ep-empty { font-size: 0.75rem; color: rgba(255,255,255,0.25); padding: 10px 0; }
.ep-selected-info {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 12px; margin-top: 8px;
  background: rgba(0,255,157,0.07); border: 1px solid rgba(0,255,157,0.18); border-radius: 8px;
}
.ep-tag { font-size: 0.65rem; font-weight: 800; color: #00ff9d; white-space: nowrap; }
.ep-eptitle { font-size: 0.78rem; color: rgba(255,255,255,0.75); font-weight: 500; }

/* ── Info section ── */
.info-section {
  padding: 16px 12px 10px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
@media (min-width: 768px) { .info-section { padding: 20px 24px 14px; } }

.info-inner { max-width: 1200px; margin: 0 auto; }
.info-top { display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
.info-left { flex: 1; min-width: 0; }
.info-badges { display: flex; align-items: center; gap: 5px; margin-bottom: 6px; flex-wrap: wrap; }
.info-badge {
  font-size: 0.6rem; font-weight: 800; letter-spacing: 0.07em;
  padding: 3px 8px; border-radius: 4px; text-transform: uppercase;
}
.badge-movie  { background: rgba(0,255,157,0.12); color: #00ff9d; border: 1px solid rgba(0,255,157,0.3); }
.badge-series { background: rgba(255,166,0,0.12); color: #ffa600; border: 1px solid rgba(255,166,0,0.3); }
.badge-anim   { background: rgba(208,138,255,0.12); color: #d08aff; border: 1px solid rgba(208,138,255,0.3); }
.badge-hot    { background: rgba(220,38,38,0.85); color: #fff; border: 1px solid rgba(255,80,80,0.3); }

.info-title {
  font-size: clamp(1.1rem, 3.5vw, 1.8rem);
  font-weight: 800; color: #fff; line-height: 1.15;
  margin-bottom: 8px; letter-spacing: -0.01em;
}
.info-meta {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  font-size: 0.8rem; color: rgba(255,255,255,0.45);
}
.meta-rating {
  display: inline-flex; align-items: center; gap: 4px;
  color: rgba(255,255,255,0.75); font-weight: 700;
}
.meta-sep { color: rgba(255,255,255,0.2); }
.meta-genres { color: rgba(255,255,255,0.4); }

/* ── Related section ── */
.related-section {
  padding: 20px 12px 0;
}
@media (min-width: 768px) { .related-section { padding: 28px 24px 0; } }

.related-inner { max-width: 1200px; margin: 0 auto; }
.related-header { margin-bottom: 12px; }
.related-kicker {
  font-size: 0.6rem; font-weight: 800; letter-spacing: 0.14em;
  color: rgba(0,255,157,0.7); text-transform: uppercase; margin-bottom: 3px;
}
.related-title {
  font-size: clamp(0.95rem, 2.5vw, 1.3rem);
  font-weight: 800; color: #fff;
}
.related-empty { font-size: 0.8rem; color: rgba(255,255,255,0.25); padding: 20px 0; }

.poster-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr); gap: 5px;
  width: 100%; box-sizing: border-box;
}
@media (min-width: 480px) { .poster-grid { gap: 7px; } }
@media (min-width: 540px) { .poster-grid { grid-template-columns: repeat(4, 1fr); gap: 9px; } }
@media (min-width: 768px) { .poster-grid { grid-template-columns: repeat(5, 1fr); gap: 11px; } }
@media (min-width: 1024px) { .poster-grid { grid-template-columns: repeat(6, 1fr); gap: 13px; } }
.poster-grid > * { min-width: 0; width: 100%; box-sizing: border-box; }

.not-found { display: flex; flex-direction: column; align-items: center; padding: 80px 20px; }
</style>

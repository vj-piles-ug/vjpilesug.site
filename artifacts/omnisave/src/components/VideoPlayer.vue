<template>
  <div class="vp-root" @contextmenu.prevent.stop>

    <!-- Google Drive: iframe embed with full sandbox protection -->
    <div v-if="gdriveId" class="vp-iframe-wrap" @contextmenu.prevent.stop>
      <!-- Transparent overlay: blocks right-click on iframe border areas,
           pointer-events:none so video controls still work inside -->
      <div class="vp-shield" @contextmenu.prevent.stop></div>

      <iframe
        :key="gdriveId"
        :src="`https://drive.google.com/file/d/${gdriveId}/preview?rm=minimal`"
        class="vp-iframe"
        allowfullscreen
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        frameborder="0"
        referrerpolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
      ></iframe>
    </div>

    <!-- Direct video URL: Plyr custom player -->
    <video v-else ref="videoEl" class="vp-video" playsinline controls
      @contextmenu.prevent.stop></video>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import Plyr from 'plyr'

const props = defineProps<{ src: string; title?: string }>()

const videoEl = ref<HTMLVideoElement | null>(null)
let player: Plyr | null = null

const gdriveId = computed<string | null>(() => {
  if (!props.src) return null
  const m = props.src.match(/\/api\/stream\?id=([^&]+)/)
  if (m) return m[1]
  const m2 = props.src.match(/\/file\/d\/([^/?#]+)/)
  if (m2) return m2[1]
  const m3 = props.src.match(/[?&]id=([^&]+)/)
  if (m3 && props.src.includes('drive.google')) return m3[1]
  return null
})

onMounted(() => {
  if (gdriveId.value || !videoEl.value) return
  initPlyr()
  if (props.src) loadSrc(props.src)
})

watch(
  () => props.src,
  (newSrc) => {
    if (gdriveId.value) return
    if (!player && videoEl.value) initPlyr()
    if (newSrc && player) loadSrc(newSrc)
  },
)

function initPlyr() {
  if (!videoEl.value) return
  player = new Plyr(videoEl.value, {
    controls: [
      'play-large', 'play', 'rewind', 'fast-forward',
      'progress', 'current-time', 'duration',
      'mute', 'volume', 'settings', 'pip', 'fullscreen',
    ],
    settings: ['speed'],
    speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
    keyboard: { focused: true, global: false },
    tooltips: { controls: true, seek: true },
    displayDuration: true,
    resetOnEnd: false,
    ratio: '16:9',
  })
}

function loadSrc(src: string) {
  if (!player) return
  player.source = {
    type: 'video',
    title: props.title || '',
    sources: [{ src, type: 'video/mp4' }],
  }
}

onUnmounted(() => {
  player?.destroy()
  player = null
})
</script>

<style>
@import 'plyr/dist/plyr.css';

:root {
  --plyr-color-main: #00ff9d;
  --plyr-video-background: #000;
  --plyr-control-icon-size: 16px;
  --plyr-font-size-base: 13px;
  --plyr-tooltip-background: rgba(0, 0, 0, 0.85);
  --plyr-tooltip-color: #fff;
}
.plyr--video { border-radius: 0; background: #000; }
.plyr--video .plyr__control.plyr__tab-focus,
.plyr--video .plyr__control:hover,
.plyr--video .plyr__control[aria-expanded='true'] { background: #00ff9d; color: #021a10; }
.plyr--full-ui input[type='range'] { color: #00ff9d; }
.plyr__play-large {
  border-color: rgba(0, 255, 157, 0.6) !important;
  background: rgba(0, 255, 157, 0.15) !important;
}
.plyr__play-large svg { fill: #00ff9d !important; }
</style>

<style scoped>
.vp-root {
  width: 100%;
  background: #000;
  -webkit-user-select: none;
  user-select: none;
}

/* Google Drive iframe wrapper */
.vp-iframe-wrap {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  position: relative;
  overflow: hidden;
}

/* Transparent shield sits above iframe, pointer-events:none
   so video clicks still reach iframe, but right-click on the
   border/edge of the wrapper is blocked by @contextmenu.prevent */
.vp-shield {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: transparent;
}

.vp-iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: none;
  display: block;
  z-index: 1;
}

.vp-video {
  width: 100%;
  display: block;
}
</style>

<template>
  <div class="vp-root">
    <video ref="videoEl" class="vp-video" playsinline controls></video>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import Plyr from 'plyr'

const props = defineProps<{ src: string; title?: string }>()

const videoEl = ref<HTMLVideoElement | null>(null)
let player: Plyr | null = null

onMounted(() => {
  if (!videoEl.value) return

  player = new Plyr(videoEl.value, {
    controls: [
      'play-large',
      'play',
      'rewind',
      'fast-forward',
      'progress',
      'current-time',
      'duration',
      'mute',
      'volume',
      'settings',
      'pip',
      'fullscreen',
    ],
    settings: ['speed'],
    speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
    keyboard: { focused: true, global: false },
    tooltips: { controls: true, seek: true },
    displayDuration: true,
    resetOnEnd: false,
    ratio: '16:9',
  })

  if (props.src) loadSrc(props.src)
})

watch(
  () => props.src,
  (newSrc) => {
    if (newSrc) loadSrc(newSrc)
  },
)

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

/* VJ Piles brand colours in Plyr */
:root {
  --plyr-color-main: #00ff9d;
  --plyr-video-background: #000;
  --plyr-control-icon-size: 16px;
  --plyr-font-size-base: 13px;
  --plyr-tooltip-background: rgba(0, 0, 0, 0.85);
  --plyr-tooltip-color: #fff;
}

.plyr--video {
  border-radius: 0;
  background: #000;
}
.plyr--video .plyr__control.plyr__tab-focus,
.plyr--video .plyr__control:hover,
.plyr--video .plyr__control[aria-expanded='true'] {
  background: #00ff9d;
  color: #021a10;
}
.plyr--full-ui input[type='range'] {
  color: #00ff9d;
}
.plyr__play-large {
  border-color: rgba(0, 255, 157, 0.6) !important;
  background: rgba(0, 255, 157, 0.15) !important;
}
.plyr__play-large svg {
  fill: #00ff9d !important;
}
</style>

<style scoped>
.vp-root {
  width: 100%;
  background: #000;
}
.vp-video {
  width: 100%;
  display: block;
}
</style>

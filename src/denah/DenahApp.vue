<!-- Padanan web untuk views/SiteplanPage.vue di aplikasi: layar muat, peta, panel detail. -->
<template>
  <div class="siteplan-page" :class="{ 'is-ready': !showLoading }">
    <div class="siteplan-container">
      <SiteplanMap
        :lots="lots"
        :selected-lot="selectedLot ?? undefined"
        :blocks="blocks"
        :active-block="activeBlock"
        :hovered-lot="hoveredLot ?? undefined"
        :background="backgroundImage"
        :svg-raw="svgRaw"
        :rotation="currentRotation"
        :scale="1.25"
        @select="handleLotSelection"
        @search-select="openLot"
        @hover="hoveredLot = $event"
        @leave="hoveredLot = null"
        @rotate="currentRotation = $event"
        @map-click="handleMapClick"
        @select-block="openBlock"
        @view-block="openBlock"
        @overview="showOverview"
        @zoomed-out="showOverview"
      />
    </div>

    <!-- Panel dan pesan dipindah ke <body> agar menutupi header dan menu bawah situs. -->
    <Teleport to="body">
      <div class="denah-root">
        <Transition name="sheet">
          <DetailPanel
            v-if="selectedLot"
            :lot="selectedLot"
            :block-name="activeBlock?.name"
            :whatsapp="whatsapp"
            @close="back"
            @home="showOverview"
            @panorama="onPanorama"
          />
        </Transition>
        <Transition name="denah-toast">
          <p v-if="toastMessage" class="denah-toast" role="status">{{ toastMessage }}</p>
        </Transition>
      </div>
    </Teleport>

    <!-- Layar muat bergaya Welcome: matahari, bukit, judul naik per kata, progres emas -->
    <Transition name="skeleton-fade">
      <div v-if="showLoading" class="siteplan-loading" role="status" aria-live="polite">
        <SceneBackdrop height="44%" />
        <div class="loading-copy">
          <p class="loading-title" aria-label="Denah Kavling">
            <span v-for="(word, i) in ['Denah', 'Kavling']" :key="word" class="loading-word" aria-hidden="true">
              <motion.span
                class="loading-word-inner"
                :initial="reduced ? false : { y: '110%' }"
                :animate="{ y: '0%' }"
                :transition="{ duration: 0.7, delay: 0.2 + i * 0.1, ease: MOTION_EASE_OUT }"
              >{{ word }}</motion.span>
            </span>
          </p>
          <motion.p
            class="loading-hint"
            :initial="reduced ? false : { opacity: 0, y: 8 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.5, ease: MOTION_EASE_OUT }"
          >Menyiapkan denah dan status kavling…</motion.p>
          <div class="loading-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="progress">
            <span class="loading-bar__fill" :style="{ transform: `scaleX(${progress / 100})` }"></span>
          </div>
          <span class="loading-pct">{{ progress }}%</span>
        </div>
      </div>
    </Transition>

    <div v-if="failed && !showLoading" class="siteplan-error">
      <SceneBackdrop height="40%" :lines="false" />
      <div class="siteplan-error__body">
        <h2>Denah belum bisa dimuat</h2>
        <p>Periksa koneksi Anda, lalu coba lagi.</p>
        <button class="retry-button" type="button" @click="start">Coba Lagi</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { motion } from 'motion-v'
import SiteplanMap from './components/siteplan/SiteplanMap.vue'
import DetailPanel from './components/siteplan/DetailPanel.vue'
import SceneBackdrop from './components/ui/SceneBackdrop.vue'
import { useSiteplanNavigation } from './composables/useSiteplanNavigation'
import { useReducedMotion } from './composables/useReducedMotion'
import { toastMessage } from './composables/useToast'
import { MOTION_EASE_OUT } from './utils/motionTokens'
import type { SiteplanLot } from './services/siteplanService'
import { getLots } from '../services/siteplanService'
import backgroundImage from './assets/siteplan/Siteplan.webp'
import svgRaw from './assets/siteplan/LOTS_WITH_ID.svg?raw'

const props = defineProps<{
  /** Isi ?kavling=<id> dari tautan yang dibagikan. */
  sharedLotId?: string
  whatsapp?: string
  onPanorama: (lot: SiteplanLot) => void
  /** Layar penuh milik elemen pembungkus, bukan seluruh halaman. */
  onFullscreen: () => void
}>()

const reduced = useReducedMotion()
const lots = ref<SiteplanLot[]>([])
const selectedLot = ref<SiteplanLot | null>(null)
const hoveredLot = ref<SiteplanLot | null>(null)
const currentRotation = ref(0)
const showLoading = ref(true)
const failed = ref(false)
const progress = ref(0)

const { blocks, activeBlock, openBlock, openLot, tapLot, showOverview, back } =
  useSiteplanNavigation(lots, selectedLot)

function handleLotSelection(lot: SiteplanLot | null, zoomedIntoBlock?: boolean) {
  if (lot && !showLoading.value) tapLot(lot, zoomedIntoBlock)
}

function handleMapClick(payload: any) {
  if (payload?.action === 'fullscreen') props.onFullscreen()
}

/* Muat data. Layar muat tampil minimal 1,8 detik, sama dengan aplikasi. */
const MIN_LOADING_TIME = 1800
let progressTimer = 0
let alive = true

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function load() {
  const result = await getLots()
  lots.value = result
  /* Panel detail memakai objek terpilih, jadi arahkan ke data terbaru. */
  const current = selectedLot.value
  if (current) selectedLot.value = result.find((lot) => lot.id === current.id) ?? current
}

async function start() {
  showLoading.value = true
  failed.value = false
  progress.value = 0
  let target = 85
  window.clearInterval(progressTimer)
  progressTimer = window.setInterval(() => {
    if (progress.value < target) progress.value += 1
  }, 18)

  try {
    await Promise.all([load(), wait(MIN_LOADING_TIME)])
  } catch (error) {
    console.error('[denah] Loading gagal:', error)
    failed.value = true
  }

  target = 100
  while (alive && progress.value < 100) await wait(25)
  await wait(200)
  window.clearInterval(progressTimer)
  showLoading.value = false
}

/* Tautan yang dibagikan (?kavling=<id>) langsung membuka kavlingnya, sekali per tautan. */
let openedSharedLot = ''
watch([showLoading, lots, () => props.sharedLotId], () => {
  const id = String(props.sharedLotId ?? '')
  if (!id || id === openedSharedLot || showLoading.value || !lots.value.length) return
  openedSharedLot = id
  const lot = lots.value.find((item) => String(item.id) === id)
  if (lot) openLot(lot)
})

/* Status kavling diperbarui saat pengunjung kembali ke tab ini. */
function refreshWhenVisible() {
  if (document.visibilityState === 'visible' && !showLoading.value) {
    load().catch((error) => console.warn('[denah] Gagal memperbarui:', error))
  }
}

onMounted(() => {
  void start()
  document.addEventListener('visibilitychange', refreshWhenVisible)
})

onBeforeUnmount(() => {
  alive = false
  window.clearInterval(progressTimer)
  document.removeEventListener('visibilitychange', refreshWhenVisible)
})
</script>

<style scoped>
.siteplan-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
  background: #c5d2a5;
}

.siteplan-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
  overscroll-behavior: none;
  background: #c5d2a5;
}

/* ---------- Layar muat (rasa Welcome) ---------- */
.siteplan-loading {
  position: absolute;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24px 28px;
  overflow: hidden;
  background: linear-gradient(180deg, #fbf5e6 0%, var(--pl-paper, #f9f5ec) 55%, var(--pl-paper-deep, #f1e8d4) 100%);
}

.loading-copy {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  padding-bottom: 12%;
}

.loading-title {
  margin: 0;
  color: var(--text-primary, #252525);
  font-family: var(--font-display, 'Fraunces Variable', Georgia, serif);
  font-size: clamp(38px, 11vw, 50px);
  line-height: 1.06;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.loading-word {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
}

.loading-word-inner {
  display: block;
  will-change: transform;
}

.loading-hint {
  margin: 14px 0 22px;
  color: var(--text-secondary, #5f5f66);
  font-size: 15px;
  line-height: 1.5;
}

.loading-bar {
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(53, 90, 44, 0.14);
}

.loading-bar__fill {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: var(--poliland-gold, #cba044);
  transform-origin: left;
  transform: scaleX(0);
}

.loading-pct {
  display: block;
  margin-top: 10px;
  color: var(--green-800, #2b4824);
  font: 700 12px/1 var(--font-ui, 'Plus Jakarta Sans', sans-serif);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.skeleton-fade-enter-active { transition: opacity var(--dur-base) var(--ease-out); }
.skeleton-fade-leave-active { transition: opacity var(--dur-slow) var(--ease-out); }
.skeleton-fade-enter-from,
.skeleton-fade-leave-to { opacity: 0; }

/* ---------- Masuk setelah muat: peta turun halus, kontrol menyusul ---------- */
.siteplan-page.is-ready .siteplan-container {
  animation: map-in 800ms var(--ease-out) backwards;
}

.siteplan-page.is-ready .siteplan-container :deep(.control-search) {
  animation: ctrl-in-top 560ms var(--ease-out) 300ms backwards;
}

.siteplan-page.is-ready .siteplan-container :deep(.right-controls-stack) {
  animation: ctrl-in-right 560ms var(--ease-out) 400ms backwards;
}

.siteplan-page.is-ready .siteplan-container :deep(.control-minimap) {
  animation: ctrl-in-bottom 560ms var(--ease-out) 500ms backwards;
}

@keyframes map-in { from { opacity: 0; transform: scale(1.05); } }

/* Properti `translate` terpisah dari `transform` agar tidak menimpa posisi bawaan kontrol. */
@keyframes ctrl-in-top { from { opacity: 0; translate: 0 -14px; } }
@keyframes ctrl-in-right { from { opacity: 0; translate: 16px 0; } }
@keyframes ctrl-in-bottom { from { opacity: 0; translate: 0 14px; } }

@media (prefers-reduced-motion: reduce) {
  .siteplan-page.is-ready .siteplan-container,
  .siteplan-page.is-ready .siteplan-container :deep(.control-search),
  .siteplan-page.is-ready .siteplan-container :deep(.right-controls-stack),
  .siteplan-page.is-ready .siteplan-container :deep(.control-minimap) {
    animation: none;
  }
}

/* ---------- Gagal muat ---------- */
.siteplan-error {
  position: absolute;
  inset: 0;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow: hidden;
  background: linear-gradient(180deg, #fbf5e6 0%, var(--pl-paper, #f9f5ec) 100%);
}

.siteplan-error__body {
  position: relative;
  z-index: 2;
  max-width: 320px;
  text-align: center;
}

.siteplan-error h2 {
  margin: 0;
  color: var(--text-primary, #252525);
  font-family: var(--font-display, 'Fraunces Variable', Georgia, serif);
  font-size: 28px;
  line-height: 1.12;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.siteplan-error p {
  margin: 10px 0 22px;
  color: var(--text-secondary, #5f5f66);
  font-size: 15px;
  line-height: 1.5;
}

.retry-button {
  min-width: 160px;
  min-height: 48px;
  padding: 0 24px;
  border: none;
  border-radius: 14px;
  background: var(--poliland-green, #355a2c);
  color: #fff;
  font: 700 15px/1 var(--font-ui, 'Plus Jakarta Sans', sans-serif);
  box-shadow: 0 10px 24px -10px rgba(53, 90, 44, 0.7);
  cursor: pointer;
  touch-action: manipulation;
  transition: transform var(--dur-base) var(--ease-spring);
}

.retry-button:active { transform: scale(0.97); }
.retry-button:focus-visible { outline: 3px solid var(--poliland-gold, #cba044); outline-offset: 3px; }
</style>

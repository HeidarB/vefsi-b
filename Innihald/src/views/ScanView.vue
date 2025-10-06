<template>
  <section class="myndavel">
    <header class="haus">
      <h2>Myndavél</h2>
      <p class="sub">Smelltu á „Taka mynd“. Textinn í myndinni verður lesinn.</p>
    </header>

    <!-- Lifandi myndavél -->
    <div v-if="!hefurMynd" class="rammi">
      <video ref="videoEl" autoplay playsinline class="video"></video>

      <div class="hnappar">
        <button class="takki" @click="takaMynd" :disabled="!straumurVirkur || ocrLoading">
          {{ ocrLoading ? 'Vinn...' : 'Taka mynd' }}
        </button>

        <button class="takki takki--auka" @click="skiptaUmLinsu" :disabled="!geturSkipt || ocrLoading">
          Skipta um linsu
        </button>

        <!-- Tungumálaval -->
        <select v-model="lang" class="takki" :disabled="ocrLoading" title="OCR tungumál">
          <option value="eng">English (eng)</option>
          <option value="isl">Íslenska (isl)</option>
        </select>

       
      </div>

      <p class="villa" v-if="villa">{{ villa }}</p>
    </div>

    <!-- Tekin mynd + OCR niðurstaða -->
    <div v-else class="rammi">
      <img :src="myndDataUrl" alt="Tekin mynd" class="mynd" />

      <div v-if="ocrStatus" class="framvinda">
        <strong>{{ ocrStatus.status }}</strong>
        <span v-if="ocrStatus.progress != null">
          — {{ Math.round(ocrStatus.progress * 100) }}%
        </span>
      </div>

      <textarea
        v-model="ocrText"
        class="output"
        placeholder="OCR niðurstaða birtist hér…"
        rows="10"
        readonly
      ></textarea>

      <div class="hnappar">
        <button class="takki" @click="takaAftur" :disabled="ocrLoading">Taka aftur</button>
      </div>
    </div>

    <!-- Falið canvas til að grípa ramma -->
    <canvas ref="canvasEl" class="falinn"></canvas>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createWorker, PSM, OEM } from 'tesseract.js'

const videoEl = ref(null)
const canvasEl = ref(null)

const villa = ref('')
const straumur = ref(null)
const straumurVirkur = ref(false)

const erAftari = ref(true)
const geturSkipt = ref(false)

const hefurMynd = ref(false)
const myndDataUrl = ref('')

const lang = ref('eng')
const ocrText = ref('')
const ocrLoading = ref(false)
const ocrStatus = ref(null)

/* Ef þú vilt keyra OFFLINE:
   1) settu isl.traineddata (og eng.traineddata ef þarf) í /public/tessdata
   2) afkommentaðu langPath hér að neðan og stilltu á '/tessdata' */
// const worker = createWorker({ logger: m => (ocrStatus.value = m), langPath: '/tessdata' })
const worker = createWorker({
  logger: m => (ocrStatus.value = m)
})

let currentLang = ''

async function ensureWorker(langCode) {
  if (!worker._loaded) {
    await worker.load()
    worker._loaded = true
  }
  if (currentLang !== langCode) {
    await worker.loadLanguage(langCode)
    await worker.initialize(langCode, OEM.LSTM_ONLY)
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    currentLang = langCode
  }
}

async function startaMyndavel() {
  villa.value = ''
  try {
      const constraints = {
  audio: false,
  video: {
    facingMode: erAftari.value ? { ideal: 'environment' } : { ideal: 'user' },
    width:  { ideal: 1920 },    
    height: { ideal: 1080 }
  }
}
    stoppaMyndavel()
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    straumur.value = stream
    videoEl.value.srcObject = stream
    straumurVirkur.value = true

    const devices = await navigator.mediaDevices.enumerateDevices()
    const videoInputs = devices.filter(d => d.kind === 'videoinput')
    geturSkipt.value = videoInputs.length > 1
  } catch (e) {
    straumurVirkur.value = false
    villa.value = 'Tókst ekki að ræsa myndavél. Athugaðu heimildir (HTTPS/localhost) og að myndavél sé tiltæk.'
    console.error(e)
  }
}

function stoppaMyndavel() {
  if (straumur.value) {
    for (const track of straumur.value.getTracks()) track.stop()
    straumur.value = null
  }
  straumurVirkur.value = false
}

function takaMynd() {
  if (!videoEl.value) return
  const video = videoEl.value
  const canvas = canvasEl.value
  const w = video.videoWidth || 1280
  const h = video.videoHeight || 720
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, w, h)
  myndDataUrl.value = canvas.toDataURL('image/jpeg', 0.92)
  hefurMynd.value = true
  lesaMyndMedOCR()
}

async function lesaMyndMedOCR() {
  if (!myndDataUrl.value) return
  ocrLoading.value = true
  ocrText.value = ''
  ocrStatus.value = { status: 'Hleð vinnslu...', progress: 0 }

  try {
    await ensureWorker(lang.value)
    const { data: { text } } = await worker.recognize(myndDataUrl.value)
    ocrText.value = text
  } catch (err) {
    console.error(err)
    ocrText.value = 'Villa í OCR vinnslu: ' + (err?.message || String(err))
  } finally {
    ocrLoading.value = false
  }
}

function takaAftur() {
  hefurMynd.value = false
  myndDataUrl.value = ''
  ocrText.value = ''
  ocrStatus.value = null
  if (!straumurVirkur.value) startaMyndavel()
}

async function skiptaUmLinsu() {
  erAftari.value = !erAftari.value
  await startaMyndavel()
}

onMounted(() => {
  if (!('mediaDevices' in navigator) || !('getUserMedia' in navigator.mediaDevices)) {
    villa.value = 'Vafrinn styður ekki myndavélaraðgang (getUserMedia).'
    return
  }
  startaMyndavel()
})

onBeforeUnmount(async () => {
  stoppaMyndavel()
  try { await worker.terminate?.() } catch {}
})
</script>

<style scoped>
.myndavel { display: grid; gap: 1rem; }
.haus .sub { opacity: .8; }
.rammi { display: grid; gap: .75rem; }

.video, .mynd {
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
  background: #282828;
  border-radius: 1rem;
}

.hnappar { display: flex; gap: .5rem; flex-wrap: wrap; }
.takki {
  padding: .6rem 1rem;
  border-radius: .75rem;
  border: 1px solid #888;
  background: #fff;
  cursor: pointer;
}
.takki--prim { background: #181818; color: #fff; text-decoration: none; }
.takki--auka { background: #f2f2f2; }

.falinn { display: none; }
.villa { color: #c0392b; }
.framvinda {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
}
.output {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
}
</style>
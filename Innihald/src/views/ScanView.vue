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

          <!-- Villa ef myndavél tekst ekki -->
    <div v-if="villa" class="villa">
      <p>{{ villa }}</p>
      <div v-if="villa.includes('hafnað')" class="permission-help">
        <h4>Hvernig á að veita myndavél heimild:</h4>
        <ul>
          <li><strong>Chrome/Edge:</strong> Smelltu á lás táknið (🔒) vinstra megin við URL → Camera → Allow</li>
          <li><strong>Safari:</strong> Safari → Settings → Websites → Camera → Allow</li>
          <li><strong>Firefox:</strong> Shield táknið → Camera permissions → Allow</li>
        </ul>
        <button @click="requestPermissionAgain" class="takki takki--prim">
          Reyna aftur
        </button>
      </div>
    </div>
    </div>

   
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
// const worker = await createWorker({ logger: m => (ocrStatus.value = m), langPath: '/tessdata' })
let worker = null
let currentLang = ''

async function ensureWorker(langCode) {
  if (!worker) {
    worker = await createWorker({
      logger: m => (ocrStatus.value = m)
    })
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
    // Check if getUserMedia is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      villa.value = 'Þessi vafri styður ekki myndavél aðgang.'
      return
    }

    // Check if we're on HTTPS or localhost
    const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    if (!isSecure) {
      villa.value = 'Myndavél krefst HTTPS eða localhost. Núverandi URL: ' + location.origin
      return
    }

    // Try to enumerate devices first to check permissions
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoInputs = devices.filter(d => d.kind === 'videoinput')
      console.log('Fundnar myndavélar:', videoInputs.length)
      
      if (videoInputs.length === 0) {
        villa.value = 'Engin myndavél fannst á tækinu.'
        return
      }
    } catch (enumError) {
      console.warn('Gat ekki talið tæki:', enumError)
    }

    const constraints = {
      audio: false,
      video: {
        facingMode: erAftari.value ? { ideal: 'environment' } : { ideal: 'user' },
        width: { ideal: 1920 },    
        height: { ideal: 1080 }
      }
    }
    
    console.log('Reyni að ræsa myndavél með constraints:', constraints)
    
    stoppaMyndavel()
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    straumur.value = stream
    videoEl.value.srcObject = stream
    straumurVirkur.value = true

    const devices = await navigator.mediaDevices.enumerateDevices()
    const videoInputs = devices.filter(d => d.kind === 'videoinput')
    geturSkipt.value = videoInputs.length > 1
    
    console.log('Myndavél ræst með góðu móti!')
  } catch (e) {
    straumurVirkur.value = false
    console.error('Villa við að ræsa myndavél:', e)
    
    // Better error messages based on error type
    if (e.name === 'NotAllowedError') {
      villa.value = 'Heimildir fyrir myndavél hafnað. Vinsamlegast veittu aðgang í vafra stillingum.'
    } else if (e.name === 'NotFoundError') {
      villa.value = 'Engin myndavél fannst á þessu tæki.'
    } else if (e.name === 'NotSupportedError') {
      villa.value = 'Myndavél er ekki studd í þessum vafra.'
    } else if (e.name === 'NotReadableError') {
      villa.value = 'Myndavél er í notkun hjá öðru forriti eða óaðgengileg.'
    } else if (e.name === 'OverconstrainedError') {
      villa.value = 'Myndavélstillingar eru of strangar. Reynir einfaldar stillingar...'
      // Try with simpler constraints
      trySimpleConstraints()
    } else {
      villa.value = 'Tókst ekki að ræsa myndavél: ' + (e.message || e.name || 'Óþekkt villa')
    }
  }
}

async function trySimpleConstraints() {
  try {
    console.log('Reyni einfaldar myndavélstillingar...')
    const simpleConstraints = {
      audio: false,
      video: true
    }
    
    const stream = await navigator.mediaDevices.getUserMedia(simpleConstraints)
    straumur.value = stream
    videoEl.value.srcObject = stream
    straumurVirkur.value = true
    villa.value = ''
    
    console.log('Einfaldar stillingar virka!')
  } catch (e) {
    console.error('Jafnvel einfaldar stillingar virka ekki:', e)
    villa.value = 'Gat ekki ræst myndavél með neinum stillingum.'
  }
}

function requestPermissionAgain() {
  villa.value = ''
  console.log('Notandi reynir að veita heimildir aftur...')
  startaMyndavel()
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
.villa { 
  color: #c0392b; 
  padding: 1rem;
  background: #ffeaea;
  border-radius: 8px;
  margin: 1rem 0;
}

.permission-help {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 6px;
  color: #333;
}

.permission-help h4 {
  margin-bottom: 0.5rem;
  color: #333;
}

.permission-help ul {
  margin: 0.5rem 0;
  padding-left: 1.5rem;
}

.permission-help li {
  margin: 0.25rem 0;
  font-size: 0.9rem;
}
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

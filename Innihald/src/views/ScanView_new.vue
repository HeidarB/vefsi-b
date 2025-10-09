<template>
  <div class="page-container">
    <header class="scan-header">
      <h1 class="scan-title">📸 Scan Nutrition Label</h1>
      <p class="scan-subtitle">Take a photo to extract nutrition information automatically</p>
    </header>

    <!-- Camera View -->
    <div v-if="!hefurMynd" class="camera-container">
      <div class="camera-frame">
        <video ref="videoEl" autoplay playsinline class="camera-video"></video>
        
        <!-- Scanning overlay -->
        <div class="scan-overlay">
          <div class="scan-frame">
            <div class="scan-corner top-left"></div>
            <div class="scan-corner top-right"></div>
            <div class="scan-corner bottom-left"></div>
            <div class="scan-corner bottom-right"></div>
            <p class="scan-instruction">Align nutrition label within frame</p>
          </div>
        </div>
      </div>

      <div class="camera-controls">
        <button class="btn-primary" @click="takaMynd" :disabled="!straumurVirkur || ocrLoading">
          <span v-if="ocrLoading">⏳ Processing...</span>
          <span v-else>📸 Capture</span>
        </button>

        <button class="btn-secondary" @click="skiptaUmLinsu" :disabled="!geturSkipt || ocrLoading">
          🔄 Switch Camera
        </button>
      </div>

      <!-- Error Display -->
      <div v-if="villa" class="error-container">
        <div class="error-card">
          <h3>⚠️ Camera Error</h3>
          <p>{{ villa }}</p>
          <div v-if="villa.includes('hafnað')" class="permission-help">
            <h4>How to enable camera access:</h4>
            <ul>
              <li><strong>Chrome/Edge:</strong> Click lock icon (🔒) → Camera → Allow</li>
              <li><strong>Safari:</strong> Safari → Settings → Websites → Camera → Allow</li>
              <li><strong>Firefox:</strong> Click shield icon → Camera permissions → Allow</li>
            </ul>
            <button @click="requestPermissionAgain" class="btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Results View -->
    <div v-else class="results-container">
      <div class="captured-image">
        <img :src="myndDataUrl" alt="Captured nutrition label" class="result-image" />
      </div>

      <!-- Processing Status -->
      <div v-if="ocrStatus" class="processing-status">
        <div class="status-content">
          <div class="status-spinner"></div>
          <div class="status-text">
            <strong>{{ ocrStatus.status }}</strong>
            <span v-if="ocrStatus.progress != null" class="progress">
              {{ Math.round(ocrStatus.progress * 100) }}%
            </span>
          </div>
          
          <button v-if="ocrLoading" @click="cancelOCR" class="btn-cancel">
            Cancel
          </button>
        </div>
      </div>

      <!-- OCR Results -->
      <div class="ocr-results">
        <label for="ocrText" class="results-label">Extracted Text (editable):</label>
        <textarea
          id="ocrText"
          v-model="ocrText"
          class="results-textarea"
          placeholder="OCR results will appear here... (you can edit the text)"
          rows="12"
        ></textarea>
      </div>

      <div class="results-actions">
        <button class="btn-secondary" @click="takaAftur" :disabled="ocrLoading">
          📸 Take Another
        </button>
        
        <button class="btn-primary" @click="processNutritionData" :disabled="!ocrText.trim()">
          ✨ Process Data
        </button>
      </div>
    </div>

    <!-- Hidden canvas for image capture -->
    <canvas ref="canvasEl" style="display: none;"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createWorker } from 'tesseract.js'

const videoEl = ref(null)
const canvasEl = ref(null)

const villa = ref('')
const straumur = ref(null)
const straumurVirkur = ref(false)

const erAftari = ref(true)
const geturSkipt = ref(false)

const hefurMynd = ref(false)
const myndDataUrl = ref('')

const ocrText = ref('')
const ocrLoading = ref(false)
const ocrStatus = ref(null)

let worker = null
let currentLang = 'eng' // Always use English

async function ensureWorker() {
  try {
    console.log('Creating OCR worker...')
    
    if (!worker) {
      worker = await createWorker('eng') // Always English
      console.log('OCR worker ready')
    }
  } catch (error) {
    console.error('Error setting up OCR worker:', error)
    worker = null
    throw error
  }
}

async function startaMyndavel() {
  villa.value = ''
  
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      villa.value = 'This browser does not support camera access.'
      return
    }

    const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    if (!isSecure) {
      villa.value = 'Camera requires HTTPS or localhost. Current URL: ' + location.origin
      return
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoInputs = devices.filter(d => d.kind === 'videoinput')
      console.log('Found cameras:', videoInputs.length)
      
      if (videoInputs.length === 0) {
        villa.value = 'No camera found on this device.'
        return
      }
    } catch (enumError) {
      console.warn('Could not enumerate devices:', enumError)
    }

    const constraints = {
      audio: false,
      video: {
        facingMode: erAftari.value ? { ideal: 'environment' } : { ideal: 'user' },
        width: { ideal: 1920 },    
        height: { ideal: 1080 }
      }
    }
    
    console.log('Starting camera with constraints:', constraints)
    
    stoppaMyndavel()
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    straumur.value = stream
    videoEl.value.srcObject = stream
    straumurVirkur.value = true

    const devices = await navigator.mediaDevices.enumerateDevices()
    const videoInputs = devices.filter(d => d.kind === 'videoinput')
    geturSkipt.value = videoInputs.length > 1
    
    console.log('Camera started successfully!')
  } catch (e) {
    straumurVirkur.value = false
    console.error('Error starting camera:', e)
    
    if (e.name === 'NotAllowedError') {
      villa.value = 'Camera permission denied. Please allow camera access in browser settings.'
    } else if (e.name === 'NotFoundError') {
      villa.value = 'No camera found on this device.'
    } else if (e.name === 'NotSupportedError') {
      villa.value = 'Camera is not supported in this browser.'
    } else if (e.name === 'NotReadableError') {
      villa.value = 'Camera is in use by another application or not accessible.'
    } else if (e.name === 'OverconstrainedError') {
      villa.value = 'Camera settings too restrictive. Trying simpler settings...'
      trySimpleConstraints()
    } else {
      villa.value = 'Failed to start camera: ' + (e.message || e.name || 'Unknown error')
    }
  }
}

async function trySimpleConstraints() {
  try {
    console.log('Trying simple camera settings...')
    const simpleConstraints = {
      audio: false,
      video: true
    }
    
    const stream = await navigator.mediaDevices.getUserMedia(simpleConstraints)
    straumur.value = stream
    videoEl.value.srcObject = stream
    straumurVirkur.value = true
    villa.value = ''
    
    console.log('Simple settings work!')
  } catch (e) {
    console.error('Even simple settings don\'t work:', e)
    villa.value = 'Could not start camera with any settings.'
  }
}

function requestPermissionAgain() {
  villa.value = ''
  console.log('User trying to grant permissions again...')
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
  ocrStatus.value = { status: 'Processing image...', progress: null }

  try {
    console.log('Starting OCR...')
    
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('OCR timeout - took too long')), 30000)
    })
    
    const ocrPromise = async () => {
      ocrStatus.value = { status: 'Creating OCR worker...', progress: null }
      
      try {
        await ensureWorker()
        
        ocrStatus.value = { status: 'Reading text from image...', progress: null }
        console.log('Worker ready, starting recognition...')
        const result = await worker.recognize(myndDataUrl.value)
        console.log('OCR completed:', result.data.text.length, 'characters')
        return result
        
      } catch (tesseractError) {
        console.warn('Tesseract error, using fallback:', tesseractError)
        ocrStatus.value = { status: 'OCR error - manual input', progress: null }
        return { 
          data: { 
            text: 'OCR error - please enter text manually:\n\nExample nutrition label:\nCalories: 250\nProtein: 15g\nFat: 10g\nCarbs: 30g\nContains: milk, soy' 
          } 
        }
      }
    }
    
    const { data: { text } } = await Promise.race([ocrPromise(), timeoutPromise])
    ocrText.value = text || 'No text found in image'
    
  } catch (err) {
    console.error('OCR error:', err)
    ocrText.value = 'OCR processing error - enter text manually:\n\nExample:\nCalories: 250\nProtein: 15g\nFat: 10g\nCarbs: 30g\nContains: milk, soy'
    
    if (worker) {
      try {
        await worker.terminate()
        worker = null
        console.log('Worker reset due to error')
      } catch (termError) {
        console.error('Could not reset worker:', termError)
      }
    }
  } finally {
    ocrLoading.value = false
    ocrStatus.value = null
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

async function cancelOCR() {
  console.log('User canceling OCR')
  ocrLoading.value = false
  ocrStatus.value = null
  ocrText.value = 'OCR canceled by user'
  
  if (worker) {
    try {
      await worker.terminate()
      worker = null
      console.log('Worker reset after cancel')
    } catch (error) {
      console.error('Error resetting worker:', error)
    }
  }
}

function processNutritionData() {
  // TODO: Process the OCR text and extract nutrition data
  console.log('Processing nutrition data:', ocrText.value)
  alert('Nutrition data processing coming soon!')
}

onMounted(() => {
  if (!('mediaDevices' in navigator) || !('getUserMedia' in navigator.mediaDevices)) {
    villa.value = 'Browser does not support camera access (getUserMedia).'
    return
  }
  startaMyndavel()
})

onBeforeUnmount(async () => {
  stoppaMyndavel()
  try { 
    if (worker) await worker.terminate() 
  } catch {}
})
</script>

<style scoped>
/* Main Container */
.scan-header {
  text-align: center;
  margin-bottom: 2rem;
  padding: 1rem 0;
}

.scan-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.scan-subtitle {
  color: var(--color-text-light);
  font-size: 1rem;
}

/* Camera Container */
.camera-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.camera-frame {
  position: relative;
  background: #000;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.camera-video {
  width: 100%;
  height: auto;
  max-height: 70vh;
  object-fit: cover;
  display: block;
}

/* Scan Overlay */
.scan-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.scan-frame {
  position: relative;
  width: 80%;
  max-width: 300px;
  aspect-ratio: 3/4;
  border: 2px dashed rgba(255, 255, 255, 0.8);
  border-radius: var(--radius);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 1rem;
}

.scan-corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 3px solid var(--color-accent);
}

.scan-corner.top-left {
  top: -2px;
  left: -2px;
  border-right: none;
  border-bottom: none;
}

.scan-corner.top-right {
  top: -2px;
  right: -2px;
  border-left: none;
  border-bottom: none;
}

.scan-corner.bottom-left {
  bottom: -2px;
  left: -2px;
  border-right: none;
  border-top: none;
}

.scan-corner.bottom-right {
  bottom: -2px;
  right: -2px;
  border-left: none;
  border-top: none;
}

.scan-instruction {
  color: white;
  font-size: 0.875rem;
  text-align: center;
  background: rgba(0, 0, 0, 0.7);
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  margin: 0;
}

/* Camera Controls */
.camera-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary, .btn-secondary, .btn-cancel {
  padding: 0.875rem 1.5rem;
  border-radius: var(--radius-lg);
  font-weight: 600;
  font-size: 1rem;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background: var(--color-accent);
  color: white;
  box-shadow: var(--shadow-md);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--color-background-mute);
}

.btn-cancel {
  background: #ef4444;
  color: white;
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
}

.btn-cancel:hover {
  background: #dc2626;
}

/* Error Display */
.error-container {
  margin-top: 1rem;
}

.error-card {
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  color: #dc2626;
}

.error-card h3 {
  margin-bottom: 0.5rem;
  color: #dc2626;
}

.permission-help {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: var(--radius);
  color: #374151;
}

.permission-help h4 {
  margin-bottom: 0.5rem;
  color: #374151;
}

.permission-help ul {
  margin: 0.5rem 0;
  padding-left: 1.5rem;
}

.permission-help li {
  margin: 0.25rem 0;
  font-size: 0.9rem;
}

/* Results Container */
.results-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.captured-image {
  text-align: center;
}

.result-image {
  max-width: 100%;
  max-height: 300px;
  object-fit: contain;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

/* Processing Status */
.processing-status {
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  padding: 1rem;
  border: 1px solid var(--color-border);
}

.status-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border);
  border-top: 2px solid var(--color-accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.status-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.progress {
  font-size: 0.875rem;
  color: var(--color-text-light);
}

/* OCR Results */
.ocr-results {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.results-label {
  font-weight: 600;
  color: var(--color-text);
}

.results-textarea {
  width: 100%;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-background-soft);
  color: var(--color-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  resize: vertical;
  min-height: 200px;
}

.results-textarea:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(var(--color-accent-rgb), 0.1);
}

/* Results Actions */
.results-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Responsive */
@media (max-width: 768px) {
  .scan-title {
    font-size: 1.5rem;
  }
  
  .camera-controls {
    gap: 0.75rem;
  }
  
  .btn-primary, .btn-secondary {
    font-size: 0.875rem;
    padding: 0.75rem 1.25rem;
  }
  
  .results-actions {
    flex-direction: column;
  }
}
</style>

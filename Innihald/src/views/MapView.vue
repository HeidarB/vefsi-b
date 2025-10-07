
<template>
  <div class="page">
    <div class="toolbar">
      <button @click="locateMe">Find me</button>

      <label>
        Radius (m):
        <input type="number" v-model.number="radius" min="200" step="100" />
      </label>

      <button @click="searchHere">Search here</button>
      <span class="status">{{ status }}</span>
    </div>

    <div ref="mapEl" class="map"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const mapEl = ref(null)
let map
let storeLayer

const status = ref('')
const radius = ref(3000) 
const DEFAULT_CENTER = [64.1466, -21.9426] 

function setStatus(msg = '') {
  status.value = msg
}


function strip(s = '') {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
}


function getStoreImageFromElement(el) {
  const tags = el.tags || {}

  const candidates = [
    tags.brand,
    tags.name,
    tags.operator,
    tags['brand:en'],
    tags['name:en'],
  ].filter(Boolean).map(strip)

  const hay = candidates.join(' | ')

  if (hay.includes('hagkaup')) return '/image/hagkaup.jpg'
  if (hay.includes('kronan')) return '/image/kronan.png'       // Krónan/Kronan
  if (hay.includes('krambud')) return '/image/kram.png'        // Krambúð / Krambúðin
  if (hay.includes('bonus')) return '/image/bonus.jpg'         // Bónus/Bonus
  if (hay.includes('netto')) return '/image/netto.jpg'         // Nettó/Netto

  return '/image/hit.jpg'
}


function displayNameFrom(el) {
  return (el.tags && (el.tags.brand || el.tags.name)) || 'Unnamed store'
}


function overpassQuery(lat, lon, r) {
  return `
[out:json][timeout:25];
(
  node["shop"="supermarket"](around:${r},${lat},${lon});
  node["shop"="convenience"](around:${r},${lat},${lon});
  node["amenity"="marketplace"](around:${r},${lat},${lon});
);
out body;`
}

async function fetchAndRenderStores(lat, lon, r) {
  setStatus('Loading nearby stores…')
  storeLayer.clearLayers()

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: overpassQuery(lat, lon, r),
    })
    if (!res.ok) throw new Error(`Overpass error ${res.status}`)
    const data = await res.json()

    if (!data.elements?.length) {
      setStatus('No stores found in this radius.')
      return
    }

    const bounds = []
    data.elements.forEach((el) => {
      if (!el.lat || !el.lon) return

      const name = displayNameFrom(el)
      const type = el.tags && (el.tags.shop || el.tags.amenity)
      const addr = el.tags
        ? [el.tags['addr:street'], el.tags['addr:housenumber'], el.tags['addr:city']]
            .filter(Boolean)
            .join(' ')
        : ''
      const imgSrc = getStoreImageFromElement(el)

      const html = `
        <div style="max-width:220px">
          <img src="${imgSrc}" alt="${name}"
               onerror="this.onerror=null;this.src='/image/hit.jpg';"
               style="width:100%;height:auto;display:block;border-radius:8px;margin-bottom:6px;">
          <strong>${name}</strong><br>
          ${type || ''}${addr ? '<br>' + addr : ''}
        </div>
      `

      L.marker([el.lat, el.lon]).bindPopup(html).addTo(storeLayer)
      bounds.push([el.lat, el.lon])
    })


    L.circleMarker([lat, lon], { radius: 6 }).bindPopup('You are here').addTo(storeLayer)
    bounds.push([lat, lon])

    if (bounds.length) map.fitBounds(bounds, { padding: [30, 30] })
    setStatus(`Found ${data.elements.length} stores.`)
  } catch (e) {
    console.error(e)
    setStatus('Failed to fetch stores. Try again later.')
  }
}

function searchHere() {
  const c = map.getCenter()
  fetchAndRenderStores(c.lat, c.lng, Number(radius.value) || 3000)
}

function locateMe() {
  setStatus('Requesting location…')
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords
      map.setView([latitude, longitude], 14)
      fetchAndRenderStores(latitude, longitude, Number(radius.value) || 3000)
    },
    () => {
      setStatus('Using default location (Reykjavík).')
      map.setView(DEFAULT_CENTER, 13)
      fetchAndRenderStores(
        DEFAULT_CENTER[0],
        DEFAULT_CENTER[1],
        Number(radius.value) || 3000
      )
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
  )
}

onMounted(() => {
  map = L.map(mapEl.value).setView(DEFAULT_CENTER, 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy: <a href="https://www.openstreetmap.org/copyright">OSM</a>',
  }).addTo(map)

  storeLayer = L.layerGroup().addTo(map)

  locateMe()
})
</script>

<style scoped>
.page { height: 100%; }
.map { position: absolute; inset: 0; }
.toolbar {
  position: absolute; z-index: 1000; top: 10px; left: 10px;
  background: #fff; padding: 8px 10px; border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,.1);
  display: flex; gap: 8px; align-items: center; font-family: system-ui, sans-serif;
}
.status { font-size: 13px; color: #555; }
input[type="number"] { width: 7rem; }
button { cursor: pointer; }
</style>

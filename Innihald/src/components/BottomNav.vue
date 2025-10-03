<script setup>
import { useRoute } from 'vue-router'
import { Star, Map, ScanLine, Search, User } from 'lucide-vue-next'

const route = useRoute()
</script>

<template>
  <nav class="bottom-nav" v-if="!route.meta.hideNav">
    <RouterLink to="/recommended" class="nav-item">
      <Star class="nav-icon" />
      <span class="nav-label">Recommended</span>
    </RouterLink>
    <RouterLink to="/map" class="nav-item">
      <Map class="nav-icon" />
      <span class="nav-label">Map</span>
    </RouterLink>
    <RouterLink to="/scan" class="nav-item">
      <ScanLine class="nav-icon" />
      <span class="nav-label">Scan</span>
    </RouterLink>
    <RouterLink to="/search" class="nav-item">
      <Search class="nav-icon" />
      <span class="nav-label">Search</span>
    </RouterLink>
    <RouterLink to="/profile" class="nav-item">
      <User class="nav-icon" />
      <span class="nav-label">Profile</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--color-background-soft);
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: space-around;
  padding: 0.5rem 0;
  z-index: 1000;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem;
  text-decoration: none;
  color: var(--color-text-muted);
  transition: all 0.2s ease;
  border-radius: var(--radius);
  min-width: 60px;
}

.nav-item:hover {
  color: var(--color-primary);
  background: var(--color-background-mute);
}

.nav-item.router-link-active {
  background: var(--color-accent);
  color: white;
  transform: scale(1.05);
}

.nav-icon {
  width: 20px;
  height: 20px;
  margin-bottom: 0.25rem;
  stroke-width: 2;
}

.nav-label {
  font-size: 0.75rem;
  font-weight: 500;
  text-align: center;
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .nav-label {
    font-size: 0.7rem;
  }
  
  .nav-icon {
    width: 18px;
    height: 18px;
  }
}

@media (min-width: 1024px) {
  .bottom-nav {
    max-width: 480px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
}
</style>

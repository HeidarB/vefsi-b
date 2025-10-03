<script setup>
import { RouterView } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
</script>

<template>
  <div id="app">
    <RouterView />
    <BottomNav />
  </div>
</template>

<style>
/* Global app styles */
#app {
  min-height: 100vh;
  background: var(--color-background);
}

/* Ensure content doesn't overlap with bottom nav */
.router-view {
  min-height: calc(100vh - 80px);
}
</style>

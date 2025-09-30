<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <nav class="bottom-nav" v-if="!route.meta.hideNav">
    <RouterLink to="/recommended" class="nav-item">
      Recommended
    </RouterLink>
    <RouterLink to="/map" class="nav-item">
      Map
    </RouterLink>
    <RouterLink to="/scan" class="nav-item">
      Scan
    </RouterLink>
    <RouterLink to="/search" class="nav-item">
      Search
    </RouterLink>
    <RouterLink to="/profile" class="nav-item">
      Profile
    </RouterLink>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  padding: 0.5rem;
  background: white;
}

.nav-item {
  text-decoration: none;
}

.nav-item.router-link-active {
  font-weight: bold;
}
</style>
<template>
  <section class="profile-page">
    <!-- Haus -->
    <header class="profile-header">
      <div class="avatar">PFP</div>
      <h1 class="title">Nafn á user</h1>
    </header>

    <!-- Grunnupplýsingar -->
    <div class="card">
      <h2>Grunnupplýsingar</h2>
      <ul class="info">
        <li><span>Nafn</span><strong>{{ user.name }}</strong></li>
        <li><span>Notandanafn</span><strong>@{{ user.handle }}</strong></li>
        <li><span>Netfang</span><strong>{{ user.email }}</strong></li>
        <li><span>Búseta</span><strong>{{ user.location }}</strong></li>
      </ul>
    </div>

    <!-- Stillingar -->
    <div class="card">
      <h2>Stillingar</h2>
      <button class="btn">Breyta lykilorði</button>
      <button class="btn">Tungumál</button>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const user = ref({
  name: 'Notandi',
  handle: 'notandi123',
  email: 'user@example.com',
  location: 'Reykjavík'
})
</script>

<style scoped>
.profile-page {
  max-width: 420px;
  margin: 0 auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.profile-header {
  text-align: center;
  padding: 1rem 0;
}

.avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-weight: 700;
}

.title {
  color: var(--color-heading);
  font-size: 1.4rem;
}

.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1rem;
}

.card h2 {
  font-size: 1rem;
  color: var(--color-heading);
  margin-bottom: 0.5rem;
}

.info {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info li {
  display: flex;
  justify-content: space-between;
  padding: 0.4rem 0;
  border-bottom: 1px dashed var(--color-border);
}

.info li:last-child {
  border-bottom: none;
}

.info span {
  color: var(--vt-c-text-light-2);
}

.btn {
  display: block;
  width: 100%;
  margin: 0.5rem 0;
  padding: 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-heading);
  font-weight: 600;
  cursor: pointer;
}
</style>

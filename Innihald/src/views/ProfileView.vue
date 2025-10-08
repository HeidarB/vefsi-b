<template>
  <div class="page-container">
    <!-- Profile Header -->
    <header class="profile-header">
      <div class="avatar-container">
        <div class="avatar" @click="triggerFileUpload">
          <img v-if="user.avatar_url" :src="user.avatar_url" alt="Profile" class="avatar-img">
          <span v-else class="avatar-placeholder">{{ getInitials(user.name) }}</span>
          <div class="avatar-overlay">
            <span>📷</span>
          </div>
        </div>
        <input 
          ref="fileInput" 
          type="file" 
          accept="image/*" 
          @change="handleFileUpload" 
          style="display: none"
        >
      </div>
    </header>

    <!-- Basic Info -->
    <div class="card">
      <h2 class="card-title">Basic Information</h2>
      <div class="form-group">
        <label>Name</label>
        <input 
          v-model="user.name" 
          type="text" 
          class="form-input"
          @blur="saveProfile"
          placeholder="Enter your name"
        >
      </div>
      <div class="form-group">
        <label>Location</label>
        <input 
          v-model="user.location" 
          type="text" 
          class="form-input"
          @blur="saveProfile"
          placeholder="Enter your location"
        >
      </div>
    </div>

    <!-- Allergen Preferences -->
    <div class="card">
      <h2 class="card-title">🚨 Allergen Preferences</h2>
      <p class="card-description">Select allergens you want to avoid. Products containing these will be filtered out.</p>
      
      <div class="allergen-grid">
        <label 
          v-for="allergen in commonAllergens" 
          :key="allergen.id"
          class="allergen-option"
          :class="{ active: user.avoided_allergens?.includes(allergen.id) }"
        >
          <input 
            type="checkbox" 
            :value="allergen.id"
            v-model="user.avoided_allergens"
            @change="saveAllergenPreferences"
            style="display: none"
          >
          <span class="allergen-icon">{{ allergen.icon }}</span>
          <span class="allergen-name">{{ allergen.name }}</span>
        </label>
      </div>
      
      <div v-if="user.avoided_allergens?.length > 0" class="active-allergens">
        <h4>Currently avoiding:</h4>
        <div class="allergen-tags">
          <span 
            v-for="allergenId in user.avoided_allergens" 
            :key="allergenId"
            class="allergen-tag"
          >
            {{ getAllergenName(allergenId) }}
            <button @click="removeAllergen(allergenId)" class="remove-tag">✕</button>
          </span>
        </div>
      </div>
    </div>

    <!-- Save Status -->
    <div v-if="saveStatus" class="save-status" :class="saveStatus.type">
      {{ saveStatus.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabaseClient'

const saveStatus = ref(null)
const fileInput = ref(null)

const user = ref({
  id: null,
  name: '',
  email: '',
  location: '',
  avatar_url: '',
  avoided_allergens: []
})

// Common allergens list (matching the ones used in search/recommended)
const commonAllergens = [
  { id: 'milk', name: 'Milk/Dairy', icon: '🥛' },
  { id: 'peanut', name: 'Peanuts', icon: '🥜' },
  { id: 'nut', name: 'Tree Nuts', icon: '🌰' },
  { id: 'soy', name: 'Soy', icon: '🌱' },
  { id: 'gluten', name: 'Gluten', icon: '🌾' },
  { id: 'egg', name: 'Eggs', icon: '🥚' },
  { id: 'fish', name: 'Fish', icon: '🐟' },
  { id: 'shellfish', name: 'Shellfish', icon: '🦐' }
]

// Load user profile
const loadProfile = async () => {
  try {
    // For now, use mock data. In real app, get from Supabase auth
    const { data: { user: authUser } } = await supabase.auth.getUser()
    
    if (authUser) {
      // Try to load user profile from database
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', authUser.id)
        .single()
      
      if (profile && !error) {
        user.value = {
          ...profile,
          email: authUser.email
        }
      } else {
        // Create default profile
        user.value = {
          id: authUser.id,
          name: authUser.user_metadata?.name || '',
          email: authUser.email,
          location: '',
          avatar_url: authUser.user_metadata?.avatar_url || '',
          avoided_allergens: []
        }
      }
    } else {
      // Mock data for development
      user.value = {
        id: 'mock-user',
        name: 'Notandi',
        email: 'user@example.com',
        location: 'Reykjavík',
        avatar_url: '',
        avoided_allergens: []
      }
    }
  } catch (error) {
    console.error('Error loading profile:', error)
    showSaveStatus('Error loading profile', 'error')
  }
}

// Save profile to database
const saveProfile = async () => {
  try {
    if (user.value.id === 'mock-user') {
      showSaveStatus('Profile saved (mock)', 'success')
      return
    }

    const { error } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: user.value.id,
        name: user.value.name,
        location: user.value.location,
        avatar_url: user.value.avatar_url,
        updated_at: new Date().toISOString()
      })

    if (error) throw error
    showSaveStatus('Profile saved!', 'success')
  } catch (error) {
    console.error('Error saving profile:', error)
    showSaveStatus('Error saving profile', 'error')
  }
}

// Save allergen preferences - this is the key function for filtering
const saveAllergenPreferences = async () => {
  try {
    if (user.value.id === 'mock-user') {
      showSaveStatus('Allergen preferences saved (mock)', 'success')
      return
    }

    const { error } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: user.value.id,
        avoided_allergens: user.value.avoided_allergens,
        updated_at: new Date().toISOString()
      })

    if (error) throw error
    showSaveStatus('Allergen preferences saved!', 'success')
  } catch (error) {
    console.error('Error saving allergen preferences:', error)
    showSaveStatus('Error saving preferences', 'error')
  }
}

// Handle profile picture upload
const triggerFileUpload = () => {
  fileInput.value?.click()
}

const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  try {
    // Create a preview URL for now
    const reader = new FileReader()
    reader.onload = (e) => {
      user.value.avatar_url = e.target.result
      saveProfile()
    }
    reader.readAsDataURL(file)
    
    showSaveStatus('Profile picture updated!', 'success')
  } catch (error) {
    console.error('Error uploading avatar:', error)
    showSaveStatus('Error uploading image', 'error')
  }
}

// Helper functions
const getInitials = (name) => {
  return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'
}

const getAllergenName = (allergenId) => {
  return commonAllergens.find(a => a.id === allergenId)?.name || allergenId
}

const removeAllergen = (allergenId) => {
  user.value.avoided_allergens = user.value.avoided_allergens.filter(id => id !== allergenId)
  saveAllergenPreferences()
}

const showSaveStatus = (message, type) => {
  saveStatus.value = { message, type }
  setTimeout(() => {
    saveStatus.value = null
  }, 3000)
}

// Export user preferences for use in other components
const getUserAllergens = () => {
  return user.value.avoided_allergens || []
}

// Make available for other components to import
window.userAllergenPreferences = getUserAllergens

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
/* Profile Header */
.profile-header {
  text-align: center;
  padding: 2rem 0;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 1rem;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: var(--color-background-mute);
  border: 3px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  font-weight: 700;
  font-size: 2rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.avatar:hover {
  border-color: var(--color-accent);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  color: var(--color-text-muted);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  font-size: 1.5rem;
}

.avatar:hover .avatar-overlay {
  opacity: 1;
}

/* Cards */
.card {
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.card-description {
  color: var(--color-text-light);
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

/* Form Elements */
.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--color-text-light);
}

.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-soft);
  color: var(--color-text);
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--color-accent);
}

/* Allergen Grid */
.allergen-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.allergen-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border: 2px solid var(--color-border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--color-background-soft);
}

.allergen-option:hover {
  border-color: var(--color-accent);
  background: var(--color-background-mute);
}

.allergen-option.active {
  border-color: #dc2626;
  background: #fef2f2;
  color: #dc2626;
}

.allergen-icon {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.allergen-name {
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
}

/* Active Allergens */
.active-allergens {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.active-allergens h4 {
  margin-bottom: 0.5rem;
  color: var(--color-text);
  font-size: 0.9rem;
}

.allergen-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.allergen-tag {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #dc2626;
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
}

.remove-tag {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 0.75rem;
  padding: 0;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-tag:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Save Status */
.save-status {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.75rem 1.5rem;
  border-radius: var(--radius);
  font-weight: 500;
  z-index: 1000;
  animation: slideUp 0.3s ease;
}

.save-status.success {
  background: #10b981;
  color: white;
}

.save-status.error {
  background: #dc2626;
  color: white;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .allergen-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

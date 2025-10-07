<template>
  <div class="page-container">
    <!-- Header -->
    <header class="search-header">
      <h1 class="page-title">Search Products</h1>
      <p v-if="categoryFilter" class="category-filter">
        Filtering by: <strong>{{ formatCategoryName(categoryFilter) }}</strong>
        <button @click="clearFilter" class="clear-filter">✕</button>
      </p>
    </header>

    <!-- Search Bar -->
    <div class="search-bar">
      <input 
        v-model="searchQuery"
        type="text" 
        placeholder="Search for food items..."
        class="search-input"
        @input="handleSearch"
      >
      <button class="search-btn">🔍</button>
    </div>

    <!-- Quick Filters -->
    <div class="quick-filters">
      <button 
        v-for="filter in quickFilters" 
        :key="filter.key"
        class="filter-btn"
        :class="{ active: activeFilter === filter.key }"
        @click="applyQuickFilter(filter.key)"
      >
        {{ filter.icon }} {{ filter.name }}
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Searching...</p>
    </div>

    <!-- Results -->
    <div v-else-if="filteredProducts.length > 0" class="results-section">
      <h2 class="results-title">
        {{ filteredProducts.length }} result{{ filteredProducts.length === 1 ? '' : 's' }} found
      </h2>
      
      <div class="products-grid">
        <div 
          v-for="product in filteredProducts" 
          :key="product.id"
          class="product-card"
          @click="viewProduct(product.id)"
        >
          <div class="product-content">
            <h3 class="product-title">{{ product.name }}</h3>
            <p class="product-description">{{ product.description }}</p>
            
            <div class="product-meta">
              <span class="product-calories">{{ product.calories }} cal</span>
              <span class="product-serving">{{ product.serving_size }}</span>
            </div>
            
            <div class="nutrition-quick">
              <span class="nutrition-item">P: {{ product.protein_grams }}g</span>
              <span class="nutrition-item">F: {{ product.fat_grams }}g</span>
              <span class="nutrition-item">C: {{ product.carbs_grams }}g</span>
            </div>
            
            <div v-if="product.allergens && product.allergens.length > 0" class="allergens">
              <span 
                v-for="allergen in product.allergens" 
                :key="allergen"
                class="allergen-tag"
              >
                {{ allergen }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-icon">🔍</div>
      <h3>No results found</h3>
      <p v-if="searchQuery">No products match "{{ searchQuery }}"</p>
      <p v-else-if="activeFilter">No products found for this filter</p>
      <p v-else>Start typing to search for products</p>
      <button v-if="activeFilter || categoryFilter" @click="clearAllFilters" class="btn btn-primary">
        Clear Filters
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const allProducts = ref([])
const searchQuery = ref('')
const activeFilter = ref('')
const categoryFilter = ref('')

// Quick filter options
const quickFilters = [
  { key: 'high_protein', name: 'High Protein', icon: '💪', condition: (p) => p.protein_grams > 15 },
  { key: 'low_carb', name: 'Low Carb', icon: '🥬', condition: (p) => p.carbs_grams < 10 },
  { key: 'dairy_free', name: 'Dairy Free', icon: '🌱', condition: (p) => !p.allergens?.includes('milk') },
  { key: 'nut_free', name: 'Nut Free', icon: '🚫', condition: (p) => !p.allergens?.includes('nut') && !p.allergens?.includes('peanut') }
]

// Load all products
const loadProducts = async () => {
  loading.value = true
  
  try {
    const { data: products, error } = await supabase
      .from('food_items')
      .select('*')
      .order('name')
    
    if (error) {
      console.error('Error fetching products:', error)
      return
    }

    if (products) {
      allProducts.value = products
      console.log(`Loaded ${products.length} products for search`)
    }
  } catch (error) {
    console.error('Unexpected error loading products:', error)
  }
  
  loading.value = false
}

// Computed filtered products
const filteredProducts = computed(() => {
  let filtered = allProducts.value

  // Apply search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.allergens?.some(allergen => allergen.toLowerCase().includes(query))
    )
  }

  // Apply quick filter
  if (activeFilter.value) {
    const filter = quickFilters.find(f => f.key === activeFilter.value)
    if (filter) {
      filtered = filtered.filter(filter.condition)
    }
  }

  // Apply category filter from URL
  if (categoryFilter.value) {
    switch (categoryFilter.value) {
      case 'high_protein':
        filtered = filtered.filter(p => p.protein_grams > 15)
        break
      case 'low_carb':
        filtered = filtered.filter(p => p.carbs_grams < 10)
        break
      case 'dairy_free':
        filtered = filtered.filter(p => !p.allergens?.includes('milk'))
        break
      case 'nut_free':
        filtered = filtered.filter(p => !p.allergens?.includes('nut') && !p.allergens?.includes('peanut'))
        break
    }
  }

  return filtered
})

// Handle search input
const handleSearch = () => {
  // Debounce search if needed
}

// Apply quick filter
const applyQuickFilter = (filterKey) => {
  if (activeFilter.value === filterKey) {
    activeFilter.value = ''
  } else {
    activeFilter.value = filterKey
  }
}

// Clear single filter
const clearFilter = () => {
  categoryFilter.value = ''
  router.replace({ path: '/search' })
}

// Clear all filters
const clearAllFilters = () => {
  searchQuery.value = ''
  activeFilter.value = ''
  categoryFilter.value = ''
  router.replace({ path: '/search' })
}

// Format category name for display
const formatCategoryName = (category) => {
  return category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

// Navigate to product
const viewProduct = (productId) => {
  router.push(`/product/${productId}`)
}

// Watch for route changes
watch(() => route.query.category, (newCategory) => {
  categoryFilter.value = newCategory || ''
}, { immediate: true })

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
/* Search Header */
.search-header {
  margin-bottom: 1.5rem;
}

.category-filter {
  color: var(--color-text-light);
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.clear-filter {
  background: var(--color-accent);
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 0.75rem;
}

/* Search Bar */
.search-bar {
  display: flex;
  margin-bottom: 1.5rem;
  gap: 0.5rem;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 1rem;
  background: var(--color-background-soft);
}

.search-input:focus {
  outline: none;
  border-color: var(--color-accent);
}

.search-btn {
  padding: 0.75rem 1rem;
  background: var(--color-accent);
  color: white;
  border: none;
  border-radius: var(--radius);
  cursor: pointer;
}

/* Quick Filters */
.quick-filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.5rem 1rem;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius);
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  color: var(--color-text);
}

.filter-btn:hover {
  background: var(--color-background-mute);
  border-color: var(--color-border);
}

.filter-btn.active {
  background: var(--color-accent);
  color: white;
  border-color: var(--color-accent);
}

/* Loading */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem 0;
  color: var(--color-text-light);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--color-border);
  border-top: 3px solid var(--color-accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Results */
.results-title {
  font-size: 1.125rem;
  margin-bottom: 1rem;
  color: var(--color-text);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.product-card {
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.2s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.product-content {
  padding: 1.5rem;
}

.product-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.product-description {
  color: var(--color-text-light);
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.product-calories {
  font-weight: 600;
  color: var(--color-accent);
}

.product-serving {
  color: var(--color-text-light);
  font-size: 0.875rem;
}

.nutrition-quick {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.nutrition-item {
  font-size: 0.75rem;
  color: var(--color-text-light);
  font-weight: 500;
}

.allergens {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.allergen-tag {
  background: #fee2e2;
  color: #dc2626;
  padding: 0.125rem 0.375rem;
  border-radius: var(--radius);
  font-size: 0.625rem;
  font-weight: 500;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.empty-state p {
  color: var(--color-text-light);
  margin-bottom: 1.5rem;
}

/* Responsive */
@media (max-width: 768px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-filters {
    justify-content: center;
  }
  
  .search-bar {
    flex-direction: column;
  }
}
</style>

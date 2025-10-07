<template>
  <div class="page-container">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading product...</p>
    </div>

    <!-- Product Details -->
    <div v-else-if="product" class="product-detail">
      <!-- Header -->
      <header class="product-header">
        <button @click="goBack" class="back-btn">← Back</button>
        <h1 class="product-name">{{ product.name }}</h1>
        <p class="product-description">{{ product.description }}</p>
      </header>

      <!-- Nutrition Facts Card -->
      <div class="nutrition-card">
        <h2 class="nutrition-title">Nutrition Facts</h2>
        <div class="serving-info">
          <span class="serving-size">Serving Size: {{ product.serving_size }}</span>
        </div>
        
        <div class="nutrition-grid">
          <div class="nutrition-item featured">
            <span class="nutrition-label">Calories</span>
            <span class="nutrition-value">{{ product.calories }}</span>
          </div>
          
          <div class="nutrition-item">
            <span class="nutrition-label">Protein</span>
            <span class="nutrition-value">{{ product.protein_grams }}g</span>
          </div>
          
          <div class="nutrition-item">
            <span class="nutrition-label">Fat</span>
            <span class="nutrition-value">{{ product.fat_grams }}g</span>
          </div>
          
          <div class="nutrition-item">
            <span class="nutrition-label">Carbs</span>
            <span class="nutrition-value">{{ product.carbs_grams }}g</span>
          </div>
        </div>
      </div>

      <!-- Allergens -->
      <div v-if="product.allergens && product.allergens.length > 0" class="allergens-card">
        <h3 class="allergens-title">⚠️ Allergen Information</h3>
        <div class="allergens-list">
          <span 
            v-for="allergen in product.allergens" 
            :key="allergen"
            class="allergen-tag"
          >
            {{ allergen }}
          </span>
        </div>
      </div>

      <!-- Nutrition Breakdown -->
      <div class="nutrition-breakdown">
        <h3>Nutritional Breakdown</h3>
        <div class="breakdown-bars">
          <div class="breakdown-item">
            <span class="breakdown-label">Protein</span>
            <div class="breakdown-bar">
              <div 
                class="breakdown-fill protein" 
                :style="{ width: getPercentage(product.protein_grams * 4, product.calories) + '%' }"
              ></div>
            </div>
            <span class="breakdown-percent">{{ getPercentage(product.protein_grams * 4, product.calories) }}%</span>
          </div>
          
          <div class="breakdown-item">
            <span class="breakdown-label">Fat</span>
            <div class="breakdown-bar">
              <div 
                class="breakdown-fill fat" 
                :style="{ width: getPercentage(product.fat_grams * 9, product.calories) + '%' }"
              ></div>
            </div>
            <span class="breakdown-percent">{{ getPercentage(product.fat_grams * 9, product.calories) }}%</span>
          </div>
          
          <div class="breakdown-item">
            <span class="breakdown-label">Carbs</span>
            <div class="breakdown-bar">
              <div 
                class="breakdown-fill carbs" 
                :style="{ width: getPercentage(product.carbs_grams * 4, product.calories) + '%' }"
              ></div>
            </div>
            <span class="breakdown-percent">{{ getPercentage(product.carbs_grams * 4, product.calories) }}%</span>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button class="btn btn-primary">Add to Favorites</button>
        <button class="btn">Share Product</button>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="error-state">
      <div class="error-icon">😕</div>
      <h3>Product not found</h3>
      <p>The product you're looking for doesn't exist.</p>
      <button @click="goBack" class="btn btn-primary">Go Back</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const product = ref(null)

// Get product ID from route params
const productId = route.params.id

// Load product from Supabase
const loadProduct = async () => {
  loading.value = true
  
  try {
    console.log('Loading product with ID:', productId)
    
    const { data, error } = await supabase
      .from('food_items')
      .select('*')
      .eq('id', productId)
      .single()
    
    if (error) {
      console.error('Error fetching product:', error)
      product.value = null
      return
    }

    if (data) {
      product.value = data
      console.log('Product loaded:', data)
    }
  } catch (error) {
    console.error('Unexpected error loading product:', error)
    product.value = null
  }
  
  loading.value = false
}

// Calculate percentage for nutrition breakdown
const getPercentage = (calories, totalCalories) => {
  if (totalCalories === 0) return 0
  return Math.round((calories / totalCalories) * 100)
}

// Navigation
const goBack = () => {
  router.back()
}

onMounted(() => {
  loadProduct()
})
</script>

<style scoped>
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

/* Product Header */
.product-header {
  margin-bottom: 2rem;
}

.back-btn {
  background: none;
  border: none;
  color: var(--color-primary);
  font-size: 1rem;
  cursor: pointer;
  margin-bottom: 1rem;
  padding: 0.5rem 0;
}

.back-btn:hover {
  color: var(--color-primary-dark);
}

.product-name {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.product-description {
  color: var(--color-text-light);
  font-size: 1.1rem;
}

/* Nutrition Card */
.nutrition-card {
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.nutrition-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--color-text);
}

.serving-info {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--color-border);
}

.serving-size {
  font-weight: 500;
  color: var(--color-text-light);
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.nutrition-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: var(--color-background-mute);
  border-radius: var(--radius);
}

.nutrition-item.featured {
  background: var(--color-accent);
  color: white;
}

.nutrition-label {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.nutrition-value {
  font-size: 1.5rem;
  font-weight: 700;
}

/* Allergens */
.allergens-card {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.allergens-title {
  color: #dc2626;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.allergens-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.allergen-tag {
  background: #dc2626;
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
}

/* Nutrition Breakdown */
.nutrition-breakdown {
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-sm);
}

.nutrition-breakdown h3 {
  margin-bottom: 1.5rem;
  color: var(--color-text);
}

.breakdown-bars {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.breakdown-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.breakdown-label {
  min-width: 60px;
  font-weight: 500;
  color: var(--color-text);
}

.breakdown-bar {
  flex: 1;
  height: 20px;
  background: var(--color-background-mute);
  border-radius: 10px;
  overflow: hidden;
}

.breakdown-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.breakdown-fill.protein {
  background: #10b981;
}

.breakdown-fill.fat {
  background: #f59e0b;
}

.breakdown-fill.carbs {
  background: #3b82f6;
}

.breakdown-percent {
  min-width: 40px;
  text-align: right;
  font-weight: 500;
  color: var(--color-text-light);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.action-buttons .btn {
  flex: 1;
}

/* Error State */
.error-state {
  text-align: center;
  padding: 3rem 1rem;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-state h3 {
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.error-state p {
  color: var(--color-text-light);
  margin-bottom: 1.5rem;
}

/* Responsive */
@media (max-width: 768px) {
  .nutrition-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .breakdown-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .breakdown-bar {
    width: 100%;
  }
}
</style>

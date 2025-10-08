<template>
  <div class="page-container">
    <!-- Header Section -->
    <header class="page-header">
      <h1 class="page-title">Recommended for You</h1>
      <p class="page-subtitle">Personalized products based on your preferences</p>
    </header>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading recommendations...</p>
    </div>

    <!-- Recommendations Grid -->
    <div v-else class="recommendations-grid">
      <!-- Featured Recommendation -->
      <div v-if="featuredProduct" class="featured-card">
        <div class="featured-badge">Top Pick</div>
        <div class="featured-content">
          <h3 class="featured-title">{{ featuredProduct.name }}</h3>
          <p class="featured-description">{{ featuredProduct.description }}</p>
          <div class="featured-meta">
            <span class="calories">{{ formatCalories(featuredProduct.calories) }}</span>
            <span class="protein">{{ featuredProduct.protein }}g protein</span>
          </div>
          <button class="btn btn-primary featured-btn" @click="viewProduct(featuredProduct.id)">View Product</button>
        </div>
      </div>

      <!-- Regular Recommendations -->
      <div class="products-section">
        <h2 class="section-title">More Recommendations</h2>
        <div class="products-grid">
          <div 
            v-for="product in recommendedProducts" 
            :key="product.id" 
            class="product-card"
            @click="viewProduct(product.id)"
          >
            <div class="product-content">
              <h3 class="product-title">{{ product.name }}</h3>
              <p class="product-serving">{{ product.serving }}</p>
              <div class="product-meta">
                <span class="product-calories">{{ formatCalories(product.calories) }}</span>
                <span class="product-nutrition">{{ formatNutrition(product.protein, product.fat, product.carbs) }}</span>
              </div>
              <div class="recommendation-reason">
                <span class="reason-tag">{{ product.recommendationReason }}</span>
              </div>
              <div v-if="product.allergens && product.allergens.length > 0" class="allergens">
                <span class="allergen-tag" v-for="allergen in product.allergens" :key="allergen">
                  {{ allergen }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Categories Based on Profile -->
      <div class="categories-section">
        <h2 class="section-title">Categories You Might Like</h2>
        <div class="categories-grid">
          <div 
            v-for="category in suggestedCategories" 
            :key="category.id"
            class="category-card"
            @click="viewCategory(category)"
          >
            <div class="category-icon">{{ category.icon }}</div>
            <h3 class="category-name">{{ category.name }}</h3>
            <p class="category-count">{{ category.productCount }} products</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && recommendedProducts.length === 0" class="empty-state">
      <div class="empty-icon">🎯</div>
      <h3>No recommendations yet</h3>
      <p>Complete your profile to get personalized recommendations</p>
      <router-link to="/profile" class="btn btn-primary">Update Profile</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { getUserPreferences, isProductSafe } from '@/lib/userPreferences'

const router = useRouter()
const loading = ref(true)
const featuredProduct = ref(null)
const recommendedProducts = ref([])
const suggestedCategories = ref([])

// Load products from Supabase
const loadRecommendations = async () => {
  loading.value = true
  
  try {
    console.log('Attempting to fetch from Supabase...')
    
    // Get user's allergen preferences first
    const userPrefs = getUserPreferences()
    const userAllergens = userPrefs.avoided_allergens
    
    console.log('User avoided allergens:', userAllergens)
    
    // Test basic connection first
    const { data: testData, error: testError } = await supabase
      .from('food_items')
      .select('count')
      .limit(1)
    
    console.log('Test query result:', { testData, testError })
    
    if (testError) {
      console.error('Supabase error:', testError)
      console.log('Falling back to mock data...')
      await loadMockData(userAllergens)
      return
    }

    // Get all products from Supabase
    let query = supabase
      .from('food_items')
      .select('*')
      .order('protein_grams', { ascending: false })
    
    // Filter out products with user's avoided allergens
    if (userAllergens.length > 0) {
      // For Supabase, we need to handle the filtering on the client side
      // because PostgreSQL array filtering with variations is complex
      console.log('Will filter products on client side for allergens:', userAllergens)
    }
    
    const { data: products, error } = await query
    
    console.log('Products query result:', { products, error })
    
    if (error) {
      console.error('Error fetching products:', error)
      await loadMockData(userAllergens) // Fallback to mock data
      return
    }

    if (products && products.length > 0) {
      console.log(`Successfully loaded ${products.length} products from database`)
      console.log('Sample product allergens:', products.slice(0, 3).map(p => ({ name: p.name, allergens: p.allergens })))
      
      // Filter products on client side for allergens
      let filteredProducts = products
      if (userAllergens.length > 0) {
        filteredProducts = products.filter(product => isProductSafe(product, userAllergens))
        console.log(`Filtered to ${filteredProducts.length} products after removing allergens`)
      }
      
      if (filteredProducts.length === 0) {
        console.log('No safe products found, using mock data')
        await loadMockData(userAllergens)
        return
      }
      
      // Set featured product (highest protein)
      featuredProduct.value = {
        id: filteredProducts[0].id,
        name: filteredProducts[0].name,
        description: filteredProducts[0].description,
        calories: filteredProducts[0].calories,
        protein: filteredProducts[0].protein_grams
      }

      // Set recommended products (excluding the featured one)
      recommendedProducts.value = filteredProducts.slice(1, 5).map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        calories: product.calories,
        protein: product.protein_grams,
        fat: product.fat_grams,
        carbs: product.carbs_grams,
        serving: product.serving_size,
        allergens: product.allergens || [],
        recommendationReason: getRecommendationReason(product)
      }))

      // Create categories based on nutrition profiles
      suggestedCategories.value = [
        { id: 1, name: "High Protein", icon: "💪", productCount: filteredProducts.filter(p => p.protein_grams > 15).length },
        { id: 2, name: "Low Carb", icon: "🥬", productCount: filteredProducts.filter(p => p.carbs_grams < 10).length },
        { id: 3, name: "Dairy Free", icon: "🌱", productCount: filteredProducts.filter(p => isProductSafe(p, ['milk', 'dairy', 'lactose'])).length },
        { id: 4, name: "Nut Free", icon: "🚫", productCount: filteredProducts.filter(p => isProductSafe(p, ['nut', 'nuts', 'peanut', 'peanuts'])).length }
      ]
    } else {
      console.log('No products found, using mock data')
      await loadMockData(userAllergens)
    }
  } catch (error) {
    console.error('Unexpected error loading recommendations:', error)
    await loadMockData([])
  }
  
  loading.value = false
}

const getRecommendationReason = (product) => {
  if (product.protein_grams > 20) return "High protein"
  if (product.carbs_grams < 5) return "Low carb"
  if (product.fat_grams > 30) return "Healthy fats"
  if (product.calories < 100) return "Low calorie"
  return "Nutritious choice"
}

// Fallback mock data (keep existing mock data as backup)
const loadMockData = async (userAllergens = []) => {
  console.log('Loading mock data with allergen filtering:', userAllergens)
  await new Promise(resolve => setTimeout(resolve, 100)) // Reduced from 500ms
  
  let mockProducts = [
    {
      id: 1,
      name: "Grilled Chicken Breast",
      description: "High protein, lean meat option",
      calories: 165,
      protein: 31,
      fat: 3.6,
      carbs: 0,
      serving: "100g",
      allergens: [],
      recommendationReason: "High protein"
    },
    {
      id: 2,
      name: "Tofu",
      description: "Plant-based protein",
      calories: 76,
      protein: 8,
      fat: 4.8,
      carbs: 1.9,
      serving: "100g",
      allergens: ["soy"],
      recommendationReason: "Plant protein"
    },
    {
      id: 3,
      name: "Peanut Butter",
      description: "Creamy peanut butter",
      calories: 588,
      protein: 25,
      fat: 50,
      carbs: 20,
      serving: "100g",
      allergens: ["peanut"],
      recommendationReason: "High protein"
    },
    {
      id: 4,
      name: "Almond Milk",
      description: "Unsweetened almond milk",
      calories: 30,
      protein: 1,
      fat: 2.5,
      carbs: 1,
      serving: "240ml",
      allergens: ["nut"],
      recommendationReason: "Low calorie"
    },
    {
      id: 5,
      name: "Greek Yogurt",
      description: "High protein yogurt",
      calories: 100,
      protein: 10,
      fat: 0.4,
      carbs: 6,
      serving: "100g",
      allergens: ["milk"],
      recommendationReason: "High protein"
    }
  ]

  // Filter out products with user's avoided allergens
  if (userAllergens.length > 0) {
    mockProducts = mockProducts.filter(product => 
      isProductSafe(product, userAllergens)
    )
  }

  if (mockProducts.length === 0) {
    console.log('No products left after allergen filtering, showing safe alternatives')
    mockProducts = [{
      id: 6,
      name: "Plain Rice",
      description: "Simple, allergen-free carbohydrate",
      calories: 130,
      protein: 2.7,
      fat: 0.3,
      carbs: 28,
      serving: "100g",
      allergens: [],
      recommendationReason: "Allergen-free"
    }]
  }
  
  featuredProduct.value = mockProducts[0] || null

  recommendedProducts.value = mockProducts.slice(1, 5)

  suggestedCategories.value = [
    { id: 1, name: "High Protein", icon: "💪", productCount: mockProducts.filter(p => p.protein > 15).length },
    { id: 2, name: "Low Carb", icon: "🥬", productCount: mockProducts.filter(p => p.carbs < 10).length },
    { id: 3, name: "Dairy Free", icon: "🌱", productCount: mockProducts.filter(p => !p.allergens?.includes('milk')).length },
    { id: 4, name: "Nut Free", icon: "🚫", productCount: mockProducts.filter(p => !p.allergens?.includes('nut') && !p.allergens?.includes('peanut')).length }
  ]
  
  console.log(`Mock data loaded successfully with ${mockProducts.length} allergen-safe products`)
}

const formatCalories = (calories) => {
  return `${calories} cal`
}

const formatNutrition = (protein, fat, carbs) => {
  return `P: ${protein}g | F: ${fat}g | C: ${carbs}g`
}

const viewProduct = (productId) => {
  router.push(`/product/${productId}`)
}

const viewCategory = (category) => {
  // Navigate to search with category filter
  router.push({
    path: '/search',
    query: { category: category.name.toLowerCase().replace(' ', '_') }
  })
}

onMounted(() => {
  loadRecommendations()
})
</script>

<style scoped>
.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-subtitle {
  color: var(--color-text-light);
  margin-top: 0.5rem;
}

/* Loading State */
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

/* Featured Product */
.featured-card {
  position: relative;
  background: var(--color-background-soft);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  margin-bottom: 2rem;
}

.featured-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: var(--color-accent);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 600;
  z-index: 1;
}

.featured-content {
  padding: 1.5rem;
}

.featured-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.featured-description {
  color: var(--color-text-light);
  margin-bottom: 1rem;
}

.featured-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.calories {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-accent);
}

.protein {
  font-size: 0.875rem;
  color: var(--color-text-light);
}

.featured-btn {
  width: 100%;
}

/* Products Grid */
.products-section {
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--color-text);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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
  padding: 1rem;
}

.product-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: var(--color-text);
}

.product-serving {
  font-size: 0.875rem;
  color: var(--color-text-light);
  margin-bottom: 0.5rem;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.product-calories {
  font-weight: 600;
  color: var(--color-accent);
}

.product-nutrition {
  font-size: 0.75rem;
  color: var(--color-text-light);
}

.allergens {
  margin-top: 0.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.allergen-tag {
  display: inline-block;
  background: #fee2e2;
  color: #dc2626;
  padding: 0.125rem 0.375rem;
  border-radius: var(--radius);
  font-size: 0.625rem;
  font-weight: 500;
}

.product-price {
  font-weight: 600;
  color: var(--color-accent);
}

.product-rating {
  font-size: 0.875rem;
  color: var(--color-text-light);
}

.recommendation-reason {
  margin-top: 0.5rem;
}

.reason-tag {
  display: inline-block;
  background: var(--color-background-mute);
  color: var(--color-text-light);
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius);
  font-size: 0.75rem;
}

/* Categories */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.category-card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
  cursor: pointer;
}

.category-card:hover {
  background: var(--color-background-mute);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.category-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.category-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: var(--color-text);
}

.category-count {
  font-size: 0.875rem;
  color: var(--color-text-light);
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

/* Responsive Design */
@media (max-width: 768px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .featured-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>

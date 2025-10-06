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
        <img :src="featuredProduct.image" :alt="featuredProduct.name" class="featured-image">
        <div class="featured-content">
          <h3 class="featured-title">{{ featuredProduct.name }}</h3>
          <p class="featured-description">{{ featuredProduct.description }}</p>
          <div class="featured-meta">
            <span class="price">{{ formatPrice(featuredProduct.price) }}</span>
            <span class="rating">⭐ {{ featuredProduct.rating }}</span>
          </div>
          <button class="btn btn-primary featured-btn">View Product</button>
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
            <img :src="product.image" :alt="product.name" class="product-image">
            <div class="product-content">
              <h3 class="product-title">{{ product.name }}</h3>
              <p class="product-brand">{{ product.brand }}</p>
              <div class="product-meta">
                <span class="product-price">{{ formatPrice(product.price) }}</span>
                <span class="product-rating">⭐ {{ product.rating }}</span>
              </div>
              <div class="recommendation-reason">
                <span class="reason-tag">{{ product.recommendationReason }}</span>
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

const router = useRouter()
const loading = ref(true)
const featuredProduct = ref(null)
const recommendedProducts = ref([])
const suggestedCategories = ref([])

// Mock data - replace with Supabase/SQL queries later
const mockFeaturedProduct = {
  id: 1,
  name: "Organic Almond Milk",
  description: "Based on your preference for organic dairy alternatives",
  price: 4.99,
  rating: 4.8,
  image: "https://via.placeholder.com/400x300?text=Almond+Milk"
}

const mockRecommendedProducts = [
  {
    id: 2,
    name: "Gluten-Free Bread",
    brand: "Nature's Own",
    price: 5.49,
    rating: 4.6,
    image: "https://via.placeholder.com/300x200?text=Bread",
    recommendationReason: "Gluten-free preference"
  },
  {
    id: 3,
    name: "Organic Quinoa",
    brand: "Ancient Harvest",
    price: 7.99,
    rating: 4.7,
    image: "https://via.placeholder.com/300x200?text=Quinoa",
    recommendationReason: "Healthy grains"
  },
  {
    id: 4,
    name: "Plant-Based Protein",
    brand: "Garden of Life",
    price: 29.99,
    rating: 4.5,
    image: "https://via.placeholder.com/300x200?text=Protein",
    recommendationReason: "Fitness goals"
  },
  {
    id: 5,
    name: "Coconut Water",
    brand: "Vita Coco",
    price: 3.99,
    rating: 4.4,
    image: "https://via.placeholder.com/300x200?text=Coconut+Water",
    recommendationReason: "Hydration preference"
  }
]

const mockCategories = [
  { id: 1, name: "Organic Foods", icon: "🌱", productCount: 156 },
  { id: 2, name: "Gluten-Free", icon: "🌾", productCount: 89 },
  { id: 3, name: "Fitness & Health", icon: "💪", productCount: 234 },
  { id: 4, name: "Dairy Alternatives", icon: "🥛", productCount: 67 }
]

// Simulate API call - replace with actual Supabase queries
const loadRecommendations = async () => {
  loading.value = true
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // In real implementation, this would be:
  // const { data: featured } = await supabase.from('recommendations').select('*').eq('featured', true).single()
  // const { data: products } = await supabase.from('recommendations').select('*').eq('user_id', currentUser.id)
  
  featuredProduct.value = mockFeaturedProduct
  recommendedProducts.value = mockRecommendedProducts
  suggestedCategories.value = mockCategories
  
  loading.value = false
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

const viewProduct = (productId) => {
  router.push(`/product/${productId}`)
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
  left: 1rem;
  background: var(--color-accent);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 600;
  z-index: 1;
}

.featured-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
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

.price {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-accent);
}

.rating {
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

.product-image {
  width: 100%;
  height: 150px;
  object-fit: cover;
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

.product-brand {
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
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
  cursor: pointer;
}

.category-card:hover {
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

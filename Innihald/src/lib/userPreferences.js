// Simple utility to get user preferences
export function getUserPreferences() {
  try {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      const profile = JSON.parse(savedProfile)
      return {
        avoided_allergens: profile.avoided_allergens || [],
        diet_preferences: profile.diet_preferences || []
      }
    }
  } catch (error) {
    console.error('Error loading user preferences:', error)
  }
  
  return {
    avoided_allergens: [],
    diet_preferences: []
  }
}

// Check if product has allergens user wants to avoid
export function isProductSafe(product, userAllergens = []) {
  if (!product.allergens || !userAllergens.length) return true
  return !product.allergens.some(allergen => userAllergens.includes(allergen))
}

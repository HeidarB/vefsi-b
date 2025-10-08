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
  
  // Handle different allergen formats and variations
  const productAllergens = Array.isArray(product.allergens) 
    ? product.allergens.map(a => a.toLowerCase().trim())
    : [product.allergens.toLowerCase().trim()]
  
  const userAvoidedAllergens = userAllergens.map(a => a.toLowerCase().trim())
  
  // Check for exact matches and common variations
  return !productAllergens.some(productAllergen => {
    return userAvoidedAllergens.some(avoidedAllergen => {
      // Exact match
      if (productAllergen === avoidedAllergen) return true
      
      // Handle common variations
      const variations = {
        'milk': ['dairy', 'lactose', 'milk'],
        'peanut': ['peanuts', 'peanut'],
        'nut': ['nuts', 'tree nuts', 'nut'],
        'egg': ['eggs', 'egg'],
        'gluten': ['wheat', 'gluten'],
        'soy': ['soya', 'soy'],
        'fish': ['fish'],
        'shellfish': ['shellfish', 'crustacean', 'mollusc']
      }
      
      const avoidedVariations = variations[avoidedAllergen] || [avoidedAllergen]
      return avoidedVariations.includes(productAllergen)
    })
  })
}

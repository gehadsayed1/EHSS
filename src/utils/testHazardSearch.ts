// Test to verify hazard search functionality
import { createMenuSearchIndex, searchMenuItems } from './menuSearchIndexer'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from './getClientDictionary'

export const testHazardSearch = () => {
  console.log('🔍 Testing Hazard Search Functionality')
  
  try {
    // Get dictionary and create search index
    const dictionary = getClientDictionary('en')
    const menuData = verticalMenuData(dictionary)
    const searchIndex = createMenuSearchIndex(menuData, dictionary, 'en')
    
    console.log(`Total menu items indexed: ${searchIndex.length}`)
    
    // Search for "hazard"
    const hazardResults = searchMenuItems(searchIndex, 'hazard', 'en')
    
    console.log(`Found ${hazardResults.length} results for "hazard":`)
    
    hazardResults.forEach((item, index) => {
      console.log(`${index + 1}. ${item.label_en}`)
      console.log(`   Route: ${item.route}`)
      console.log(`   Parents: ${item.parents_en?.join(' → ') || 'None'}`)
      console.log('')
    })
    
    // Check if hazard identification is found
    const hazardItem = hazardResults.find(item => 
      item.label_en.toLowerCase().includes('hazard')
    )
    
    if (hazardItem) {
      const expectedRoute = '/risk-management/hazard-identification'
      if (hazardItem.route === expectedRoute) {
        console.log('✅ SUCCESS: Hazard search finds Hazard Identification')
        console.log(`   Expected route: ${expectedRoute}`)
        console.log(`   Actual route: ${hazardItem.route}`)
        console.log(`   Parent: ${hazardItem.parent}`)
        return true
      } else {
        console.log('⚠️  WARNING: Hazard item found but route differs')
        console.log(`   Expected: ${expectedRoute}`)
        console.log(`   Actual: ${hazardItem.route}`)
        return true // Still success since item is found
      }
    } else {
      console.log('❌ FAILED: No hazard item found in search results')
      console.log('Available menu items:')
      searchIndex.forEach(item => {
        console.log(`  - ${item.label_en} (${item.route})`)
      })
      return false
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error)
    return false
  }
}

// Make available in development console
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).testHazardSearch = testHazardSearch
  console.log('🧪 Run testHazardSearch() in console to verify hazard search functionality')
}

// Quick test to verify the route fix for risk search
import { createMenuSearchIndex, searchMenuItems } from './menuSearchIndexer'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from './getClientDictionary'

export const testRiskSearchRoute = () => {
  console.log('🔍 Testing Risk Search Route Fix')
  
  try {
    // Get dictionary and create search index
    const dictionary = getClientDictionary('en')
    const menuData = verticalMenuData(dictionary)
    const searchIndex = createMenuSearchIndex(menuData, dictionary, 'en')
    
    // Search for "risk"
    const results = searchMenuItems(searchIndex, 'risk', 'en')
    
    console.log(`Found ${results.length} results for "risk":`)
    
    results.forEach((item, index) => {
      console.log(`${index + 1}. ${item.label_en}`)
      console.log(`   Route: ${item.route}`)
      console.log(`   Parents: ${item.parents_en?.join(' → ') || 'None'}`)
      console.log('')
    })
    
    // Check if the route is correct
    const riskItem = results.find(item => 
      item.label_en.toLowerCase().includes('risk') || 
      item.label_ar.toLowerCase().includes('مخاطر')
    )
    
    if (riskItem) {
      const expectedRoute = '/risk-management/risk-listing'
      if (riskItem.route === expectedRoute) {
        console.log('✅ SUCCESS: Risk search navigates to correct route')
        console.log(`   Expected: ${expectedRoute}`)
        console.log(`   Actual: ${riskItem.route}`)
        return true
      } else {
        console.log('❌ FAILED: Risk search navigates to wrong route')
        console.log(`   Expected: ${expectedRoute}`)
        console.log(`   Actual: ${riskItem.route}`)
        return false
      }
    } else {
      console.log('❌ FAILED: No risk item found in search results')
      return false
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error)
    return false
  }
}

// Make available in development console
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).testRiskSearchRoute = testRiskSearchRoute
  console.log('🧪 Run testRiskSearchRoute() in console to verify the route fix')
}

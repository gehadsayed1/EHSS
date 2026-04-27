// Comprehensive test to verify menu synchronization between hardcoded and data-driven menus
import { createMenuSearchIndex, searchMenuItems } from './menuSearchIndexer'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from './getClientDictionary'

export const testMenuSync = () => {
  console.log('🔍 Testing Menu Synchronization')
  console.log('='.repeat(50))
  
  try {
    // Get dictionary and create search index
    const dictionary = getClientDictionary('en')
    const menuData = verticalMenuData(dictionary)
    const searchIndex = createMenuSearchIndex(menuData, dictionary, 'en')
    
    console.log(`✅ Menu data loaded: ${menuData.length} top-level sections`)
    console.log(`✅ Search index created: ${searchIndex.length} searchable items`)
    
    // Test comprehensive search coverage
    const testQueries = [
      // Module 1: Master Data & Compliance Management
      'company', 'safety policy', 'licenses', 'contracts', 'employees', 'roles',
      // Module 2: Operations & Safety  
      'permits', 'inspection', 'audit', 'ehs', 'confined', 'emergency', 'equipment',
      // Module 3: Incidents & Investigation
      'incident', 'corrective', 'dashboard',
      // Module 4: Training & Capacity Building
      'training', 'capacity', 'programs', 'planning', 'attendance', 'certificates', 'evaluation',
      // Module 5: Reports & Analytics
      'reports', 'analytics', 'operational', 'executive', 'kpi',
      // Module 6: Risk Management
      'risk', 'hazard', 'job risk', 'controls', 'statistics',
      // First Aid
      'first aid', 'boxes', 'alerts',
      // Document Library
      'document', 'categories', 'library',
      // General
      'dashboard', 'settings', 'profile'
    ]
    
    console.log('\n🔤 Testing Search Coverage:')
    let totalFound = 0
    let totalQueries = testQueries.length
    
    testQueries.forEach(query => {
      const results = searchMenuItems(searchIndex, query, 'en')
      const found = results.length > 0
      totalFound += found ? 1 : 0
      
      console.log(`${found ? '✅' : '❌'} "${query}": ${results.length} results`)
      
      if (found && results.length > 0) {
        console.log(`   📍 Top result: ${results[0].label_en} → ${results[0].route}`)
      }
    })
    
    const coverage = ((totalFound / totalQueries) * 100).toFixed(1)
    console.log(`\n📊 Search Coverage: ${totalFound}/${totalQueries} (${coverage}%)`)
    
    // Test specific important menu items
    console.log('\n🎯 Testing Critical Menu Items:')
    
    const criticalItems = [
      { query: 'risk register', expectedRoute: '/risk-management/risk-listing' },
      { query: 'hazard identification', expectedRoute: '/risk-management/hazard-identification' },
      { query: 'incident list', expectedRoute: '/incidents' },
      { query: 'work permits', expectedRoute: '/operations-safety/work-permits' },
      { query: 'dashboard', expectedRoute: '/dashboards/analytics' },
      { query: 'first aid', expectedRoute: '/first-aid/dashboard' },
      { query: 'document library', expectedRoute: '/document-library' }
    ]
    
    let criticalPassed = 0
    criticalItems.forEach(({ query, expectedRoute }) => {
      const results = searchMenuItems(searchIndex, query, 'en')
      const found = results.find(item => item.route === expectedRoute)
      
      if (found) {
        console.log(`✅ "${query}" → ${found.route}`)
        criticalPassed++
      } else {
        console.log(`❌ "${query}" → Expected: ${expectedRoute}, Found: ${results.length ? results[0].route : 'Nothing'}`)
      }
    })
    
    const criticalScore = ((criticalPassed / criticalItems.length) * 100).toFixed(1)
    console.log(`\n🎯 Critical Items: ${criticalPassed}/${criticalItems.length} (${criticalScore}%)`)
    
    // Test route validation
    console.log('\n🧭 Testing Route Validation:')
    let invalidRoutes = 0
    
    searchIndex.forEach(item => {
      if (!item.route || typeof item.route !== 'string' || !item.route.startsWith('/')) {
        console.log(`❌ Invalid route: ${item.label_en} → ${item.route}`)
        invalidRoutes++
      }
    })
    
    if (invalidRoutes === 0) {
      console.log('✅ All routes are valid')
    } else {
      console.log(`❌ ${invalidRoutes} invalid routes found`)
    }
    
    // Test parent hierarchy
    console.log('\n🌳 Testing Parent Hierarchy:')
    let itemsWithParents = 0
    
    searchIndex.forEach(item => {
      if (item.parents_en && item.parents_en.length > 0) {
        itemsWithParents++
      }
    })
    
    console.log(`✅ ${itemsWithParents}/${searchIndex.length} items have parent hierarchy`)
    
    // Final assessment
    const overallScore = (
      (parseFloat(coverage) * 0.4) + 
      (parseFloat(criticalScore) * 0.4) + 
      (invalidRoutes === 0 ? 20 : 0)
    ).toFixed(1)
    
    const numericScore = parseFloat(overallScore)
    
    console.log('\n' + '='.repeat(50))
    console.log(`🏆 Overall Menu Sync Score: ${overallScore}%`)
    
    if (numericScore >= 90) {
      console.log('🎉 EXCELLENT: Menu synchronization is nearly perfect!')
    } else if (numericScore >= 75) {
      console.log('✅ GOOD: Menu synchronization is working well with minor issues.')
    } else if (numericScore >= 60) {
      console.log('⚠️  FAIR: Menu synchronization needs some improvements.')
    } else {
      console.log('❌ POOR: Menu synchronization requires significant work.')
    }
    
    return numericScore >= 75
    
  } catch (error) {
    console.error('❌ Menu sync test failed:', error)
    return false
  }
}

// Test specific menu modules
export const testMenuModules = () => {
  console.log('📦 Testing Individual Menu Modules')
  console.log('-'.repeat(40))
  
  try {
    const dictionary = getClientDictionary('en')
    const menuData = verticalMenuData(dictionary)
    const searchIndex = createMenuSearchIndex(menuData, dictionary, 'en')
    
    const modules = [
      { name: 'Master Data & Compliance', keywords: ['company', 'safety', 'licenses', 'contracts'] },
      { name: 'Operations & Safety', keywords: ['permits', 'inspection', 'audit', 'ehs'] },
      { name: 'Incidents & Investigation', keywords: ['incident', 'corrective', 'dashboard'] },
      { name: 'Training & Capacity Building', keywords: ['training', 'programs', 'certificates'] },
      { name: 'Reports & Analytics', keywords: ['reports', 'analytics', 'operational'] },
      { name: 'Risk Management', keywords: ['risk', 'hazard', 'controls', 'statistics'] },
      { name: 'First Aid', keywords: ['first aid', 'boxes', 'alerts'] },
      { name: 'Document Library', keywords: ['document', 'library', 'categories'] }
    ]
    
    modules.forEach(module => {
      const moduleResults = module.keywords.flatMap(keyword => 
        searchMenuItems(searchIndex, keyword, 'en')
      )
      const uniqueResults = Array.from(new Set(moduleResults.map(r => r.route)))
      
      console.log(`📁 ${module.name}: ${uniqueResults.length} unique items`)
    })
    
  } catch (error) {
    console.error('❌ Module test failed:', error)
  }
}

// Make available in development console
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).testMenuSync = testMenuSync
  (window as any).testMenuModules = testMenuModules
  console.log('🧪 Menu sync tests available:')
  console.log('  - testMenuSync() - Comprehensive menu synchronization test')
  console.log('  - testMenuModules() - Test individual menu modules')
}

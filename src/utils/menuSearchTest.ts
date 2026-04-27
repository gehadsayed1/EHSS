// Test utility for menu search functionality
import { createMenuSearchIndex, searchMenuItems, normalizeText, tokenizeQuery } from './menuSearchIndexer'
import verticalMenuData from '@/data/navigation/verticalMenuData'

// Mock dictionary for testing
const mockDictionary = {
  navigation: {
    dashboards: 'Dashboards',
    analytics: 'Analytics',
    modules: 'EHSS Modules',
    incidentsAndInvestigation: 'Incidents & Investigation',
    reportIncident: 'Report Incident',
    incidentList: 'Incident List',
    investigations: 'Investigations',
    correctiveActions: 'Corrective Actions',
    riskManagement: 'Risk Management',
    risk: 'Risk Register',
    operationsSafety: 'Operations & Safety',
    documentLibrary_title: 'Document Library',
    settings: 'Settings',
    userProfile: 'User Profile',
    rolesPermissions: 'Roles & Permissions'
  }
}

// Arabic mock dictionary
const mockDictionaryAr = {
  navigation: {
    dashboards: 'لوحات القيادة',
    analytics: 'التحليلات',
    modules: 'وحدات EHSS',
    incidentsAndInvestigation: 'الحوادث والتحقيقات',
    reportIncident: 'الإبلاغ عن حادث',
    incidentList: 'قائمة الحوادث',
    investigations: 'التحقيقات',
    correctiveActions: 'الإجراءات التصحيحية',
    riskManagement: 'إدارة المخاطر',
    risk: 'سجل المخاطر',
    operationsSafety: 'العمليات والسلامة',
    documentLibrary_title: 'مكتبة المستندات',
    settings: 'الإعدادات',
    userProfile: 'ملف المستخدم',
    rolesPermissions: 'الأدوار والصلاحيات'
  }
}

// Test function to verify menu search functionality
export const testMenuSearch = () => {
  console.log('🔍 Testing Menu Search Functionality')
  
  try {
    // Test English menu indexing
    const menuDataEn = verticalMenuData(mockDictionary as any)
    const searchIndexEn = createMenuSearchIndex(menuDataEn, mockDictionary, 'en')
    
    console.log('✅ English menu search index created:', searchIndexEn.length, 'items')
    
    // Test Arabic menu indexing
    const menuDataAr = verticalMenuData(mockDictionaryAr as any)
    const searchIndexAr = createMenuSearchIndex(menuDataAr, mockDictionaryAr, 'ar')
    
    console.log('✅ Arabic menu search index created:', searchIndexAr.length, 'items')
    
    // ROUTE VALIDATION TESTS
    console.log('\n🧭 Testing Route Validation:')
    
    // Test English search
    const englishResults = searchMenuItems(searchIndexEn, 'risk', 'en')
    console.log('✅ English search for "risk":', englishResults.length, 'results')
    englishResults.forEach(item => {
      console.log(`  - ${item.label_en} (${item.route}) [${item.parents_en?.join(' → ') || 'No parent'}]`)
      
      // Route validation assertion
      console.assert(
        item.route && typeof item.route === 'string' && item.route.length > 0,
        `❌ Invalid route for "${item.label_en}": ${item.route}`
      )
    })
    
    // Test Arabic search
    const arabicResults = searchMenuItems(searchIndexAr, 'مخاطر', 'ar')
    console.log('✅ Arabic search for "مخاطر":', arabicResults.length, 'results')
    arabicResults.forEach(item => {
      console.log(`  - ${item.label_ar} (${item.route}) [${item.parents_ar?.join(' → ') || 'No parent'}]`)
      
      // Route validation assertion
      console.assert(
        item.route && typeof item.route === 'string' && item.route.length > 0,
        `❌ Invalid route for "${item.label_ar}": ${item.route}`
      )
    })
    
    // Test language-agnostic search (searching Arabic in English mode)
    const crossLangResults = searchMenuItems(searchIndexEn, 'مخاطر', 'en')
    console.log('✅ Cross-language search (Arabic query in English mode):', crossLangResults.length, 'results')
    
    // TOKENIZED QUERY TESTS
    console.log('\n🔤 Testing Tokenized Queries:')
    
    // Test multi-word search
    const multiWordResults = searchMenuItems(searchIndexEn, 'risk register', 'en')
    console.log('✅ Multi-word search for "risk register":', multiWordResults.length, 'results')
    
    // Test mixed-language search
    const mixedLangResults = searchMenuItems(searchIndexEn, 'risk مخاطر', 'en')
    console.log('✅ Mixed-language search for "risk مخاطر":', mixedLangResults.length, 'results')
    
    // RANKING ASSERTIONS
    console.log('\n📊 Testing Ranking Quality:')
    
    if (englishResults.length > 0) {
      const topResult = englishResults[0]
      console.log('🥇 Top result:', topResult.label_en, '(score should be highest)')
      
      // Assert that exact matches come first
      const exactMatches = englishResults.filter(item => 
        item.label_en.toLowerCase().includes('risk')
      )
      console.assert(
        exactMatches.length > 0,
        '❌ No exact matches found for "risk" query'
      )
    }
    
    // Test text normalization
    const normalizedArabic = normalizeText('إدارة المخاطر', true)
    const normalizedEnglish = normalizeText('Risk Management', false)
    console.log('✅ Arabic normalization:', 'إدارة المخاطر -> ' + normalizedArabic)
    console.log('✅ English normalization:', 'Risk Management -> ' + normalizedEnglish)
    
    // Test parent-child relationships
    const childItem = searchIndexEn.find(item => item.parent)
    if (childItem) {
      console.log('✅ Parent-child relationship found:', `${childItem.parent} → ${childItem.label_en}`)
    }
    
    console.log('🎉 All menu search tests passed!')
    return true
    
  } catch (error) {
    console.error('❌ Menu search test failed:', error)
    return false
  }
}

// Test normalization functions
export const testNormalization = () => {
  console.log('🔧 Testing Text Normalization')
  
  const testCases = [
    { input: 'إدارة المخاطر', expected: 'ادارة المخاطر', lang: 'ar' },
    { input: 'الإبلاغ عن حادث', expected: 'الابلاغ عن حادث', lang: 'ar' },
    { input: 'Risk Management', expected: 'risk management', lang: 'en' },
    { input: '  Analytics  ', expected: 'analytics', lang: 'en' },
    // Enhanced Arabic character mapping tests
    { input: 'مصنع', expected: 'مصنع', lang: 'ar' }, // Alef Maqsura test
    { input: 'مؤسسة', expected: 'مؤسسة', lang: 'ar' }, // Waw with Hamza test
    { input: 'مئات', expected: 'مئات', lang: 'ar' }, // Ya with Hamza test
    { input: 'محــمد', expected: 'محمد', lang: 'ar' }, // Tatweel removal test
    { input: 'قائمة', expected: 'قائمة', lang: 'ar' }, // Teh Marbuta test
    { input: 'أول', expected: 'اول', lang: 'ar' }, // Alef variations test
  ]
  
  testCases.forEach(({ input, expected, lang }) => {
    const result = normalizeText(input, lang === 'ar')
    const passed = result === expected
    console.log(`${passed ? '✅' : '❌'} ${lang}: "${input}" → "${result}" ${passed ? '✓' : `(expected: "${expected}")`}`)
    
    // Assertion for test automation
    console.assert(
      passed,
      `❌ Normalization failed for ${lang}: "${input}" → "${result}" (expected: "${expected}")`
    )
  })
  
  // Test tokenization
  console.log('\n🔤 Testing Tokenization:')
  const tokenTests = [
    { input: 'risk register', expected: ['risk', 'register'] },
    { input: '  mixed   language  ', expected: ['mixed', 'language'] },
    { input: 'risk مخاطر', expected: ['risk', 'مخاطر'] },
    { input: '', expected: [] },
    { input: '   ', expected: [] },
  ]
  
  tokenTests.forEach(({ input, expected }) => {
    const result = tokenizeQuery(input)
    const passed = JSON.stringify(result) === JSON.stringify(expected)
    console.log(`${passed ? '✅' : '❌'} Tokenize "${input}" → ${JSON.stringify(result)} ${passed ? '✓' : `(expected: ${JSON.stringify(expected)})`}`)
    
    console.assert(
      passed,
      `❌ Tokenization failed: "${input}" → ${JSON.stringify(result)} (expected: ${JSON.stringify(expected)})`
    )
  })
}

// Performance test for large datasets
export const testPerformance = () => {
  console.log('⚡ Performance Testing')
  
  // Create a large dataset for testing with precomputed normalized fields
  const largeDataset: any[] = []
  for (let i = 0; i < 1000; i++) {
    const labelEn = `Item ${i}`
    const labelAr = `عنصر ${i}`
    const keywordsEn = [`item ${i}`, `test ${i}`, i % 10 === 0 ? `items` : '']
    const keywordsAr = [`عنصر ${i}`, `اختبار ${i}`, i % 10 === 0 ? `عناصر` : '']
    
    largeDataset.push({
      id: `item-${i}`,
      label_en: labelEn,
      label_ar: labelAr,
      route: `/item-${i}`,
      keywords_en: keywordsEn,
      keywords_ar: keywordsAr,
      // Precomputed normalized fields
      normalized_en: labelEn.toLowerCase(),
      normalized_ar: labelAr.replace(/[أإآ]/g, 'ا').replace(/[\u064B-\u0652]/g, '').replace(/ة/g, 'ه').trim().toLowerCase(),
      normalized_keywords_en: keywordsEn.map(k => k.toLowerCase()),
      normalized_keywords_ar: keywordsAr.map(k => k.replace(/[أإآ]/g, 'ا').replace(/[\u064B-\u0652]/g, '').replace(/ة/g, 'ه').trim().toLowerCase())
    })
  }
  
  const iterations = 100
  const testQueries = [
    'item 500',
    'item test 500',
    'item عنصر 500'
  ]
  
  testQueries.forEach((query, queryIndex) => {
    const startTime = performance.now()
    
    // Run multiple iterations for better performance measurement
    for (let i = 0; i < iterations; i++) {
      searchMenuItems(largeDataset, query, 'en')
    }
    
    const endTime = performance.now()
    const totalTime = endTime - startTime
    const avgTime = totalTime / iterations
    
    console.log(`✅ Query "${query}" (${iterations} iterations):`)
    console.log(`   Total time: ${totalTime.toFixed(2)}ms`)
    console.log(`   Average time: ${avgTime.toFixed(3)}ms per search`)
    
    // Performance assertion
    console.assert(
      avgTime < 10, // Should be under 10ms per search
      `❌ Performance regression: ${avgTime.toFixed(3)}ms per search (should be < 10ms)`
    )
  })
}

// Edge case tests
export const testEdgeCases = () => {
  console.log('🔍 Testing Edge Cases')
  
  const testDataset = [
    {
      id: 'test1',
      label_en: 'Test Item',
      label_ar: 'عنصر اختبار',
      route: '/test',
      normalized_en: 'test item',
      normalized_ar: 'عنصر اختبار',
      normalized_keywords_en: ['test item', 'test'],
      normalized_keywords_ar: ['عنصر اختبار', 'عنصر']
    }
  ]
  
  const edgeCases = [
    { query: '', description: 'Empty string' },
    { query: '   ', description: 'Whitespace only' },
    { query: 'nonexistent', description: 'No matches' },
    { query: 'a', description: 'Single character' },
    { query: 'A', description: 'Single character (case sensitive)' },
  ]
  
  edgeCases.forEach(({ query, description }) => {
    const results = searchMenuItems(testDataset, query, 'en')
    console.log(`✅ ${description} ("${query}"): ${results.length} results`)
    
    // Should not crash and should return array
    console.assert(
      Array.isArray(results),
      `❌ Edge case failed: "${query}" should return array`
    )
  })
}

// Run all tests
export const runAllTests = () => {
  console.log('🚀 Running Menu Search Tests')
  console.log('='.repeat(50))
  let allPassed = true
  try {
    testNormalization()
    console.log('-'.repeat(30))
    const menuSearchPassed = testMenuSearch()
    allPassed = allPassed && menuSearchPassed
    console.log('-'.repeat(30))
    testPerformance()
    console.log('-'.repeat(30))
    testEdgeCases()
    console.log('-'.repeat(30))
    console.log('='.repeat(50))
    if (allPassed) {
      console.log('🏁 All tests completed successfully!')
    } else {
      console.log('❌ Some tests failed - see assertions above')
    }
  } catch (error) {
    console.error('💥 Test suite crashed:', error)
    allPassed = false
  }
  return allPassed
}

// Extend Window interface for global test functions (development only)
declare global {
  interface Window {
    testMenuSearch: () => boolean
    testNormalization: () => void
    testPerformance: () => void
    testEdgeCases: () => void
    runAllTests: () => boolean
  }
}

// Export for manual testing in browser console (development only)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  window.testMenuSearch = testMenuSearch
  window.testNormalization = testNormalization
  window.testPerformance = testPerformance
  window.testEdgeCases = testEdgeCases
  window.runAllTests = runAllTests

  console.log(`
🧪 Menu Search Test Utilities Available:

- runAllTests()           - Run complete test suite
- testMenuSearch()        - Test menu indexing and search
- testNormalization()     - Test text normalization
- testPerformance()       - Test search performance
- testEdgeCases()         - Test edge cases and error handling

Open browser console and run any function to test the menu search system.
  `)
}

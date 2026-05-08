/**
 * ARCHITECTURE GUARD - RUNTIME VALIDATION
 * 
 * Prevents architectural violations at runtime
 * Enforces boundaries that TypeScript cannot catch
 */

// Service boundary validation
export const validateServiceBoundary = (
  componentName: string,
  serviceName: string,
  allowedServices: string[]
): boolean => {
  const isAllowed = allowedServices.includes(serviceName)
  
  if (!isAllowed) {
    console.error(`🚨 ARCHITECTURE VIOLATION: ${componentName} cannot use ${serviceName}`)
    console.error(`Allowed services: ${allowedServices.join(', ')}`)
    return false
  }
  
  return true
}

// Event contract validation
export const validateEventContract = (
  eventName: string,
  callback: Function
): boolean => {
  const callbackStr = callback.toString()
  
  // Check for forbidden patterns
  const forbiddenPatterns = [
    /fetchInspections/,
    /setRefreshKey/,
    /setData/,
    /await.*onSuccess/,
    /return.*{/
  ]
  
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(callbackStr)) {
      console.error(`🚨 EVENT CONTRACT VIOLATION: ${eventName} contains forbidden pattern`)
      console.error(`Event callbacks must be pure signals only`)
      return false
    }
  }
  
  return true
}

// Refresh pattern validation
export const validateRefreshPattern = (
  componentName: string,
  refreshLogic: string
): boolean => {
  // Check for forbidden refresh patterns
  const forbiddenPatterns = [
    /setRefreshKey.*Date\.now/,
    /setRefreshKey.*Math\.random/,
    /refreshKey.*global/,
    /setRefreshKey.*refreshKey/
  ]
  
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(refreshLogic)) {
      console.error(`🚨 REFRESH PATTERN VIOLATION: ${componentName} uses unstable refresh pattern`)
      return false
    }
  }
  
  return true
}

// Layer isolation validation
export const validateLayerIsolation = (
  componentName: string,
  imports: string[],
  layer: 'domain' | 'feature' | 'presentation'
): boolean => {
  const domainServices = ['inspection-list.service']
  const featureServices = ['inspection-form.service', 'inspection-details.service']
  const forbiddenImports = {
    domain: [...featureServices],
    feature: domainServices,
    presentation: [...domainServices, ...featureServices]
  }
  
  const violations = imports.filter(imp => 
    forbiddenImports[layer].some(forbidden => imp.includes(forbidden))
  )
  
  if (violations.length > 0) {
    console.error(`🚨 LAYER ISOLATION VIOLATION: ${componentName} (${layer}) imports forbidden services:`)
    violations.forEach(violation => console.error(`  - ${violation}`))
    return false
  }
  
  return true
}

// Development-time guard (only in development)
export const enableArchitectureGuards = () => {
  if (process.env.NODE_ENV === 'development') {
    // Override console methods to add validation
    const originalImport = require
    
    require = function(id: string): any {
      // Validate service imports
      if (id.includes('inspection-') && id.includes('.service')) {
        const stack = new Error().stack
        if (stack) {
          const caller = stack.split('\n')[2]?.trim()
          console.log(`🔍 Service import detected: ${id} from ${caller}`)
        }
      }
      
      return originalImport(id)
    } as NodeJS.Require
  }
}

// Export guard utilities
export const ArchitectureGuard = {
  validateServiceBoundary,
  validateEventContract,
  validateRefreshPattern,
  validateLayerIsolation,
  enableArchitectureGuards
}

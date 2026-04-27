// Type Imports
import type { Locale } from '@configs/i18n'

// Menu Navigation Helper
export class MenuNavigationHelper {
  private static instance: MenuNavigationHelper
  
  private constructor() {}
  
  public static getInstance(): MenuNavigationHelper {
    if (!MenuNavigationHelper.instance) {
      MenuNavigationHelper.instance = new MenuNavigationHelper()
    }
    return MenuNavigationHelper.instance
  }

  // Navigate to menu item and ensure it's visible in the vertical navigation
  public navigateToMenuItem(
    route: string,
    locale: Locale = 'en',
    options: {
      expandParent?: boolean
      highlightItem?: boolean
      scrollIntoView?: boolean
    } = {}
  ): void {
    const { expandParent = true, highlightItem = true, scrollIntoView = true } = options

    // Store navigation state for menu components to react to
    this.storeNavigationState(route, {
      expandParent,
      highlightItem,
      scrollIntoView,
      timestamp: Date.now()
    })

    // Dispatch custom event for menu components to listen to
    window.dispatchEvent(new CustomEvent('menuNavigation', {
      detail: {
        route,
        locale,
        options: { expandParent, highlightItem, scrollIntoView }
      }
    }))
  }

  // Store navigation state in sessionStorage for persistence
  private storeNavigationState(route: string, state: any): void {
    try {
      const key = 'menuNavigationState'
      const existingState = JSON.parse(sessionStorage.getItem(key) || '{}')
      existingState[route] = state
      sessionStorage.setItem(key, JSON.stringify(existingState))
    } catch (error) {
      console.warn('Failed to store navigation state:', error)
    }
  }

  // Get stored navigation state for a route
  public getNavigationState(route: string): any {
    try {
      const key = 'menuNavigationState'
      const existingState = JSON.parse(sessionStorage.getItem(key) || '{}')
      return existingState[route] || null
    } catch (error) {
      console.warn('Failed to get navigation state:', error)
      return null
    }
  }

  // Clear navigation state
  public clearNavigationState(route?: string): void {
    try {
      const key = 'menuNavigationState'
      if (route) {
        const existingState = JSON.parse(sessionStorage.getItem(key) || '{}')
        delete existingState[route]
        sessionStorage.setItem(key, JSON.stringify(existingState))
      } else {
        sessionStorage.removeItem(key)
      }
    } catch (error) {
      console.warn('Failed to clear navigation state:', error)
    }
  }

  // Find menu item path from route
  public findMenuItemPath(
    menuData: any[],
    route: string,
    currentPath: string[] = []
  ): string[] | null {
    for (const item of menuData) {
      const itemPath = [...currentPath, this.getItemId(item)]
      
      if ('href' in item && item.href === route) {
        return itemPath
      }
      
      if ('children' in item && item.children) {
        const childPath = this.findMenuItemPath(item.children, route, itemPath)
        if (childPath) {
          return childPath
        }
      }
    }
    
    return null
  }

  // Get unique identifier for menu item
  private getItemId(item: any): string {
    if (item.id) return item.id
    
    const label = typeof item.label === 'string' ? item.label : 
                  typeof item.label === 'function' ? item.label() : 
                  'unknown'
    
    return label.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '-').toLowerCase()
  }

  // Check if route should be excluded from language prefix
  public shouldExcludeLanguage(route: string): boolean {
    // Add routes that should not have language prefix
    const excludedRoutes = [
      '/front-pages/',
      '/docs/',
      'http://',
      'https://'
    ]
    
    return excludedRoutes.some(excluded => route.includes(excluded))
  }

  // Get localized URL
  public getLocalizedUrl(route: string, locale: Locale): string {
    if (this.shouldExcludeLanguage(route)) {
      return route
    }
    
    // Remove existing locale prefix if present
    const cleanRoute = route.replace(/^\/(en|ar)\//, '/')
    
    // Add new locale prefix
    return `/${locale}${cleanRoute}`
  }
}

// Export singleton instance
export const menuNavigationHelper = MenuNavigationHelper.getInstance()

// Hook for menu components to listen to navigation events
export const useMenuNavigation = () => {
  const handleNavigationEvent = (event: CustomEvent) => {
    const { route, locale, options } = event.detail
    
    // This hook can be used by menu components to:
    // 1. Expand parent menu items
    // 2. Highlight the selected item
    // 3. Scroll the item into view
    // 4. Update active state
    
    console.log('Menu navigation event:', { route, locale, options })
  }

  // Set up event listener
  const setupListener = () => {
    window.addEventListener('menuNavigation', handleNavigationEvent as EventListener)
  }

  // Clean up event listener
  const cleanupListener = () => {
    window.removeEventListener('menuNavigation', handleNavigationEvent as EventListener)
  }

  return {
    setupListener,
    cleanupListener,
    navigateToMenuItem: menuNavigationHelper.navigateToMenuItem.bind(menuNavigationHelper),
    getNavigationState: menuNavigationHelper.getNavigationState.bind(menuNavigationHelper),
    clearNavigationState: menuNavigationHelper.clearNavigationState.bind(menuNavigationHelper)
  }
}

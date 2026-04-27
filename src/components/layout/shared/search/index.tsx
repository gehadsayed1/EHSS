'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// Next Imports
import { useParams, useRouter, usePathname } from 'next/navigation'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'

// Third-party Imports
import classnames from 'classnames'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from 'cmdk'
import { Title, Description } from '@radix-ui/react-dialog'

// Type Imports
import type { Locale } from '@configs/i18n'

// Component Imports
import DefaultSuggestions from './DefaultSuggestions'
import NoResult from './NoResult'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import './styles.css'

// Data Imports
import data from '@/data/searchData'

// Menu Search Imports
import { createMenuSearchIndex, searchMenuItems, type SearchItem } from '@/utils/menuSearchIndexer'
import { menuNavigationHelper } from '@/utils/menuNavigationHelper'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from '@/utils/getClientDictionary'

// Search Sections Imports
import { getLocalizedPopularSearches, getLocalizedModules, type PopularSearchItem, type ModuleItem } from '@/utils/searchSectionsData'

type Item = {
  id: string
  name: string
  url: string
  excludeLang?: boolean
  icon: string
  shortcut?: string
}

type MenuItem = {
  id: string
  name: string
  url: string
  icon?: string
  parent?: string
  isMenuItem: true
}

type Section = {
  title: string
  items: (Item | MenuItem | PopularSearchItem | ModuleItem)[]
  isMenuSection?: boolean
  isPopularSection?: boolean
  isModulesSection?: boolean
}

type SearchItemProps = {
  children: ReactNode
  shortcut?: string
  value: string
  url: string
  currentPath: string
  onSelect?: () => void
  parent?: string
  parents?: string[]
  isMenuItem?: boolean
  isPopularItem?: boolean
  isModuleItem?: boolean
  description?: string
}

// Transform the data to group items by their sections
const transformedData = data.reduce((acc: Section[], item) => {
  const existingSection = acc.find(section => section.title === item.section)

  const newItem: Item = {
    id: item.id,
    name: item.name,
    url: item.url,
    excludeLang: item.excludeLang,
    icon: item.icon,
    shortcut: item.shortcut
  }

  if (existingSection) {
    existingSection.items.push(newItem)
  } else {
    acc.push({ title: item.section, items: [newItem] })
  }

  return acc
}, [])

// SearchItem Component for introduce the shortcut keys
const SearchItem = ({ children, shortcut, value, currentPath, url, onSelect = () => {}, parent, parents, isMenuItem = false, isPopularItem = false, isModuleItem = false, description }: SearchItemProps) => {
  // Build breadcrumb display from full parent hierarchy
  const renderBreadcrumb = () => {
    if (!parents || parents.length === 0) return null
    
    return (
      <div className='menu-parent-display'>
        {parents.map((parentItem, index) => (
          <span key={index} className='flex items-center gap-1'>
            {index > 0 && <i className='ri-arrow-right-s-line menu-path-separator' />}
            <span>{parentItem}</span>
          </span>
        ))}
      </div>
    )
  }

  // Render description for module items
  const renderDescription = () => {
    if (!isModuleItem || !description) return null
    
    return (
      <div className='text-xs text-textDisabled mt-1'>
        {description}
      </div>
    )
  }

  return (
    <CommandItem
      onSelect={onSelect}
      value={value}
      className={classnames({
        'active-searchItem': currentPath === url,
        'popular-search-item': isPopularItem,
        'module-item': isModuleItem
      })}
    >
      <div className='flex flex-col flex-1'>
        <div className='flex items-center gap-2'>
          {children}
          {renderBreadcrumb()}
        </div>
        {renderDescription()}
      </div>
      {shortcut && !isMenuItem && (
        <div cmdk-vercel-shortcuts=''>
          {shortcut.split(' ').map(key => {
            return <kbd key={key}>{key}</kbd>
          })}
        </div>
      )}
    </CommandItem>
  )
}

// Helper function to filter and limit results per section based on the number of sections
const getFilteredResults = (sections: Section[]) => {
  const limit = sections.length > 1 ? 3 : 5

  return sections.map(section => ({
    ...section,
    items: section.items.slice(0, limit)
  }))
}

// Footer component for the search menu
const CommandFooter = ({ dictionary }: { dictionary: any }) => {
  return (
    <div cmdk-footer=''>
      <div className='flex items-center gap-1'>
        <kbd>
          <i className='ri-arrow-up-line text-base' />
        </kbd>
        <kbd>
          <i className='ri-arrow-down-line text-base' />
        </kbd>
        <span>{(dictionary as any).search?.toNavigate || 'to navigate'}</span>
      </div>
      <div className='flex items-center gap-1'>
        <kbd>
          <i className='ri-corner-down-left-line text-base' />
        </kbd>
        <span>{(dictionary as any).search?.toOpen || 'to open'}</span>
      </div>
      <div className='flex items-center gap-1'>
        <kbd>esc</kbd>
        <span>{(dictionary as any).search?.toClose || 'to close'}</span>
      </div>
    </div>
  )
}

const NavSearch = () => {
  // States
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [menuSearchItems, setMenuSearchItems] = useState<SearchItem[]>([])

  // Hooks
  const router = useRouter()
  const pathName = usePathname()
  const { settings } = useSettings()
  const { lang: locale } = useParams()
  const { isBreakpointReached } = useVerticalNav()
  const isAboveMdScreen = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'))

  // Get dictionary for translations
  const dictionary = getClientDictionary(locale as Locale)

  // Helper functions for translations
  const getTranslatedSectionTitle = (title: string): string => {
    const sectionTranslations: Record<string, string> = {
      'Pages': dictionary.search?.pages || 'Pages',
      'Apps': dictionary.search?.apps || 'Apps',
      'Forms & Tables': dictionary.search?.formsAndCharts || 'Forms & Charts',
      'Charts': dictionary.search?.formsAndCharts || 'Forms & Charts',
      'Dashboards': dictionary.search?.popularSearches || 'Popular Searches',
      'Front Pages': dictionary.search?.pages || 'Pages',
      'Others': dictionary.search?.apps || 'Apps',
      'Foundation': dictionary.search?.apps || 'Apps',
      'Components': dictionary.search?.apps || 'Apps',
      'Forms & Tables': dictionary.search?.formsAndCharts || 'Forms & Charts'
    }
    return sectionTranslations[title] || title
  }

  const getTranslatedItemName = (name: string): string => {
    const itemTranslations: Record<string, string> = {
      'User Profile': dictionary.search?.userProfile || 'User Profile',
      'Account Settings': dictionary.search?.accountSettings || 'Account Settings',
      'FAQ': dictionary.search?.faq || 'FAQ',
      'Pricing': dictionary.search?.pricing || 'Pricing',
      'Calendar': dictionary.search?.calendar || 'Calendar',
      'Invoice List': dictionary.search?.invoiceList || 'Invoice List',
      'User List': dictionary.search?.userList || 'User List',
      'Roles': dictionary.search?.rolesPermissions || 'Roles & Permissions',
      'Permissions': dictionary.search?.rolesPermissions || 'Roles & Permissions',
      'Form Layouts': dictionary.search?.formLayouts || 'Form Layouts',
      'Form Validation': dictionary.search?.formValidation || 'Form Validation',
      'Form Wizard': dictionary.search?.formWizard || 'Form Wizard',
      'Apex Charts': dictionary.search?.apexCharts || 'Apex Charts',
      'CRM': dictionary.search?.crm || 'CRM',
      'Analytics Dashboard': dictionary.search?.analytics || 'Analytics',
      'eCommerce Dashboard': dictionary.search?.ecommerce || 'eCommerce'
    }
    return itemTranslations[name] || name
  }

  // Initialize menu search index
  useEffect(() => {
    const initializeMenuSearch = () => {
      try {
        const menuData = verticalMenuData(dictionary)
        const searchIndex = createMenuSearchIndex(menuData, dictionary, locale as Locale)
        setMenuSearchItems(searchIndex)
      } catch (error) {
        console.error('Failed to initialize menu search:', error)
      }
    }

    initializeMenuSearch()
  }, [locale, dictionary])

  // When an item is selected from the search results
  const onSearchItemSelect = (item: Item | MenuItem) => {
    const url = 'isMenuItem' in item ? item.url : item.url
    const excludeLang = 'excludeLang' in item ? item.excludeLang : false
    const isMenuItem = 'isMenuItem' in item && item.isMenuItem
    
    // Validate URL exists
    if (!url || typeof url !== 'string') {
      console.error('❌ Invalid URL for navigation:', { item, url })
      setOpen(false)
      return
    }
    
    // Navigate to the URL
    if (url.startsWith('http')) {
      window.open(url, '_blank')
    } else {
      // Use exact route without reconstruction
      const finalUrl = excludeLang ? url : getLocalizedUrl(url, locale as Locale)
      
      // If it's a menu item, trigger menu navigation helper with exact route
      if (isMenuItem) {
        menuNavigationHelper.navigateToMenuItem(url, locale as Locale, {
          expandParent: true,
          highlightItem: true,
          scrollIntoView: true
        })
      }
      
      console.log('🧭 Navigating to:', finalUrl, '(original route:', url, ')')
      router.push(finalUrl)
    }
    
    setOpen(false)
  }

  // Filter the data based on the search query
  const filteredData = (sections: Section[], query: string) => {
    const searchQuery = query.trim().toLowerCase()

    // If we have menu search items and query is not empty, include menu results
    const menuResults = searchQuery && menuSearchItems.length > 0 
      ? searchMenuItems(menuSearchItems, query, locale as Locale)
      : []

    // Transform menu results to section format
    const menuSection: Section | null = menuResults.length > 0 ? {
      title: locale === 'ar' ? 'القائمة' : 'Menu',
      items: menuResults.map(item => ({
        id: item.id,
        name: locale === 'ar' ? item.label_ar : item.label_en,
        url: item.route || '',
        icon: item.icon,
        parent: item.parent,
        parents: locale === 'ar' ? item.parents_ar : item.parents_en,
        isMenuItem: true as const
      })),
      isMenuSection: true
    } : null

    // Get localized modules
    const modulesData = getLocalizedModules(locale as string)

    // Create Modules section
    const modulesSection: Section = {
      title: locale === 'ar' ? 'الوحدات النمطية' : 'Modules',
      items: modulesData.map(item => ({
        ...item,
        isModuleItem: true as const
      })),
      isModulesSection: true
    }

    // Filter original data with translations
    const originalSections = sections
      .filter(section => {
        const translatedSectionTitle = getTranslatedSectionTitle(section.title)
        const sectionMatches = translatedSectionTitle.toLowerCase().includes(searchQuery) ||
                              section.title.toLowerCase().includes(searchQuery)

        const itemsMatch = section.items.some(
          item => {
            const itemName = 'name' in item ? item.name : ''
            const translatedItemName = getTranslatedItemName(itemName)
            const itemShortcut = 'shortcut' in item ? item.shortcut : ''
            return translatedItemName.toLowerCase().includes(searchQuery) || 
                   itemName.toLowerCase().includes(searchQuery) ||
                   (itemShortcut && itemShortcut.toLowerCase().includes(searchQuery))
          }
        )

        return sectionMatches || itemsMatch
      })
      .map(section => ({
        ...section,
        title: getTranslatedSectionTitle(section.title),
        items: section.items.filter(
          item => {
            const itemName = 'name' in item ? item.name : ''
            const translatedItemName = getTranslatedItemName(itemName)
            const itemShortcut = 'shortcut' in item ? item.shortcut : ''
            const translatedSectionTitle = getTranslatedSectionTitle(section.title)
            return translatedSectionTitle.toLowerCase().includes(searchQuery) ||
                   section.title.toLowerCase().includes(searchQuery) ||
                   translatedItemName.toLowerCase().includes(searchQuery) ||
                   itemName.toLowerCase().includes(searchQuery) ||
                   (itemShortcut && itemShortcut.toLowerCase().includes(searchQuery))
          }
        ).map(item => ({
          ...item,
          name: 'name' in item ? getTranslatedItemName(item.name) : item.name
        }))
      }))

    // Combine all sections - always include Modules, add menu section if there are results
    const allSections = [modulesSection]
    
    if (menuSection) {
      allSections.push(menuSection)
    }
    
    allSections.push(...originalSections)

    return allSections
  }

  const limitedData = getFilteredResults(filteredData(transformedData, searchValue))

  // Toggle the menu when ⌘K is pressed
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(open => !open)
      }
    }

    document.addEventListener('keydown', down)

    return () => document.removeEventListener('keydown', down)
  }, [])

  // Reset the search value when the menu is closed
  useEffect(() => {
    if (!open && searchValue !== '') {
      setSearchValue('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <>
      {isBreakpointReached || settings.layout === 'horizontal' ? (
        <IconButton className='text-textPrimary' onClick={() => setOpen(true)} suppressHydrationWarning>
          <i className='ri-search-line text-textPrimary' />
        </IconButton>
      ) : (
        <div className='flex items-center gap-2 cursor-pointer' onClick={() => setOpen(true)}>
          <IconButton className='text-textPrimary' onClick={() => setOpen(true)} suppressHydrationWarning>
            <i className='ri-search-line text-textPrimary' />
          </IconButton>
          <div className='whitespace-nowrap select-none text-textDisabled'>{(dictionary as any).search?.searchWithShortcut || 'Search ⌘K'}</div>
        </div>
      )}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className='flex items-center justify-between border-be pli-4 plb-3 gap-2'>
          <Title hidden />
          <Description hidden />
          <i className='ri-search-line' />
          <CommandInput value={searchValue} onValueChange={setSearchValue} suppressHydrationWarning />
          <span className='text-textDisabled'>[esc]</span>
          <i className='ri-close-line cursor-pointer' onClick={() => setOpen(false)} />
        </div>
        <CommandList>
          {searchValue ? (
            limitedData.length > 0 ? (
              limitedData.map((section, index) => (
                <CommandGroup key={index} heading={section.title.toUpperCase()} className='text-xs'>
                  {section.items.map((item, index) => {
                    const isMenuItem = 'isMenuItem' in item && item.isMenuItem
                    const isPopularItem = 'isPopularItem' in item && item.isPopularItem
                    const isModuleItem = 'isModuleItem' in item && item.isModuleItem
                    const itemParent = isMenuItem ? (item as any).parent : undefined
                    const itemParents = isMenuItem ? (item as any).parents : undefined
                    const itemDescription = isModuleItem ? (item as any).description : undefined
                    
                    return (
                      <SearchItem
                        shortcut={isMenuItem ? undefined : (item as any).shortcut}
                        key={index}
                        currentPath={pathName}
                        url={getLocalizedUrl(item.url, locale as Locale)}
                        value={`${item.name} ${section.title} ${isMenuItem ? '' : (item as any).shortcut || ''}`}
                        parent={itemParent}
                        parents={itemParents}
                        isMenuItem={isMenuItem}
                        isPopularItem={isPopularItem as boolean}
                        isModuleItem={isModuleItem as boolean}
                        description={itemDescription}
                        onSelect={() => onSearchItemSelect(item)}
                      >
                        {item.icon && (
                          <div className='flex text-xl'>
                            <i className={classnames(item.icon, 'text-xl')} />
                          </div>
                        )}
                        {item.name}
                      </SearchItem>
                    )
                  })}
                </CommandGroup>
              ))
            ) : (
              <CommandEmpty>
                <NoResult searchValue={searchValue} setOpen={setOpen} />
              </CommandEmpty>
            )
          ) : (
            <DefaultSuggestions setOpen={setOpen} />
          )}
        </CommandList>
        {isAboveMdScreen && <CommandFooter dictionary={dictionary} />}
      </CommandDialog>
    </>
  )
}

export default NavSearch

'use client'

import React, { useState } from 'react'

import { CommandGroup, CommandItem } from 'cmdk'
import classnames from 'classnames'

import type { Locale } from '@configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from '@/utils/getClientDictionary'
import { useAppPermission } from '@/hooks/usePermissions'

interface ModuleDropdownProps {
  module: {
    id: string
    name: string
    url: string
    icon: string
    description?: string
  }
  locale: Locale
  currentPath: string
  onSelect: (item: any) => void
}

const ModuleDropdown: React.FC<ModuleDropdownProps> = ({ module, locale, currentPath, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const { hasPermission } = useAppPermission()

  // Get menu items for this module from vertical menu data
  const getModuleMenuItems = () => {
    try {
      const dictionary = getClientDictionary(locale)
      const menuData = verticalMenuData(dictionary)

      // Search across all top-level items for the matching module
      const findModule = (items: any[]): any | null => {
        for (const item of items) {
          const itemName =
            locale === 'ar' ? (item as any).label_ar || (item as any).label : (item as any).label_en || (item as any).label

          if (item.isSection) {
            // Search within section children (Operations & Safety)
            if (item.children) {
              for (const child of item.children) {
                const childName =
                  locale === 'ar'
                    ? (child as any).label_ar || (child as any).label
                    : (child as any).label_en || (child as any).label

                if (childName === module.name) return child
              }
            }

            continue
          }

          // Direct match on top-level items (Company Info, SPI, Documents, etc.)
          if (itemName === module.name) return item
        }

        
return null
      }

      const moduleSection = findModule(menuData)

      if (!moduleSection || !('children' in moduleSection) || !moduleSection.children) {
        return []
      }

      // Return all child pages for this module, filtered by permission
      return moduleSection.children
        .filter((child: any) => !child.permissionKey || hasPermission(child.permissionKey))
        .map((child: any) => ({
        id: child.id || `child-${child.label}`,
        name: locale === 'ar' 
          ? (child.label_ar || child.label) 
          : (child.label_en || child.label),
        url: child.href,
        icon: child.icon,
        isSubItem: false
      }))
    } catch (error) {
      console.error('Error getting module menu items:', error)
      
return []
    }
  }

  const menuItems = getModuleMenuItems()

  return (
    <>
      {/* Module as Menu */}
      <CommandItem
        value={`${module.name} ${module.description || ''}`}
        onSelect={() => {
          onSelect(module)
          setIsExpanded(!isExpanded)
        }}
      >
        <div className="flex items-center gap-2">
          {module.icon && (
            <div className="flex text-xl">
              <i className={classnames(module.icon, 'text-xl')} />
            </div>
          )}
          <span>{module.name}</span>
          <i className={`ri-arrow-${isExpanded ? 'up' : 'down'}-s-line text-xs ml-auto`} />
        </div>
        {module.description && (
          <div className="text-xs text-textDisabled mt-1">
            {module.description}
          </div>
        )}
      </CommandItem>

      {/* Module Submenu Items */}
      {isExpanded && menuItems.length > 0 && (
        <div className="module-submenu-items">
          {menuItems.map((item: any, index: number) => (
            <CommandItem
              key={item.id}
              value={`${item.name} ${item.parentName || ''}`}
              onSelect={() => onSelect(item)}
              className={classnames(
                'module-submenu-item',
                { 'active-searchItem': currentPath === getLocalizedUrl(item.url, locale) }
              )}
            >
              <div className="flex items-center gap-2">
                {item.icon && (
                  <div className="flex text-base">
                    <i className={classnames(item.icon, 'text-base')} />
                  </div>
                )}
                <span>{item.name}</span>
              </div>
            </CommandItem>
          ))}
        </div>
      )}
    </>
  )
}

export default ModuleDropdown

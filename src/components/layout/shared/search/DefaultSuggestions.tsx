'use client'

import React from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import classnames from 'classnames'
import { i18n, type Locale } from '@configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from '@/utils/getClientDictionary'
import { useAppPermission } from '@/hooks/usePermissions'

type SuggestionItem = {
  label: string
  href: string
  icon?: string
}

type SuggestionSection = {
  sectionLabel: string
  items: SuggestionItem[]
}

type MenuNode = {
  label: string
  label_en?: string
  label_ar?: string
  href?: string
  icon?: string
  children?: MenuNode[]
  permissionKey?: string
  [key: string]: any
}

type ModuleItem = {
  id: string
  name: string
  icon?: string
  pages: SuggestionItem[]
}

// ✅ Safe helper for mixed dictionary values
const getNavLabel = (value: unknown, fallback: string): string => {
  return typeof value === 'string' ? value : fallback
}

/** Recursively extract every leaf node that has an href */
const extractLeafPages = (nodes: any[], locale: Locale, hasPermission: (permissionName: string) => boolean): SuggestionItem[] => {
  const results: SuggestionItem[] = []

  const walk = (list: any[]) => {
    for (const node of list) {
      if (node.permissionKey && !hasPermission(node.permissionKey)) continue

      if (node.href) {
        results.push({
          label: locale === 'ar' ? (node.label_ar ?? String(node.label)) : (node.label_en ?? String(node.label)),
          href: node.href,
          icon: node.icon
        })
      }

      if (node.children && node.children.length > 0) {
        walk(node.children)
      }
    }
  }

  walk(nodes)
  return results
}

const DefaultSuggestions = ({ setOpen }: { setOpen: (value: boolean) => void }): React.JSX.Element => {
  const { lang } = useParams()
  const locale = (lang as Locale) ?? i18n.defaultLocale

  const [expandedModules, setExpandedModules] = React.useState<Set<string>>(new Set())

  // Get dictionary for translations - reactive to locale changes
  const dictionary = React.useMemo(() => getClientDictionary(locale), [locale]) as any
  const { hasPermission } = useAppPermission()

  // ✅ Unified Materio-style item class
  const itemClass =
    'flex items-center gap-2 px-2 py-1.5 rounded-md text-[15px] leading-[1.4667] cursor-pointer text-textPrimary hover:bg-actionHover focus-visible:bg-actionHover focus-visible:outline-none transition-colors'

  // ==============================
  // Build menu data once
  // ==============================
  const menu = React.useMemo(() => {
    try {
      return verticalMenuData(dictionary)
    } catch {
      return []
    }
  }, [dictionary])

  // ==============================
  // Extract modules safely (with recursive leaf pages)
  // ==============================
  const modulesData = React.useMemo<ModuleItem[]>(() => {
    try {
      const ehssLabel = getNavLabel(dictionary.navigation?.modules, 'EHSS Modules')
      const adminLabel = getNavLabel(dictionary.navigation?.admin_title, 'Admin & Monitoring')
      const sections: any[] = []

      const ehssSection = menu.find((s: any) => s.label === ehssLabel)
      if (ehssSection && 'children' in ehssSection) {
        sections.push(...(ehssSection.children ?? []))
      }

      const adminSection = menu.find((s: any) => s.label === adminLabel)
      if (adminSection && 'children' in adminSection) {
        const sec = adminSection as MenuNode
        sections.push({
          id: 'admin-monitoring',
          label: sec.label,
          label_en: sec.label_en,
          label_ar: sec.label_ar,
          icon: 'ri-shield-keyhole-line',
          children: adminSection.children
        })
      }

      return sections.map((mod: any) => {
        const module = mod as MenuNode

        return {
          id: (module as any).id ?? `module-${module.label}`,
          name: locale === 'ar' ? (module.label_ar ?? module.label) : (module.label_en ?? module.label),
          icon: module.icon,
          pages: extractLeafPages(module.children ?? [], locale, hasPermission)
        }
      })
    } catch (error) {
      console.error('Modules parsing error:', error)
      return []
    }
  }, [locale, dictionary, hasPermission, menu])

  const toggleModule = (id: string): void => {
    setExpandedModules(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // ==============================
  // Build default sections from REAL menu items
  // ==============================
  const defaultSections: SuggestionSection[] = React.useMemo(() => {
    // Gather every leaf page in the entire menu
    const allPages = extractLeafPages(menu, locale, hasPermission)

    // Helper: pick pages whose href starts with a given prefix
    const pick = (prefixes: string[], limit = 4) =>
      allPages
        .filter(p => prefixes.some(pre => p.href.startsWith(pre)))
        .slice(0, limit)

    const sections: SuggestionSection[] = [
      {
        sectionLabel: dictionary.shared?.search?.popularSearches || 'Popular Searches',
        items:
          pick(['/dashboards/landing', '/risk-management/risk-listing', '/incidents', '/training/'], 4).length > 0
            ? pick(['/dashboards/landing', '/risk-management/risk-listing', '/incidents', '/training/'], 4)
            : allPages.slice(0, 4)
      },
      {
        sectionLabel: dictionary.shared?.search?.apps || 'Apps',
        items: pick(
          [
            '/operations-safety/',
            '/reports/',
            '/first-aid/',
            '/document-library',
            '/lookups',
            '/audit-logs/',
            '/niosh'
          ],
          4
        )
      },
      {
        sectionLabel: dictionary.shared?.search?.pages || 'Pages',
        items: pick(
          [
            '/pages/user-profile',
            '/apps/roles',
            '/master-data-compliance-management/company-info',
            '/master-data-compliance-management/safety-policy',
            '/master-data-compliance-management/safety-structure'
          ],
          4
        )
      },
      {
        sectionLabel: dictionary.shared?.search?.formsAndCharts || 'Forms & Charts',
        items: pick(
          [
            '/master-data-compliance-management/licenses',
            '/master-data-compliance-management/contracts',
            '/master-data-compliance-management/external-entities',
            '/master-data-compliance-management/employees',
            '/master-data-compliance-management/departments-sites',
            '/master-data-compliance-management/users-permissions'
          ],
          4
        )
      }
    ]

    // Filter out empty sections
    return sections.filter(s => s.items.length > 0)
  }, [dictionary, locale, hasPermission, menu])

  // ==============================
  // Modules Section (styled same)
  // ==============================
  const moduleSection: SuggestionSection = React.useMemo(
    () => ({
      sectionLabel: dictionary.shared?.search?.modules || 'Modules',
      items: modulesData.map(m => ({
        label: m.name,
        href: '#',
        icon: m.icon
      }))
    }),
    [dictionary, modulesData, locale]
  )

  const sections: SuggestionSection[] = React.useMemo(() => {
    const out: SuggestionSection[] = []

    if (defaultSections.length > 0) out.push(defaultSections[0])
    out.push(moduleSection)

    return out
  }, [defaultSections, moduleSection])

  // ==============================
  // Render
  // ==============================
  return (
    <div key={`search-suggestions-${locale}`} className='ds-suggestions-grid overflow-y-auto bs-full'>
      {sections.map((section, idx) => (
        <div key={idx} className='ds-section'>
          <p className='ds-section-label'>{section.sectionLabel}</p>

          <ul className='flex flex-col gap-1'>
            {section.items.map((item, i) => {
              const module = modulesData.find(m => m.name === item.label)
              const isExpanded = module ? expandedModules.has(module.id) : false

              return (
                <li key={i} className='flex flex-col'>
                  {module ? (
                    <>
                      {/* Module item */}
                      <div
                        role='button'
                        tabIndex={0}
                        onClick={() => toggleModule(module.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') toggleModule(module.id)
                        }}
                        className={classnames(itemClass, 'ds-module-row justify-between', {
                          'ds-module-row--expanded': isExpanded
                        })}
                      >
                        <div className='flex items-center gap-2 overflow-hidden'>
                          {item.icon && (
                            <span className='ds-module-icon-wrap'>
                              <i className={classnames(item.icon, 'text-xl')} />
                            </span>
                          )}
                          <span className='truncate font-medium'>{item.label}</span>
                        </div>

                        <i
                          className={classnames(
                            'ds-chevron',
                            isExpanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'
                          )}
                        />
                      </div>

                      {/* Submenu */}
                      {isExpanded && (
                        <ul className='ds-submenu'>
                          {module.pages.map((page, pIdx) => (
                            <li key={pIdx}>
                              <Link
                                href={getLocalizedUrl(page.href, locale)}
                                className={classnames(itemClass, 'ds-subpage text-sm')}
                                onClick={() => setOpen(false)}
                              >
                                {page.icon && <i className={classnames(page.icon, 'text-base ds-subpage-icon')} />}
                                <span className='truncate'>{page.label}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={getLocalizedUrl(item.href, locale)}
                      className={classnames(itemClass, 'ds-regular-item')}
                      onClick={() => setOpen(false)}
                    >
                      {item.icon && (
                        <span className='ds-item-icon-wrap'>
                          <i className={classnames(item.icon, 'text-xl')} />
                        </span>
                      )}
                      <span className='truncate'>{item.label}</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default DefaultSuggestions

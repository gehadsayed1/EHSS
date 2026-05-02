'use client'

import React from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import classnames from 'classnames'
import type { Locale } from '@configs/i18n'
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

type ModulePage = {
  label: string
  href: string
  icon?: string
}

type ModuleItem = {
  id: string
  name: string
  icon?: string
  pages: ModulePage[]
}

// ✅ Safe helper for mixed dictionary values
const getNavLabel = (value: unknown, fallback: string): string => {
  return typeof value === 'string' ? value : fallback
}

const DefaultSuggestions = ({ setOpen }: { setOpen: (value: boolean) => void }): React.JSX.Element => {
  const { lang } = useParams()
  const locale = lang as Locale

  const [expandedModules, setExpandedModules] = React.useState<Set<string>>(new Set())

  // Get dictionary for translations - reactive to locale changes
  const dictionary = React.useMemo(() => getClientDictionary(locale), [locale]) as any
  const { hasPermission } = useAppPermission()

  // ✅ Unified Materio-style item class
  const itemClass =
    'flex items-center gap-2 px-2 py-1.5 rounded-md text-[15px] leading-[1.4667] cursor-pointer text-textPrimary hover:bg-actionHover focus-visible:bg-actionHover focus-visible:outline-none transition-colors'

  // ==============================
  // Extract modules safely
  // ==============================
  const modulesData = React.useMemo<ModuleItem[]>(() => {
    try {
      const menu = verticalMenuData(dictionary)

      const modulesLabel = getNavLabel(dictionary.navigation?.modules, 'EHSS Modules')

      const section = menu.find(s => s.label === modulesLabel)

      if (!section || !('children' in section)) return []

      return (section.children ?? []).map(mod => {
        const module = mod as {
          id?: string
          label: string
          label_en?: string
          label_ar?: string
          icon?: string
          children?: unknown[]
        }

        return {
          id: module.id ?? `module-${module.label}`,
          name: locale === 'ar' ? (module.label_ar ?? module.label) : (module.label_en ?? module.label),
          icon: module.icon,
          pages: (module.children ?? []).filter((child: any) => !child.permissionKey || hasPermission(child.permissionKey)).map(child => {
            const c = child as {
              label: string
              label_en?: string
              label_ar?: string
              href: string
              icon?: string
            }

            return {
              label: locale === 'ar' ? (c.label_ar ?? c.label) : (c.label_en ?? c.label),
              href: c.href,
              icon: c.icon
            }
          })
        }
      })
    } catch (error) {
      console.error('Modules parsing error:', error)
      return []
    }
  }, [locale, dictionary, hasPermission])

  const toggleModule = (id: string): void => {
    setExpandedModules(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // ==============================
  // Default Sections - Localized (reactive to locale changes)
  // ==============================
  const defaultSections: SuggestionSection[] = React.useMemo(() => {
    const sections = [
      {
        sectionLabel: dictionary.shared?.search?.popularSearches || 'Popular Searches',
        items: [
          {
            label: dictionary.shared?.search?.analytics || 'Analytics',
            href: '/dashboards/analytics',
            icon: 'ri-bar-chart-line'
          },
          {
            label: dictionary.shared?.search?.ecommerce || 'eCommerce',
            href: '/dashboards/ecommerce',
            icon: 'ri-shopping-bag-3-line'
          },
          {
            label: dictionary.shared?.search?.userList || 'User List',
            href: '/apps/user/list',
            icon: 'ri-file-user-line'
          }
        ]
      },
      {
        sectionLabel: dictionary.shared?.search?.apps || 'Apps',
        items: [
          {
            label: dictionary.shared?.search?.calendar || 'Calendar',
            href: '/apps/calendar',
            icon: 'ri-calendar-line'
          },
          {
            label: dictionary.shared?.search?.invoiceList || 'Invoice List',
            href: '/apps/invoice/list',
            icon: 'ri-file-list-3-line'
          },
          {
            label: dictionary.shared?.search?.userList || 'User List',
            href: '/apps/user/list',
            icon: 'ri-file-user-line'
          },
          {
            label: dictionary.shared?.search?.rolesPermissions || 'Roles & Permissions',
            href: '/apps/roles',
            icon: 'ri-lock-unlock-line'
          }
        ]
      },
      {
        sectionLabel: dictionary.shared?.search?.pages || 'Pages',
        items: [
          {
            label: dictionary.shared?.search?.userProfile || 'User Profile',
            href: '/pages/user-profile',
            icon: 'ri-user-3-line'
          },
          {
            label: dictionary.shared?.search?.accountSettings || 'Account Settings',
            href: '/pages/account-settings',
            icon: 'ri-settings-4-line'
          },
          {
            label: dictionary.shared?.search?.pricing || 'Pricing',
            href: '/pages/pricing',
            icon: 'ri-money-dollar-circle-line'
          },
          { label: dictionary.shared?.search?.faq || 'FAQ', href: '/pages/faq', icon: 'ri-question-line' }
        ]
      },
      {
        sectionLabel: dictionary.shared?.search?.formsAndCharts || 'Forms & Charts',
        items: [
          {
            label: dictionary.shared?.search?.formLayouts || 'Form Layouts',
            href: '/forms/form-layouts',
            icon: 'ri-file-text-line'
          },
          {
            label: dictionary.shared?.search?.formValidation || 'Form Validation',
            href: '/forms/form-validation',
            icon: 'ri-checkbox-multiple-line'
          },
          {
            label: dictionary.shared?.search?.formWizard || 'Form Wizard',
            href: '/forms/form-wizard',
            icon: 'ri-equalizer-line'
          },
          {
            label: dictionary.shared?.search?.apexCharts || 'Apex Charts',
            href: '/charts/apex-charts',
            icon: 'ri-line-chart-line'
          }
        ]
      }
    ]

    return sections
  }, [dictionary, locale])

  // ==============================
  // Modules Section (styled same) - Localized (reactive to locale changes)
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

  const sections: SuggestionSection[] = React.useMemo(
    () => [defaultSections[0], moduleSection, ...defaultSections.slice(1)],
    [defaultSections, moduleSection]
  )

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

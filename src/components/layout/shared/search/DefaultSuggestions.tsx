'use client'

import React from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import classnames from 'classnames'
import type { Locale } from '@configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { getClientDictionary } from '@/utils/getClientDictionary'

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

const DefaultSuggestions = ({
  setOpen
}: {
  setOpen: (value: boolean) => void
}): React.JSX.Element => {
  const { lang } = useParams()
  const locale = lang as Locale

  const [expandedModules, setExpandedModules] = React.useState<Set<string>>(new Set())

  // ✅ Unified Materio-style item class
  const itemClass =
    'flex items-center gap-2 px-2 py-1.5 rounded-md text-[15px] leading-[1.4667] cursor-pointer text-textPrimary hover:bg-actionHover focus-visible:bg-actionHover focus-visible:outline-none transition-colors'

  // ==============================
  // Extract modules safely
  // ==============================
  const modulesData = React.useMemo<ModuleItem[]>(() => {
    try {
      const dictionary = getClientDictionary(locale)
      const menu = verticalMenuData(dictionary)

      const modulesLabel = getNavLabel(
        dictionary.navigation?.modules,
        'EHSS Modules'
      )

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
          name:
            locale === 'ar'
              ? module.label_ar ?? module.label
              : module.label_en ?? module.label,
          icon: module.icon,
          pages:
            (module.children ?? []).map(child => {
              const c = child as {
                label: string
                label_en?: string
                label_ar?: string
                href: string
                icon?: string
              }

              return {
                label:
                  locale === 'ar'
                    ? c.label_ar ?? c.label
                    : c.label_en ?? c.label,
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
  }, [locale])

  const toggleModule = (id: string): void => {
    setExpandedModules(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // ==============================
  // Default Sections
  // ==============================
 const defaultSections: SuggestionSection[] = [
  {
    sectionLabel: 'Popular Searches',
    items: [
      { label: 'Analytics', href: '/dashboards/analytics', icon: 'ri-bar-chart-line' },
      { label: 'CRM', href: '/dashboards/crm', icon: 'ri-pie-chart-2-line' },
      { label: 'eCommerce', href: '/dashboards/ecommerce', icon: 'ri-shopping-bag-3-line' },
      { label: 'User List', href: '/apps/user/list', icon: 'ri-file-user-line' }
    ]
  },
  {
    sectionLabel: 'Apps',
    items: [
      { label: 'Calendar', href: '/apps/calendar', icon: 'ri-calendar-line' },
      { label: 'Invoice List', href: '/apps/invoice/list', icon: 'ri-file-list-3-line' },
      { label: 'User List', href: '/apps/user/list', icon: 'ri-file-user-line' },
      { label: 'Roles & Permissions', href: '/apps/roles', icon: 'ri-lock-unlock-line' }
    ]
  },
  {
    sectionLabel: 'Pages',
    items: [
      { label: 'User Profile', href: '/pages/user-profile', icon: 'ri-user-3-line' },
      { label: 'Account Settings', href: '/pages/account-settings', icon: 'ri-settings-4-line' },
      { label: 'Pricing', href: '/pages/pricing', icon: 'ri-money-dollar-circle-line' },
      { label: 'FAQ', href: '/pages/faq', icon: 'ri-question-line' }
    ]
  },
  {
    sectionLabel: 'Forms & Charts',
    items: [
      { label: 'Form Layouts', href: '/forms/form-layouts', icon: 'ri-file-text-line' },
      { label: 'Form Validation', href: '/forms/form-validation', icon: 'ri-checkbox-multiple-line' },
      { label: 'Form Wizard', href: '/forms/form-wizard', icon: 'ri-equalizer-line' },
      { label: 'Apex Charts', href: '/charts/apex-charts', icon: 'ri-line-chart-line' }
    ]
  }
]

  // ==============================
  // Modules Section (styled same)
  // ==============================
  const moduleSection: SuggestionSection = {
    sectionLabel: 'Modules',
    items: modulesData.map(m => ({
      label: m.name,
      href: '#',
      icon: m.icon
    }))
  }

  const sections: SuggestionSection[] = [
    defaultSections[0],
    moduleSection,
    ...defaultSections.slice(1)
  ]

  // ==============================
  // Render
  // ==============================
  return (
    <div className='flex grow flex-wrap gap-x-[48px] gap-y-8 plb-14 pli-16 overflow-y-auto bs-full'>
      {sections.map((section, idx) => (
        <div
          key={idx}
          className='flex flex-col gap-3 basis-full sm:basis-[calc((100%-3rem)/2)]'
        >
          <p className='text-xs uppercase text-textDisabled tracking-[0.8px] px-2'>
            {section.sectionLabel}
          </p>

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
                        className={classnames(itemClass, 'justify-between')}
                      >
                        <div className='flex items-center gap-2 overflow-hidden'>
                          {item.icon && (
                            <i className={classnames(item.icon, 'text-xl')} />
                          )}
                          <span className='truncate'>{item.label}</span>
                        </div>

                        <i
                          className={`ri-arrow-${
                            isExpanded ? 'up' : 'down'
                          }-s-line text-sm`}
                        />
                      </div>

                      {/* Submenu */}
                      {isExpanded && (
                        <ul className='flex flex-col gap-1 mt-1 ml-6'>
                          {module.pages.map((page, pIdx) => (
                            <li key={pIdx}>
                              <Link
                                href={getLocalizedUrl(page.href, locale)}
                                className={classnames(itemClass, 'text-sm')}
                                onClick={() => setOpen(false)}
                              >
                                {page.icon && <i className='text-base' />}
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
                      className={itemClass}
                      onClick={() => setOpen(false)}
                    >
                      {item.icon && (
                        <i className={classnames(item.icon, 'text-xl')} />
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
// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'
import type { Locale } from '@configs/i18n'
import type { ReactNode } from 'react'

// Search Item Type Definition
export type SearchItem = {
  id: string
  label_en: string
  label_ar: string
  route?: string
  parent?: string
  parents_en?: string[]
  parents_ar?: string[]
  keywords_en?: string[]
  keywords_ar?: string[]
  icon?: string
  // Precomputed normalized fields for performance
  normalized_en: string
  normalized_ar: string
  normalized_keywords_en: string[]
  normalized_keywords_ar: string[]
}

// Arabic text normalization helper
const normalizeArabic = (text: string): string => {
  return (
    text
      // Normalize Alef variations
      .replace(/[أإآ]/g, 'ا')
      // Remove diacritics (fatha, damma, kasra, shadda, etc.)
      .replace(/[\u064B-\u0652]/g, '')
      // Normalize Teh Marbuta to Heh
      .replace(/ة/g, 'ه')
      // Normalize Alef Maqsura to Ya
      .replace(/[ى]/g, 'ي')
      // Normalize Waw with Hamza to Waw
      .replace(/[ؤ]/g, 'و')
      // Normalize Ya with Hamza to Ya
      .replace(/[ئ]/g, 'ي')
      // Remove Tatweel (Kashida)
      .replace(/ـ/g, '')
      // Trim and lowercase
      .trim()
      .toLowerCase()
  )
}

// English text normalization helper
const normalizeEnglish = (text: string): string => {
  return text.trim().toLowerCase()
}

// Language-agnostic text normalization
export const normalizeText = (text: string, isArabic: boolean = false): string => {
  if (!text) return ''
  return isArabic ? normalizeArabic(text) : normalizeEnglish(text)
}

// Tokenize query into individual words
export const tokenizeQuery = (query: string): string[] => {
  return query
    .split(/\s+/)
    .map(token => token.trim())
    .filter(Boolean)
}

// Detect if text contains Arabic characters
export const isArabicText = (text: string): boolean => {
  return /[\u0600-\u06FF]/.test(text)
}

// Detect if token is primarily Arabic
export const isArabicToken = (token: string): boolean => {
  const arabicChars = (token.match(/[\u0600-\u06FF]/g) || []).length
  const totalChars = token.replace(/[^\w\u0600-\u06FF]/g, '').length
  return totalChars > 0 && arabicChars / totalChars > 0.5
}

// Extract label text from ReactNode or function
const extractLabelText = (label: any, fallback: string = ''): string => {
  if (typeof label === 'string') return label
  if (typeof label === 'function') {
    try {
      const result = (label as () => string | any)()
      return typeof result === 'string' ? result : fallback
    } catch {
      return fallback
    }
  }
  if (typeof label === 'object' && label !== null) {
    // Handle dictionary objects
    if (label.en || label.ar) {
      return label.en || label.ar || fallback
    }
  }
  return fallback
}

// Generate unique ID for menu items
const generateId = (label: string, parent?: string, index?: number): string => {
  const parts = [parent, label, index].filter(Boolean)
  return parts
    .join('-')
    .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '-')
    .toLowerCase()
}

// Flatten menu tree into searchable array
export const createMenuSearchIndex = (
  menuData: VerticalMenuDataType[],
  dictionary?: any,
  locale: Locale = 'en'
): SearchItem[] => {
  const searchItems: SearchItem[] = []

  const processMenuItem = (
    item: VerticalMenuDataType,
    parentPath: string[] = [],
    parentLabels: { en: string; ar: string }[] = []
  ) => {
    // Extract labels for both languages
    let labelEn = ''
    let labelAr = ''

    if (typeof item.label === 'string') {
      labelEn = item.label
      labelAr = item.label
    } else if (typeof item.label === 'function') {
      // Try to get labels from dictionary function
      try {
        const labelFunction = item.label as () => string | ReactNode
        const labelResult = labelFunction()
        if (typeof labelResult === 'string') {
          labelEn = labelResult
          labelAr = labelResult
        }
      } catch {
        // Fallback to dictionary if available
        if (dictionary && dictionary.navigation) {
          const navKey = (Object.keys(dictionary.navigation) as Array<keyof typeof dictionary.navigation>).find(
            key =>
              dictionary.navigation[key] === item.label ||
              (typeof item.label === 'function' &&
                dictionary.navigation[key] === (item.label as () => string | ReactNode)())
          )
          if (navKey) {
            labelEn = dictionary.navigation[navKey] || navKey
            labelAr = dictionary.navigation[navKey] || navKey
          }
        }
      }
    } else if (dictionary && dictionary.navigation) {
      // Try to find matching key in dictionary
      const navKey = (Object.keys(dictionary.navigation) as Array<keyof typeof dictionary.navigation>).find(
        key => dictionary.navigation[key] === item.label
      )
      if (navKey) {
        labelEn = dictionary.navigation[navKey] || navKey
        labelAr = dictionary.navigation[navKey] || navKey
      }
    }

    // Ensure we have labels
    if (!labelEn) labelEn = extractLabelText(item.label, 'Unknown')
    if (!labelAr) labelAr = labelEn // Fallback to English for Arabic

    const currentLabels = {
      en: labelEn,
      ar: labelAr
    }

    // Generate unique ID
    const itemId = generateId(labelEn, parentPath.join('-'), parentPath.length)

    // Create search item for current menu item if it has a route
    if ('href' in item && item.href) {
      // Validate route exists and is a string
      if (typeof item.href !== 'string' || !item.href.trim()) {
        console.warn('⚠️ Menu item has invalid href:', { label: labelEn, href: item.href })
        return // Skip this item
      }

      // Generate unique ID using route to ensure uniqueness
      const uniqueItemId = generateId(labelEn + item.href, parentPath.join('-'), parentPath.length)

      // Generate keywords
      const keywordsEn = generateKeywords(labelEn, 'en')
      const keywordsAr = generateKeywords(labelAr, 'ar')

      // Precompute normalized fields for performance
      const normalizedEn = normalizeText(labelEn, false)
      const normalizedAr = normalizeText(labelAr, true)
      const normalizedKeywordsEn = keywordsEn.map(k => normalizeText(k, false))
      const normalizedKeywordsAr = keywordsAr.map(k => normalizeText(k, true))

      // Build parent hierarchy
      const parentsEn = parentLabels.map(pl => pl.en)
      const parentsAr = parentLabels.map(pl => pl.ar)

      const searchItem: SearchItem = {
        id: uniqueItemId,
        label_en: labelEn,
        label_ar: labelAr,
        route: item.href, // Use exact href without any modification
        parent: parentLabels.length > 0 ? parentLabels[parentLabels.length - 1][locale] : undefined,
        parents_en: parentsEn,
        parents_ar: parentsAr,
        icon: 'icon' in item ? item.icon : undefined,
        keywords_en: keywordsEn,
        keywords_ar: keywordsAr,
        // Precomputed normalized fields
        normalized_en: normalizedEn,
        normalized_ar: normalizedAr,
        normalized_keywords_en: normalizedKeywordsEn,
        normalized_keywords_ar: normalizedKeywordsAr
      }

      searchItems.push(searchItem)
    } else if ('children' in item && item.children) {
      // Debug: Log menu items without href that have children
      console.debug('📁 Menu section (no route):', labelEn)
    } else {
      // Debug: Log menu items without href
      console.warn('⚠️ Menu item missing href:', {
        label: labelEn,
        labelAr: labelAr,
        hasChildren: 'children' in item,
        itemKeys: Object.keys(item)
      })
    }

    // Process children if they exist
    if ('children' in item && item.children && Array.isArray(item.children)) {
      const newParentPath = [...parentPath, itemId]
      const newParentLabels = [...parentLabels, currentLabels]

      item.children.forEach((child, index) => {
        processMenuItem(child, newParentPath, newParentLabels)
      })
    }
  }

  menuData.forEach(item => processMenuItem(item))

  return searchItems
}

// Generate keywords for better search matching
const generateKeywords = (label: string, language: 'en' | 'ar'): string[] => {
  const keywords: string[] = []

  // Add the original label
  keywords.push(label)

  // Add normalized version
  keywords.push(normalizeText(label, language === 'ar'))

  // Split by common words and add parts
  const parts = label.split(/[\s\-_\/]+/)
  keywords.push(...parts.filter(part => part.length > 2))

  // Language-specific keyword generation
  if (language === 'en') {
    // Add singular form (remove trailing 's')
    if (label.endsWith('s') && label.length > 3) {
      keywords.push(label.slice(0, -1))
    }
    // Add common variations
    parts.forEach(part => {
      if (part.endsWith('s') && part.length > 3) {
        keywords.push(part.slice(0, -1))
      }
    })
  } else if (language === 'ar') {
    // Remove "ال" prefix and add as keyword
    if (label.startsWith('ال')) {
      keywords.push(label.slice(2))
    }
    // Add variations without common prefixes
    parts.forEach(part => {
      if (part.startsWith('ال')) {
        keywords.push(part.slice(2))
      }
    })
  }

  // Remove duplicates and return
  return [...new Set(keywords)]
}

// Token-level matching function
const calculateTokenScore = (
  token: string,
  normalizedToken: string,
  isArabicToken: boolean,
  item: SearchItem,
  isArabicUI: boolean
): number => {
  let tokenScore = 0

  // Language-aware scoring bias
  const currentLanguageBonus = isArabicUI ? 30 : 40
  const otherLanguageBonus = isArabicUI ? 40 : 30

  // Use precomputed normalized fields for performance
  const { normalized_en, normalized_ar, normalized_keywords_en, normalized_keywords_ar } = item

  // Exact match (highest score)
  if (isArabicToken) {
    if (item.label_ar.toLowerCase() === token.toLowerCase()) tokenScore += 100
    if (normalized_ar === normalizedToken) tokenScore += 95
  } else {
    if (item.label_en.toLowerCase() === token.toLowerCase()) tokenScore += 100
    if (normalized_en === normalizedToken) tokenScore += 95
  }

  // Cross-language exact match
  if (!isArabicToken && item.label_ar.toLowerCase() === token.toLowerCase()) tokenScore += 85
  if (isArabicToken && item.label_en.toLowerCase() === token.toLowerCase()) tokenScore += 85

  // Starts with (high score) - language-aware
  if (isArabicToken) {
    if (normalized_ar.startsWith(normalizedToken)) tokenScore += currentLanguageBonus
    if (normalized_en.startsWith(normalizedToken)) tokenScore += otherLanguageBonus
  } else {
    if (normalized_en.startsWith(normalizedToken)) tokenScore += currentLanguageBonus
    if (normalized_ar.startsWith(normalizedToken)) tokenScore += otherLanguageBonus
  }

  // Includes (medium score) - language-aware
  if (isArabicToken) {
    if (normalized_ar.includes(normalizedToken)) tokenScore += 20
    if (normalized_en.includes(normalizedToken)) tokenScore += 15
  } else {
    if (normalized_en.includes(normalizedToken)) tokenScore += 20
    if (normalized_ar.includes(normalizedToken)) tokenScore += 15
  }

  // Keywords matching (lower score) - use precomputed normalized keywords
  if (isArabicToken) {
    normalized_keywords_ar.forEach(keyword => {
      if (keyword.includes(normalizedToken)) tokenScore += 12
    })
    normalized_keywords_en.forEach(keyword => {
      if (keyword.includes(normalizedToken)) tokenScore += 8
    })
  } else {
    normalized_keywords_en.forEach(keyword => {
      if (keyword.includes(normalizedToken)) tokenScore += 12
    })
    normalized_keywords_ar.forEach(keyword => {
      if (keyword.includes(normalizedToken)) tokenScore += 8
    })
  }

  // Parent hierarchy matching (bonus score)
  if (item.parents_en || item.parents_ar) {
    const parents = isArabicToken ? item.parents_ar : item.parents_en
    const normalizedParents = isArabicToken
      ? item.parents_ar?.map(p => normalizeText(p, true))
      : item.parents_en?.map(p => normalizeText(p, false))

    normalizedParents?.forEach(parent => {
      if (parent.includes(normalizedToken)) tokenScore += 3
    })
  }

  return tokenScore
}

// Enhanced search function with tokenized matching and language-aware ranking
export const searchMenuItems = (searchItems: SearchItem[], query: string, locale: Locale = 'en'): SearchItem[] => {
  if (!query.trim()) return []

  // Tokenize query for multi-word and mixed-language support
  const tokens = tokenizeQuery(query)

  // Detect query language from the query itself, NOT from the UI locale.
  // This ensures Arabic queries work in English locale and vice versa.
  const isArabicUI = isArabicText(query) ? true : locale === 'ar'

  const scoredItems = searchItems.map(item => {
    let totalScore = 0

    // Calculate score for each token and aggregate
    tokens.forEach(token => {
      const normalizedToken = normalizeText(token, isArabicToken(token))
      const tokenIsArabic = isArabicToken(token)

      const tokenScore = calculateTokenScore(token, normalizedToken, tokenIsArabic, item, isArabicUI)

      totalScore += tokenScore
    })

    // Bonus for matching all tokens (perfect match)
    if (tokens.length > 1) {
      const allTokensMatched = tokens.every(token => {
        const normalizedToken = normalizeText(token, isArabicToken(token))
        const tokenIsArabic = isArabicToken(token)

        if (tokenIsArabic) {
          return (
            item.normalized_ar.includes(normalizedToken) ||
            item.normalized_keywords_ar.some(k => k.includes(normalizedToken))
          )
        } else {
          return (
            item.normalized_en.includes(normalizedToken) ||
            item.normalized_keywords_en.some(k => k.includes(normalizedToken))
          )
        }
      })

      if (allTokensMatched) {
        totalScore += tokens.length * 10 // Bonus for matching all tokens
      }
    }

    return { item, score: totalScore }
  })

  // Filter items with score > 0 and sort with stable sorting
  return scoredItems
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      // Primary sort: by score (descending)
      if (b.score !== a.score) {
        return b.score - a.score
      }

      // Secondary sort: by label (alphabetical) for consistent ordering
      const labelA = isArabicUI ? a.item.label_ar : a.item.label_en
      const labelB = isArabicUI ? b.item.label_ar : b.item.label_en

      return labelA.localeCompare(labelB)
    })
    .map(({ item }) => item)
}

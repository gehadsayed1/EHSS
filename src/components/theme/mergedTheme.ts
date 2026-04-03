/*
 * We recommend using the merged theme if you want to override our core theme.
 * This means you can use our core theme and override it with your own customizations.
 * Write your overrides in the userTheme object in this file.
 * The userTheme object is merged with the coreTheme object within this file.
 * Export this file and import it in the `@components/theme/index.tsx` file to use the merged theme.
 */

// MUI Imports
import { Cairo } from 'next/font/google'

import { deepmerge } from '@mui/utils'
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { Settings } from '@core/contexts/settingsContext'
import type { SystemMode } from '@core/types'

// Core Theme Imports
import coreTheme from '@core/theme'

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-arabic'
})

const mergedTheme = (settings: Settings, mode: SystemMode, direction: Theme['direction']) => {
  // نستخدم cairo.style.fontFamily مباشرة للحصول على اسم الخط الصحيح
  const arabicFont = `${cairo.style.fontFamily}, sans-serif`
  const englishFont = 'Inter, sans-serif'

  const currentFont = direction === 'rtl' ? arabicFont : englishFont

  const userTheme = {
    typography: {
      fontFamily: currentFont,
      h1: { fontFamily: currentFont },
      h2: { fontFamily: currentFont },
      h3: { fontFamily: currentFont },
      h4: { fontFamily: currentFont },
      h5: { fontFamily: currentFont },
      h6: { fontFamily: currentFont },
      subtitle1: { fontFamily: currentFont },
      subtitle2: { fontFamily: currentFont },
      body1: {
        fontFamily: currentFont,
        lineHeight: direction === 'rtl' ? 1.7 : 1.5
      },
      body2: {
        fontFamily: currentFont,
        lineHeight: direction === 'rtl' ? 1.6 : 1.43
      },
      button: { fontFamily: currentFont },
      caption: { fontFamily: currentFont },
      overline: { fontFamily: currentFont }
    },
    direction: direction
  } as Theme

  return deepmerge(coreTheme(settings, mode, direction), userTheme)
}

export default mergedTheme

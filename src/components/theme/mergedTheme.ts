// MUI Imports
import { deepmerge } from '@mui/utils'
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { Settings } from '@core/contexts/settingsContext'
import type { SystemMode } from '@core/types'

// Core Theme Imports
import coreTheme from '@core/theme'

const mergedTheme = (settings: Settings, mode: SystemMode, direction: Theme['direction']) => {
  const rtlFont = 'var(--font-cairo), sans-serif'

  const userTheme = {
    typography: {
      fontFamily: direction === 'rtl' ? rtlFont : undefined,
      ...(direction === 'rtl' && {
        h1: { fontFamily: rtlFont },
        h2: { fontFamily: rtlFont },
        h3: { fontFamily: rtlFont },
        h4: { fontFamily: rtlFont },
        h5: { fontFamily: rtlFont },
        h6: { fontFamily: rtlFont },
        subtitle1: { fontFamily: rtlFont },
        subtitle2: { fontFamily: rtlFont },
        body1: { fontFamily: rtlFont, lineHeight: 1.7 },
        body2: { fontFamily: rtlFont, lineHeight: 1.6 },
        button: { fontFamily: rtlFont },
        caption: { fontFamily: rtlFont },
        overline: { fontFamily: rtlFont }
      })
    },
    direction: direction
  } as Theme

  return deepmerge(coreTheme(settings, mode, direction), userTheme)
}

export default mergedTheme

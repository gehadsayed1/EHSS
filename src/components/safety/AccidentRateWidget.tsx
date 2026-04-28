'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { useParams } from 'next/navigation'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { Locale } from '@configs/i18n'

// Component Imports
import AccidentRatePopover from './AccidentRatePopover'
import { SEVERITY_CONFIGS, AccidentRateSeverity } from './severity'
import type { AccidentRateResult } from './useAccidentRate'

// Config Imports
import themeConfig from '@configs/themeConfig'

const AccidentRateWidget = () => {
  // States
  const [open, setOpen] = useState(false)
  const [currentSeverity, setCurrentSeverity] = useState<AccidentRateSeverity>(AccidentRateSeverity.GOOD)
  const [showWelcomePopup, setShowWelcomePopup] = useState(false)

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks
  const { lang: locale } = useParams()
  const isSmallScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const isArabic = locale === 'ar'
  const severityConfig = SEVERITY_CONFIGS[currentSeverity]

  // Show welcome popup on first render
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcomePopup(true)
    }, 2000) // Show after 2 seconds

    const hideTimer = setTimeout(() => {
      setShowWelcomePopup(false)
    }, 8000) // Hide after 8 seconds

    return () => {
      clearTimeout(timer)
      clearTimeout(hideTimer)
    }
  }, [])

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
    setShowWelcomePopup(false) // Hide welcome popup when user clicks
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleResultChange = useCallback((result: AccidentRateResult | null) => {
    if (result) {
      setCurrentSeverity(result.severity)
    } else {
      setCurrentSeverity(AccidentRateSeverity.GOOD)
    }
  }, [])

  return (
    <>
      <Tooltip
        title={isArabic ? 'احسب معدل الحوادث - انقر هنا!' : 'Calculate Accident Rate - Click here!'}
        open={showWelcomePopup}
        placement='bottom'
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              bgcolor: 'primary.main',
              fontSize: '0.875rem',
              fontWeight: 600,
              py: 1.5,
              px: 2,
              '& .MuiTooltip-arrow': {
                color: 'primary.main'
              },
              animation: 'bounce 2s ease-in-out infinite',
              '@keyframes bounce': {
                '0%, 100%': { transform: 'translateY(0)' },
                '50%': { transform: 'translateY(-5px)' }
              }
            }
          }
        }}
      >
        <IconButton
          ref={anchorRef}
          onClick={handleToggle}
          className='text-textPrimary!'
          suppressHydrationWarning
          sx={{
            position: 'relative',
            animation:
              severityConfig.animation === 'pulse'
                ? 'pulse 2s ease-in-out infinite'
                : severityConfig.animation === 'blink'
                  ? 'blink 1s ease-in-out infinite, scale 1s ease-in-out infinite'
                  : showWelcomePopup
                    ? 'wiggle 0.5s ease-in-out infinite'
                    : 'none',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.7 }
            },
            '@keyframes blink': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.3 }
            },
            '@keyframes scale': {
              '0%, 100%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.05)' }
            },
            '@keyframes wiggle': {
              '0%, 100%': { transform: 'rotate(0deg)' },
              '25%': { transform: 'rotate(-10deg)' },
              '75%': { transform: 'rotate(10deg)' }
            }
          }}
        >
          <Badge
            color={severityConfig.color}
            variant='dot'
            invisible={currentSeverity === AccidentRateSeverity.GOOD && !showWelcomePopup}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{
              '& .MuiBadge-badge': {
                animation:
                  severityConfig.animation === 'blink'
                    ? 'badgePulse 1s ease-in-out infinite'
                    : severityConfig.animation === 'pulse'
                      ? 'badgePulse 2s ease-in-out infinite'
                      : showWelcomePopup
                        ? 'badgePulse 1.5s ease-in-out infinite'
                        : 'none',
                '@keyframes badgePulse': {
                  '0%, 100%': { transform: 'scale(1)' },
                  '50%': { transform: 'scale(1.3)' }
                }
              }
            }}
          >
            <i
              className={severityConfig.icon}
              style={{
                fontSize: '1.5rem',
                color:
                  currentSeverity === AccidentRateSeverity.GOOD
                    ? undefined
                    : currentSeverity === AccidentRateSeverity.MODERATE
                      ? 'var(--mui-palette-warning-main)'
                      : 'var(--mui-palette-error-main)'
              }}
            />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        {...(isSmallScreen
          ? {
              className: 'is-full !mbs-4 z-[1]',
              modifiers: [
                {
                  name: 'preventOverflow',
                  options: {
                    padding: themeConfig.layoutPadding
                  }
                }
              ]
            }
          : { className: '!mbs-4 z-[1]' })}
      >
        {({ TransitionProps, placement }) => (
          <Fade {...TransitionProps} style={{ transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top' }}>
            <div>
              <ClickAwayListener onClickAway={handleClose}>
                <div>
                  <AccidentRatePopover onResultChange={handleResultChange} />
                </div>
              </ClickAwayListener>
            </div>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default AccidentRateWidget

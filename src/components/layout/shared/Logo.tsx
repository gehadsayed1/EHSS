/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'

import Image from 'next/image'

// Third-party Imports
import styled from '@emotion/styled'

// Type Imports
import { useMedia } from 'react-use'

import { useColorScheme } from '@mui/material'

import type { VerticalNavContextProps } from '@menu/contexts/verticalNavContext'

// Component Imports
//import MaterioLogo from '@core/svg/Logo'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'

type LogoTextProps = {
  isHovered?: VerticalNavContextProps['isHovered']
  isCollapsed?: VerticalNavContextProps['isCollapsed']
  transitionDuration?: VerticalNavContextProps['transitionDuration']
  isBreakpointReached?: VerticalNavContextProps['isBreakpointReached']
  color?: CSSProperties['color']
}

const LogoText = styled.span<LogoTextProps>`
  color: ${({ color }) => color ?? 'var(--mui-palette-text-primary)'};
  font-size: 1.25rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: 0.15px;
  text-transform: uppercase;
  transition: ${({ transitionDuration }) =>
    `margin-inline-start ${transitionDuration}ms ease-in-out, opacity ${transitionDuration}ms ease-in-out`};

  ${({ isHovered, isCollapsed, isBreakpointReached }) =>
    !isBreakpointReached && isCollapsed && !isHovered
      ? 'opacity: 0; margin-inline-start: 0;'
      : 'opacity: 1; margin-inline-start: 10px;'}
`

const Logo = ({
  color,
  width = 220,
  height = 120,
  companyLogo
}: {
  color?: CSSProperties['color']
  width?: number
  height?: number
  companyLogo?: string
}) => {
  // Refs
  const logoTextRef = useRef<HTMLSpanElement>(null)

  // Hooks
  const { isHovered, transitionDuration, isBreakpointReached } = useVerticalNav()
  const { settings } = useSettings()

  const { mode } = useColorScheme()
  const isSystemDark = mode == 'dark' ? true : false

  // Vars
  const { layout } = settings

  // Calculate logo dimensions based on collapsed state
  const isCollapsed = !isBreakpointReached && layout === 'collapsed' && !isHovered
  const logoWidth = isCollapsed ? 40 : width
  const logoHeight = isCollapsed ? 40 : height

  useEffect(() => {
    if (layout !== 'collapsed') {
      return
    }

    if (logoTextRef && logoTextRef.current) {
      if (!isBreakpointReached && layout === 'collapsed' && !isHovered) {
        logoTextRef.current?.classList.add('hidden')
      } else {
        logoTextRef.current.classList.remove('hidden')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHovered, layout, isBreakpointReached])

  return (
    <div className='flex items-center min-bs-[24px]'>
      {/* <MaterioLogo className='text-[22px] text-primary' /> */}

      <Image
        className='object-contain transition-all duration-300 ease-in-out w-auto'
        src={companyLogo ? companyLogo : isSystemDark ? '/images/logos/SSMS_Logo.png' : '/images/logos/SSMS_Logo.png'}
        width={logoWidth}
        height={logoHeight}
        alt='EHSS Logo'
        loading='eager'
        priority
      />

      {/* <LogoText
        color={color}
        ref={logoTextRef}
        isHovered={isHovered}
        isCollapsed={layout === 'collapsed'}
        transitionDuration={transitionDuration}
        isBreakpointReached={isBreakpointReached}
      >
        {themeConfig.templateName}
      </LogoText> */}
    </div>
  )
}

export default Logo

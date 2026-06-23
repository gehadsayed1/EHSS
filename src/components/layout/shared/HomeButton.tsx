'use client'

import { useParams, usePathname } from 'next/navigation'

import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

const HomeButton = () => {
  const { lang } = useParams()
  const pathname = usePathname()

  // PHASE 2: restore `/dashboards/dashboard`
  const homeUrl = `/${lang as string}/dashboards/business`
  const isActive = pathname === homeUrl

  return (
    <Tooltip title='Home — Business Dashboard' placement='bottom'>
      <IconButton
        component='a'
        href={homeUrl}
        aria-label='Go to home dashboard'
        sx={{
          color: isActive ? 'primary.main' : 'text.primary',
          bgcolor: isActive ? 'primary.main' + '15' : 'transparent',
          borderRadius: 2,
          '&:hover': {
            bgcolor: 'primary.main' + '15',
            color: 'primary.main'
          }
        }}
      >
        <i className='ri-home-smile-line' style={{ fontSize: 22 }} />
      </IconButton>
    </Tooltip>
  )
}

export default HomeButton

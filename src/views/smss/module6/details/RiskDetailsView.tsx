'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  CircularProgress,
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  IconButton,
  Breadcrumbs,
  Chip,
  Link as MuiLink
} from '@mui/material'

import Link from '@/components/Link'

import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'

import OverviewSection from './components/OverviewSection'
import ControlsSection from './components/ControlsSection'
import AssessmentsSection from './components/AssessmentsSection'
import ReviewsSection from './components/ReviewsSection'

type RiskDetailsViewProps = {
  id: string
  inModal?: boolean
  onClose?: () => void
}

const RiskDetailsView = ({ id, inModal = false, onClose }: RiskDetailsViewProps) => {
  const { lang: locale } = useParams()

  const [risk, setRisk] = useState<RiskDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState(0)

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const fetchRisk = async () => {
    try {
      setLoading(true)
      const data = await getRiskById(id)

      setRisk(data)
    } catch (err) {
      setError('Failed to load risk details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      fetchRisk()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !risk) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color='error' variant='h6'>
          {error || 'Risk not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Header with Breadcrumbs & Actions */}
      <Box>
        {!inModal && (
          <Breadcrumbs aria-label='breadcrumb' sx={{ mb: 2 }}>
            <MuiLink
              component={Link}
              href={`/${locale}/risk-management/risk-register`}
              sx={{
                color: 'text.secondary',
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                '&:hover': { color: 'primary.main' }
              }}
            >
              <i className='ri-home-8-line' style={{ marginInlineEnd: 8, fontSize: 18 }} />
              Risk Management
            </MuiLink>
            <Typography color='text.primary' sx={{ display: 'flex', alignItems: 'center', fontWeight: 500 }}>
              {risk.riskNumber}
            </Typography>
          </Breadcrumbs>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <IconButton
              onClick={() => {
                if (inModal) {
                  onClose?.()
                } else {
                  window.history.back()
                }
              }}
              sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
            >
              <i className={inModal ? 'tabler-x' : 'ri-arrow-left-line'} />
            </IconButton>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
                  {risk.riskNumber}
                </Typography>
                <Chip
                  label={risk.statusName}
                  size='small'
                  sx={{
                    bgcolor: 'var(--mui-palette-primary-lighter)',
                    color: 'primary.main',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.65rem'
                  }}
                />
              </Box>
              <Typography variant='body2' color='text.secondary' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className='ri-map-pin-2-line' style={{ fontSize: 14 }} />
                {locale === 'ar' && risk.locationName ? risk.locationName : risk.locationName}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<i className='ri-printer-line' />}
              sx={{ borderRadius: 1 }}
            >
              Print
            </Button>
            <Button
              variant='contained'
              startIcon={<i className='ri-share-forward-line' />}
              sx={{ borderRadius: 1, boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' }}
            >
              Export
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Tabs Section */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 0.5,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 1 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant='scrollable'
            scrollButtons='auto'
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'text.secondary',
                '&.Mui-selected': { color: 'primary.main' }
              }
            }}
          >
            <Tab
              icon={<i className='ri-file-info-line' style={{ fontSize: 20 }} />}
              iconPosition='start'
              label='Overview'
            />
            <Tab
              icon={<i className='ri-shield-check-line' style={{ fontSize: 20 }} />}
              iconPosition='start'
              label='Control Measures'
            />
            <Tab
              icon={<i className='ri-clipboard-check-line' style={{ fontSize: 20 }} />}
              iconPosition='start'
              label='Assessments'
            />
            <Tab
              icon={<i className='ri-search-eye-line' style={{ fontSize: 20 }} />}
              iconPosition='start'
              label='Reviews'
            />
          </Tabs>
        </Box>

        <Box sx={{ p: 4 }}>
          {activeTab === 0 && <OverviewSection risk={risk} locale={locale as string} />}
          {activeTab === 1 && <ControlsSection risk={risk} />}
          {activeTab === 2 && <AssessmentsSection assessments={risk.assessments || []} />}
          {activeTab === 3 && <ReviewsSection reviews={risk.reviews || []} />}
        </Box>
      </Box>
    </Box>
  )
}

export default RiskDetailsView

'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  IconButton,
  Tab,
  Chip,
  Paper
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'

import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'

type Props = {
  open: boolean
  item: WorkPermitTemplate | null
  onClose: () => void
}

const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
    <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {label}
    </Typography>
    <Typography variant='body2' fontWeight={500}>
      {value}
    </Typography>
  </Box>
)

const ViewWorkPermitTemplateDialog = ({ open, item, onClose }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useWorkPermitTranslations()
  const tc = t?.common

  const [activeTab, setActiveTab] = useState('0')

  if (!item) return null

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth
      slotProps={{ paper: { sx: { borderRadius: '16px', overflow: 'hidden' } } }}>
      <Box sx={{ position: 'relative', p: 3, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <IconButton onClick={onClose} size='small'
          sx={{ position: 'absolute', top: 12, [isAr ? 'left' : 'right']: 12, color: 'text.secondary' }}>
          <i className='ri-close-line' />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)' }}>
            <i className='ri-file-text-line' style={{ fontSize: 20, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
              {isAr ? item.nameAr : item.name}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {'Work Permit Template'} &middot; {tc?.view ?? 'View'}
            </Typography>
          </Box>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Paper sx={{ borderRadius: 0, border: 'none' }}>
          <TabContext value={activeTab}>
            <TabList
              onChange={(_, v) => setActiveTab(v)}
              variant='scrollable'
              scrollButtons='auto'
              sx={{
                borderBottom: 1, borderColor: 'divider', px: 1,
                '& .MuiTab-root': {
                  textTransform: 'none', fontWeight: 600, fontSize: '0.85rem',
                  py: 1.5, px: 2.5, minHeight: 48
                }
              }}
              TabIndicatorProps={{ sx: { bgcolor: 'info.main' } }}>
              <Tab
                icon={
                  <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'info.lighter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className='ri-information-line' style={{ fontSize: 14, color: 'var(--mui-palette-info-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label={t?.detail?.tabs?.overview ?? 'Overview'}
                value='0'
              />
              <Tab
                icon={
                  <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className='ri-list-check' style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label={'Requirements'}
                value='1'
              />
              <Tab
                icon={
                  <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'primary.lighter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className='ri-price-tag-3-line' style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label={'Permit Types'}
                value='2'
              />
            </TabList>

            <TabPanel value='0' sx={{ px: 3, py: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <InfoRow label={'Name (EN)'} value={item.name} />
                <InfoRow label={'Name (AR)'} value={item.nameAr} />
                {item.description && (
                  <InfoRow label={'Description (EN)'} value={item.description} />
                )}
                {item.descriptionAr && (
                  <InfoRow label={'Description (AR)'} value={item.descriptionAr} />
                )}
                <InfoRow
                  label={'Status'}
                  value={
                    <Box component='span' sx={{
                      display: 'inline-flex', alignItems: 'center', px: 1.25, py: 0.25,
                      borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700,
                      ...(item.isActive
                        ? { color: 'success.dark', bgcolor: 'success.lighter' }
                        : { color: 'text.secondary', bgcolor: 'action.hover' })
                    }}>
                      {item.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
                    </Box>
                  }
                />
                {item.createdByName && (
                  <InfoRow label={'Created by'} value={item.createdByName} />
                )}
                <InfoRow
                  label={'Created At'}
                  value={new Date(item.createdAt).toLocaleDateString()}
                />
              </Box>
            </TabPanel>

            <TabPanel value='1' sx={{ px: 3, py: 3 }}>
              {(!item.requirements || item.requirements.length === 0) ? (
                <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                  {'No requirements added yet'}
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {item.requirements.map((req, i) => (
                    <Paper key={i} elevation={0} sx={{
                      p: 2, borderRadius: '10px', border: '1px solid', borderColor: 'divider'
                    }}>
                      <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
                        {i + 1}. {isAr && req.categoryAr ? req.categoryAr : req.category}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {isAr && req.nameAr ? req.nameAr : req.name}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              )}
            </TabPanel>

            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              {(!item.permitTypes || item.permitTypes.length === 0) ? (
                <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                  {'No permit types associated'}
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {item.permitTypes.map(pt => (
                    <Chip key={pt.id} label={isAr ? pt.nameAr : pt.name} size='small' variant='outlined' color='primary'
                      sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem' }} />
                  ))}
                </Box>
              )}
            </TabPanel>
          </TabContext>
        </Paper>
      </DialogContent>
    </Dialog>
  )
}

export default ViewWorkPermitTemplateDialog

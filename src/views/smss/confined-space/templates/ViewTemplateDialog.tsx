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

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'

type Props = {
  open: boolean
  item: ConfinedSpaceTemplateListItemDTO | null
  onClose: () => void
}

const ViewTemplateDialog = ({ open, item, onClose }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useConfinedSpaceTranslations()
  const f = t?.templates?.form
  const tc = t?.common

  const [activeTab, setActiveTab] = useState('0')

  if (!item) return null

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth
      slotProps={{ paper: { sx: { borderRadius: '16px', overflow: 'hidden' } } }}>
      {/* header */}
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
              {t?.templates?.page?.title ?? 'Template'} &middot; {tc?.view ?? 'View'}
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
                    <i className='ri-alert-line' style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label={f?.hazardsSection ?? 'Hazards'}
                value='1'
              />
              <Tab
                icon={
                  <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'success.lighter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className='ri-checkbox-circle-line' style={{ fontSize: 14, color: 'var(--mui-palette-success-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label={f?.entryConditionsSection ?? 'Entry Conditions'}
                value='2'
              />
              <Tab
                icon={
                  <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'primary.lighter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className='ri-shield-check-line' style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)' }} />
                  </Box>
                }
                iconPosition='start'
                label='PPE & Safety'
                value='3'
              />
            </TabList>

            {/* Tab 0: Overview */}
            <TabPanel value='0' sx={{ px: 3, py: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <InfoRow label={f?.name ?? 'Name (EN)'} value={item.name} />
                <InfoRow label={f?.nameAr ?? 'Name (AR)'} value={item.nameAr} />
                {item.description && (
                  <InfoRow label={f?.description ?? 'Description (EN)'} value={item.description} />
                )}
                {item.descriptionAr && (
                  <InfoRow label={f?.descriptionAr ?? 'Description (AR)'} value={item.descriptionAr} />
                )}
                <InfoRow
                  label={t?.table?.columns?.status ?? 'Status'}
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
                  <InfoRow label={t?.detail?.overview?.fields?.createdBy ?? 'Created by'} value={item.createdByName} />
                )}
                <InfoRow
                  label={t?.templates?.list?.columns?.createdAt ?? 'Created At'}
                  value={new Date(item.createdAt).toLocaleDateString()}
                />
              </Box>
            </TabPanel>

            {/* Tab 1: Hazards */}
            <TabPanel value='1' sx={{ px: 3, py: 3 }}>
              {item.hazards.length === 0 ? (
                <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                  {f?.noHazards ?? 'No hazards added yet'}
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {item.hazards.map((h, i) => {
                    const severityColor: Record<string, 'success' | 'info' | 'warning' | 'error'> = {
                      low: 'success', medium: 'info', high: 'warning', critical: 'error'
                    }

                    const severityName = h.severityName ?? h.severity

                    return (
                      <Paper key={i} elevation={0} sx={{
                        p: 2, borderRadius: '10px', border: '1px solid', borderColor: 'divider'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                          <Typography variant='subtitle2' fontWeight={700}>
                            {i + 1}. {isAr && h.nameAr ? h.nameAr : h.name}
                          </Typography>
                          <Chip
                            size='small'
                            label={severityName}
                            color={severityColor[severityName.toLowerCase()] ?? 'default'}
                            variant='outlined'
                            sx={{ borderRadius: '6px', textTransform: 'capitalize', fontWeight: 600, fontSize: '0.7rem' }}
                          />
                        </Box>
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                          <Box>
                            <Typography variant='caption' color='text.secondary' fontWeight={600}>
                              {f?.source ?? 'Source'}
                            </Typography>
                            <Typography variant='body2'>{isAr && h.sourceAr ? h.sourceAr : h.source}</Typography>
                          </Box>
                          <Box>
                            <Typography variant='caption' color='text.secondary' fontWeight={600}>
                              {f?.control ?? 'Control'}
                            </Typography>
                            <Typography variant='body2'>{isAr && h.controlAr ? h.controlAr : h.control}</Typography>
                          </Box>
                        </Box>
                      </Paper>
                    )
                  })}
                </Box>
              )}
            </TabPanel>

            {/* Tab 2: Entry Conditions */}
            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              {item.entryConditions.length === 0 ? (
                <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                  {f?.noConditions ?? 'No conditions added yet'}
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {item.entryConditions.map((c, i) => (
                    <Paper key={i} elevation={0} sx={{
                      p: 2, borderRadius: '10px', border: '1px solid', borderColor: 'divider'
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                        <Typography variant='subtitle2' fontWeight={700}>
                          {i + 1}. {isAr && c.conditionAr ? c.conditionAr : c.condition}
                        </Typography>
                        <Chip
                          size='small'
                          label={c.isRequired ? (tc?.required ?? 'Required') : (tc?.optional ?? 'Optional')}
                          color={c.isRequired ? 'warning' : 'default'}
                          variant='outlined'
                          sx={{ borderRadius: '6px', fontWeight: 600, fontSize: '0.7rem' }}
                        />
                      </Box>
                      <Box>
                        <Typography variant='caption' color='text.secondary' fontWeight={600}>
                          {f?.requirement ?? 'Requirement (EN)'}
                        </Typography>
                        <Typography variant='body2'>
                          {isAr && c.requirementAr ? c.requirementAr : c.requirement}
                        </Typography>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}
            </TabPanel>

            {/* Tab 3: PPE & Safety */}
            <TabPanel value='3' sx={{ px: 3, py: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box>
                  <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ mb: 1.5 }}>
                    {f?.ppeSection ?? 'Required PPE'}
                  </Typography>
                  {item.requiredPpe.length === 0 ? (
                    <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
                      {f?.noPpe ?? 'No PPE items added yet'}
                    </Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {item.requiredPpe.map((ppe, i) => (
                        <Chip key={i} label={ppe} size='small' variant='outlined' color='primary'
                          sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem' }} />
                      ))}
                    </Box>
                  )}
                </Box>
                <Box>
                  <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ mb: 1.5 }}>
                    {f?.safetyRequirementsSection ?? 'Safety Requirements'}
                  </Typography>
                  {item.safetyRequirements.length === 0 ? (
                    <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
                      {f?.noSafetyRequirements ?? 'No safety requirements added yet'}
                    </Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {item.safetyRequirements.map((sr, i) => (
                        <Chip key={i} label={sr} size='small' variant='outlined' color='warning'
                          sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem' }} />
                      ))}
                    </Box>
                  )}
                </Box>
              </Box>
            </TabPanel>
          </TabContext>
        </Paper>
      </DialogContent>
    </Dialog>
  )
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

export default ViewTemplateDialog

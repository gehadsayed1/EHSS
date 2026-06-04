'use client'

import { useState, useCallback, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Typography, Card, CardContent, Grid, Chip, Stack, CircularProgress, Tooltip } from '@mui/material'

import type { PpeItemDto, SafetyRequirementItemDto } from '@/services/operations-safety-services/confinedSpace'
import { updatePermitAction } from '@/server/actions/confinedSpaceActions'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import { usePermitDetail } from './PermitDetailContext'
import PermitStatusBadge from '../components/PermitStatusBadge'

const DetailItem = ({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <i className={icon} style={{ fontSize: 15, opacity: 0.6 }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem' }}>
        {label}
      </Typography>
      <Typography variant='body2' color='text.primary' fontWeight={600} sx={{ mt: 0.25 }}>
        {value || '\u2014'}
      </Typography>
    </Box>
  </Box>
)

const SectionTitle = ({ icon, label }: { icon: string; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, mt: 3 }}>
    <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <i className={icon} style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} />
    </Box>
    <Typography variant='subtitle2' fontWeight={700}>{label}</Typography>
  </Box>
)

const PermitOverviewContent = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { permit: p, refreshPermit } = usePermitDetail()
  const t = useConfinedSpaceTranslations()
  const [togglingIdx, setTogglingIdx] = useState<number | null>(null)
  const [togglingPpeIdx, setTogglingPpeIdx] = useState<number | null>(null)
  const [togglingSafetyIdx, setTogglingSafetyIdx] = useState<number | null>(null)

  const ppeItems = useMemo<PpeItemDto[]>(() => {
    if (!p) return []
    
return p.requiredPpeItems?.length
      ? p.requiredPpeItems
      : p.requiredPpe.map(item => ({ name: item, nameAr: item, isMet: false }))
  }, [p])

  const safetyItems = useMemo<SafetyRequirementItemDto[]>(() => {
    if (!p) return []
    
return p.safetyRequirementItems?.length
      ? p.safetyRequirementItems
      : p.safetyRequirements.map(item => ({ name: item, nameAr: item, isMet: false }))
  }, [p])

  const handleToggleCondition = useCallback(async (idx: number) => {
    if (!p || togglingIdx !== null) return
    setTogglingIdx(idx)

    const updated = p.entryConditions.map((c, i) =>
      i === idx ? { ...c, isMet: !c.isMet } : c
    )

    const result = await updatePermitAction(p.id, {
      id: p.id,
      location: p.location,
      locationAr: p.locationAr,
      boundaries: p.boundaries,
      boundariesAr: p.boundariesAr,
      startDate: p.startDate,
      endDate: p.endDate,
      supervisorId: p.supervisorId,
      safetySupervisorId: p.safetySupervisorId,
      workerIds: p.workers?.map(w => w.workerId) ?? [],
      hazards: p.hazards,
      entryConditions: updated,
      requiredPpe: p.requiredPpe,
      safetyRequirements: p.safetyRequirements,
      requiredPpeItems: ppeItems,
      safetyRequirementItems: safetyItems,
    })

    setTogglingIdx(null)
    if (result.success) refreshPermit()
  }, [p, togglingIdx, refreshPermit, ppeItems, safetyItems])

  const handleTogglePpeItem = useCallback(async (idx: number) => {
    if (!p || togglingPpeIdx !== null) return
    setTogglingPpeIdx(idx)

    const updated = ppeItems.map((item, i) =>
      i === idx ? { ...item, isMet: !item.isMet } : item
    )

    const result = await updatePermitAction(p.id, {
      id: p.id,
      location: p.location,
      locationAr: p.locationAr,
      boundaries: p.boundaries,
      boundariesAr: p.boundariesAr,
      startDate: p.startDate,
      endDate: p.endDate,
      supervisorId: p.supervisorId,
      safetySupervisorId: p.safetySupervisorId,
      workerIds: p.workers?.map(w => w.workerId) ?? [],
      hazards: p.hazards,
      entryConditions: p.entryConditions,
      requiredPpe: p.requiredPpe,
      safetyRequirements: p.safetyRequirements,
      requiredPpeItems: updated,
      safetyRequirementItems: safetyItems,
    })

    setTogglingPpeIdx(null)
    if (result.success) refreshPermit()
  }, [p, togglingPpeIdx, refreshPermit, ppeItems, safetyItems])

  const handleToggleSafetyItem = useCallback(async (idx: number) => {
    if (!p || togglingSafetyIdx !== null) return
    setTogglingSafetyIdx(idx)

    const updated = safetyItems.map((item, i) =>
      i === idx ? { ...item, isMet: !item.isMet } : item
    )

    const result = await updatePermitAction(p.id, {
      id: p.id,
      location: p.location,
      locationAr: p.locationAr,
      boundaries: p.boundaries,
      boundariesAr: p.boundariesAr,
      startDate: p.startDate,
      endDate: p.endDate,
      supervisorId: p.supervisorId,
      safetySupervisorId: p.safetySupervisorId,
      workerIds: p.workers?.map(w => w.workerId) ?? [],
      hazards: p.hazards,
      entryConditions: p.entryConditions,
      requiredPpe: p.requiredPpe,
      safetyRequirements: p.safetyRequirements,
      requiredPpeItems: ppeItems,
      safetyRequirementItems: updated,
    })

    setTogglingSafetyIdx(null)
    if (result.success) refreshPermit()
  }, [p, togglingSafetyIdx, refreshPermit, ppeItems, safetyItems])

  if (!p) return null

  const ov = t?.detail?.overview
  const f = ov?.fields

  return (
    <Stack spacing={3}>
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Box>
              <Typography variant='h4' fontWeight={700} sx={{ fontFamily: 'monospace', color: 'warning.main', mb: 0.5 }}>
                {p.permitNumber}
              </Typography>
              <Typography variant='body1' color='text.secondary' sx={{ mb: 1 }}>
                {p.templateName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PermitStatusBadge status={p.status} statusName={p.statusName} size='small' />
                <Typography variant='caption' color='text.secondary'>
                  {f?.created ?? 'Created'}: {new Date(p.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-map-pin-line' label={f?.location ?? 'Location'} value={isAr ? p.locationAr || p.location : p.location} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-flag-2-line' label={f?.status ?? 'Status'} value={<PermitStatusBadge status={p.status} statusName={p.statusName} size='small' />} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-user-star-line' label={f?.supervisor ?? 'Supervisor'} value={p.supervisorName ?? '\u2014'} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-shield-user-line' label={f?.safetySupervisor ?? 'Safety Supervisor'} value={p.safetySupervisorName ?? '\u2014'} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-calendar-event-line' label={f?.startDate ?? 'Start Date'} value={new Date(p.startDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon='ri-calendar-close-line' label={f?.endDate ?? 'End Date'} value={new Date(p.endDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <DetailItem icon='ri-map-pin-2-line' label={f?.boundaries ?? 'Boundaries'} value={isAr ? p.boundariesAr || p.boundaries : p.boundaries ?? '\u2014'} />
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>

      {/* Hazards */}
      {p.hazards.length > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardContent>
            <SectionTitle icon='ri-flask-line' label={t?.detail?.overview?.hazardsSectionTitle ?? 'Hazards'} />
            <Grid container spacing={2}>
              {p.hazards.map((h, idx) => (
                <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant='body2' fontWeight={700}>{isAr && h.nameAr ? h.nameAr : h.name}</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                      <Chip size='small' label={h.severity} color={h.severity === 'Critical' ? 'error' : h.severity === 'High' ? 'warning' : 'info'} variant='outlined' sx={{ height: 20, fontSize: '0.7rem' }} />
                      {h.source && <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>{t?.detail?.overview?.sourcePrefix ?? 'Source: '}{isAr && h.sourceAr ? h.sourceAr : h.source}</Typography>}
                    </Box>
                    {h.control && <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>{t?.detail?.overview?.controlPrefix ?? 'Control: '}{isAr && h.controlAr ? h.controlAr : h.control}</Typography>}
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Entry Conditions */}
      {p.entryConditions.length > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardContent>
            <SectionTitle icon='ri-checkbox-line' label={t?.detail?.overview?.fields?.entryConditions ?? 'Entry Conditions'} />
            <Grid container spacing={2}>
              {p.entryConditions.map((ec, idx) => {
                const isToggling = togglingIdx === idx

                
return (
                  <Grid key={idx} size={{ xs: 12, sm: 6 }}>
                    <Tooltip title={ec.isMet ? (isAr ? 'تعليم كغير محقق' : 'Mark as not met') : (isAr ? 'تعليم كمحقق' : 'Mark as met')} arrow>
                      <Box
                        onClick={() => handleToggleCondition(idx)}
                        sx={{
                          display: 'flex', alignItems: 'center', gap: 1, p: 1.5, borderRadius: '10px',
                          bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': { bgcolor: 'action.selected', borderColor: 'primary.light' },
                          opacity: isToggling ? 0.6 : 1,
                        }}
                      >
                        {isToggling ? (
                          <CircularProgress size={20} sx={{ flexShrink: 0 }} />
                        ) : (
                          <Box sx={{
                            width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', flexShrink: 0,
                            bgcolor: ec.isMet ? 'success.lighter' : 'error.lighter',
                            color: ec.isMet ? 'success.main' : 'error.main',
                            transition: 'all 0.2s',
                          }}>
                            <i className={ec.isMet ? 'ri-check-line' : 'ri-close-line'} style={{ fontSize: 12 }} />
                          </Box>
                        )}
                        <Box>
                          <Typography variant='body2' fontWeight={600}>{isAr && ec.conditionAr ? ec.conditionAr : ec.condition}</Typography>
                          {ec.requirement && <Typography variant='caption' color='text.secondary'>{isAr && ec.requirementAr ? ec.requirementAr : ec.requirement}</Typography>}
                        </Box>
                      </Box>
                    </Tooltip>
                  </Grid>
                )
              })}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Required PPE */}
      {ppeItems.length > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardContent>
            <SectionTitle icon='ri-shield-user-line' label={t?.detail?.overview?.ppeSectionTitle ?? 'Required PPE'} />
            <Stack spacing={1}>
              {ppeItems.map((item, idx) => {
                const isToggling = togglingPpeIdx === idx
                const met = item.isMet

                
return (
                  <Box
                    key={idx}
                    onClick={() => handleTogglePpeItem(idx)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1, p: 1, borderRadius: '8px',
                      cursor: 'pointer', transition: 'all 0.2s',
                      '&:hover': { bgcolor: 'action.hover' },
                      opacity: isToggling ? 0.6 : 1,
                    }}
                  >
                    {isToggling ? (
                      <CircularProgress size={20} sx={{ flexShrink: 0 }} />
                    ) : (
                      <Box sx={{
                        width: 22, height: 22, borderRadius: '4px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', flexShrink: 0,
                        bgcolor: met ? 'success.main' : 'action.disabledBackground',
                        color: '#fff',
                      }}>
                        {met && <i className='ri-check-line' style={{ fontSize: 14 }} />}
                      </Box>
                    )}
                    <Typography variant='body2' sx={{ color: met ? 'success.main' : 'text.primary', fontWeight: met ? 600 : 400 }}>
                      {item.name}
                    </Typography>
                  </Box>
                )
              })}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Safety Requirements */}
      {safetyItems.length > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardContent>
            <SectionTitle icon='ri-safe-line' label={t?.detail?.overview?.safetySectionTitle ?? 'Safety Requirements'} />
            <Stack spacing={1}>
              {safetyItems.map((item, idx) => {
                const isToggling = togglingSafetyIdx === idx
                const met = item.isMet

                
return (
                  <Box
                    key={idx}
                    onClick={() => handleToggleSafetyItem(idx)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1, p: 1, borderRadius: '8px',
                      cursor: 'pointer', transition: 'all 0.2s',
                      '&:hover': { bgcolor: 'action.hover' },
                      opacity: isToggling ? 0.6 : 1,
                    }}
                  >
                    {isToggling ? (
                      <CircularProgress size={20} sx={{ flexShrink: 0 }} />
                    ) : (
                      <Box sx={{
                        width: 22, height: 22, borderRadius: '4px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', flexShrink: 0,
                        bgcolor: met ? 'success.main' : 'action.disabledBackground',
                        color: '#fff',
                      }}>
                        {met && <i className='ri-check-line' style={{ fontSize: 14 }} />}
                      </Box>
                    )}
                    <Typography variant='body2' sx={{ color: met ? 'success.main' : 'text.primary', fontWeight: met ? 600 : 400 }}>
                      {item.name}
                    </Typography>
                  </Box>
                )
              })}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Workers Stats */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
        <CardContent>
          <SectionTitle icon='ri-team-line' label={t?.detail?.overview?.workersSectionTitle ?? 'Workers'} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 4 }}>
              <Typography variant='h6' fontWeight={700} color='text.primary'>{p.totalWorkers}</Typography>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.workersStats?.total ?? 'Total'}</Typography>
            </Grid>
            <Grid size={{ xs: 4 }}>
              <Typography variant='h6' fontWeight={700} color='primary.main'>{p.acknowledgedWorkers}</Typography>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.workersStats?.acknowledged ?? 'Acknowledged'}</Typography>
            </Grid>
            <Grid size={{ xs: 4 }}>
              <Typography variant='h6' fontWeight={700} color='success.main'>{p.completedWorkers}</Typography>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.workersStats?.completed ?? 'Completed'}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  )
}

export default PermitOverviewContent

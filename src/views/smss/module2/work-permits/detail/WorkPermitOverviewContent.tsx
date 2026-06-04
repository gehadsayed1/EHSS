'use client'

import { Box, Typography, Card, CardContent, Grid, Chip, Stack, Tooltip } from '@mui/material'
import { useParams } from 'next/navigation'

import {
  Building2, MapPin, CalendarClock, User, ShieldCheck, UserCog,
  CheckCircle, Clock, FileKey, Users, ScrollText, PenTool, ArrowRight
} from 'lucide-react'

import { useWorkPermitDetail } from './WorkPermitDetailContext'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import WorkPermitStatusBadge from '../components/WorkPermitStatusBadge'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'

const DetailItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem' }}>
        {label}
      </Typography>
      <Typography variant='body2' component='div' color='text.primary' fontWeight={600} sx={{ mt: 0.25 }}>
        {value || '\u2014'}
      </Typography>
    </Box>
  </Box>
)

const SectionTitle = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5, mt: 1 }}>
    <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </Box>
    <Typography variant='subtitle2' fontWeight={700}>{label}</Typography>
  </Box>
)

const SignatureBadge = ({
  signed, signedAt, assigneeName, label, signatureImg, icon, stepLabel, stepDesc
}: {
  signed: boolean
  signedAt: string | null
  assigneeName: string | null
  label: string
  signatureImg?: string | null
  icon: React.ReactNode
  stepLabel?: string
  stepDesc?: string
}) => {
  const fmt = (dateStr: string) => {
    try { return new Date(dateStr).toLocaleString() } catch { return dateStr }
  }

  const badge = (
    <Box sx={{
      p: 2, borderRadius: '12px', border: '1px solid',
      borderColor: signed ? 'success.main' : 'divider',
      bgcolor: signed ? 'success.lighter' : 'background.paper',
      transition: 'all 0.2s',
      position: 'relative',
      overflow: 'hidden',
      height: '100%',
      '&::before': signed ? {
        content: '""',
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '3px',
        background: 'linear-gradient(90deg, var(--mui-palette-success-main), var(--mui-palette-success-light))'
      } : {}
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ color: signed ? 'success.main' : 'text.disabled' }}>
            {icon}
          </Box>
          <Typography variant='caption' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem', color: signed ? 'success.dark' : 'text.secondary' }}>
            {label}
          </Typography>
        </Box>
        {signed ? (
          <Chip icon={<CheckCircle size={12} />} label='Signed' size='small' color='success' variant='tonal' sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }} />
        ) : (
          <Chip icon={<Clock size={12} />} label='Pending' size='small' variant='outlined' sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600, borderColor: 'divider' }} />
        )}
      </Box>
      {stepLabel && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <ArrowRight size={11} style={{ color: signed ? 'var(--mui-palette-success-main)' : 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='caption' sx={{ fontSize: '0.62rem', fontWeight: 600, color: signed ? 'success.dark' : 'text.disabled' }}>
            {stepLabel}
          </Typography>
        </Box>
      )}
      <Typography variant='body2' fontWeight={600}>{assigneeName || '\u2014'}</Typography>
      {signed && signedAt && (
        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mt: 0.25 }}>
          {fmt(signedAt)}
        </Typography>
      )}
      {signed && signatureImg && (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid', borderColor: 'success.light' }}>
          <Box sx={{ p: 0.75, borderRadius: 1, bgcolor: '#fff', border: '1px solid', borderColor: 'divider', lineHeight: 0, overflow: 'hidden' }}>
            <img src={signatureImg} alt='signature' style={{ maxWidth: '100%', height: 'auto', maxHeight: 56, display: 'block', objectFit: 'contain' }} />
          </Box>
        </Box>
      )}
    </Box>
  )

  if (stepDesc) {
    return (
      <Tooltip title={stepDesc} arrow placement='top'>
        {badge}
      </Tooltip>
    )
  }

  return badge
}

const FormDataSection = ({ formData }: { formData: Record<string, unknown> | null | undefined }) => {
  if (!formData || Object.keys(formData).length === 0) return null

  const entries = Object.entries(formData)

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
      <CardContent>
        <SectionTitle icon={<PenTool size={14} style={{ color: 'var(--mui-palette-warning-main)' }} />} label='Permit Form Data' />

        <Stack spacing={2}>
          {entries.map(([key, val]) => {
            if (key === 'ppe' && Array.isArray(val) && val.length > 0) {
              return (
                <Box key={key}>
                  <Typography variant='caption' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', color: 'text.secondary', mb: 1, display: 'block' }}>
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                    {val.map((item: string, i: number) => (
                      <Chip key={i} label={item} size='small' variant='outlined' sx={{ borderRadius: '6px', fontWeight: 600, fontSize: '0.72rem' }} />
                    ))}
                  </Box>
                </Box>
              )
            }

            if (key === 'hazards' && Array.isArray(val) && val.length > 0) {
              return (
                <Box key={key}>
                  <Typography variant='caption' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', color: 'text.secondary', mb: 1, display: 'block' }}>
                    Hazards
                  </Typography>
                  <Grid container spacing={1.5}>
                    {val.map((h: Record<string, string>, i: number) => (
                      <Grid key={i} size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                          <Typography variant='body2' fontWeight={700}>{h.name}</Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                            {h.severity && <Chip size='small' label={h.severity} color={h.severity.toLowerCase() === 'critical' ? 'error' : h.severity.toLowerCase() === 'high' ? 'warning' : 'info'} variant='outlined' sx={{ height: 20, fontSize: '0.7rem' }} />}
                          </Box>
                          {h.source && <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>Source: {h.source}</Typography>}
                          {h.control && <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>Control: {h.control}</Typography>}
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )
            }

            if (key === 'entryConditions' && Array.isArray(val) && val.length > 0) {
              return (
                <Box key={key}>
                  <Typography variant='caption' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', color: 'text.secondary', mb: 1, display: 'block' }}>
                    Entry Conditions
                  </Typography>
                  <Grid container spacing={1.5}>
                    {val.map((ec: Record<string, string>, i: number) => (
                      <Grid key={i} size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, borderRadius: '10px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                          <Box sx={{ width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, bgcolor: 'success.lighter', color: 'success.main' }}>
                            <CheckCircle size={12} />
                          </Box>
                          <Box>
                            <Typography variant='body2' fontWeight={600}>{ec.condition || ec.name}</Typography>
                            {ec.value && <Typography variant='caption' color='text.secondary'>{ec.value}</Typography>}
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )
            }

            if (key === 'fireWatchRequired') {
              return (
                <Box key={key}>
                  <DetailItem
                    icon={<ShieldCheck size={15} style={{ opacity: 0.6 }} />}
                    label='Fire Watch'
                    value={val ? 'Required' : 'Not Required'}
                  />
                </Box>
              )
            }

            if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
              return (
                <DetailItem
                  key={key}
                  icon={<FileKey size={15} style={{ opacity: 0.6 }} />}
                  label={key.replace(/([A-Z])/g, ' $1').trim()}
                  value={String(val)}
                />
              )
            }

            return null
          })}
        </Stack>
      </CardContent>
    </Card>
  )
}

function statusName(s: number): string {
  switch (s) {
    case WorkPermitStatus.Draft: return 'Draft'
    case WorkPermitStatus.Pending: return 'Pending'
    case WorkPermitStatus.Approved: return 'Approved'
    case WorkPermitStatus.InProgress: return 'In Progress'
    case WorkPermitStatus.Completed: return 'Completed'
    case WorkPermitStatus.Closed: return 'Closed'
    default: return ''
  }
}

const WorkPermitOverviewContent = ({ ssrSites = [], ssrDepartments = [] }: { ssrSites?: Array<{ id: string; name: string; nameAr?: string }>; ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }> }) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { permit: p } = useWorkPermitDetail()
  const t = useWorkPermitTranslations()

  const getLocationLabel = (() => {
    const siteMap = new Map(ssrSites.map(s => [s.id, s]))
    const deptMap = new Map(ssrDepartments.map(d => [d.id, d]))

    return () => {
      if (!p) return '\u2014'
      if (isAr && p.locationAr) return p.locationAr
      if (!isAr && p.location) return p.location
      if (isAr && p.location) return p.location

      const site = p.siteId ? siteMap.get(p.siteId) : undefined
      const dept = p.departmentId ? deptMap.get(p.departmentId) : undefined
      if (!site && !dept) return '\u2014'

      const siteName = isAr ? (site?.nameAr || site?.name) : site?.name
      const deptName = isAr ? (dept?.nameAr || dept?.name) : dept?.name
      return [siteName, deptName].filter(Boolean).join(' / ')
    }
  })()
  const ov = t?.detail?.overview
  const f = ov?.fields

  const fmt = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return dateStr
    }
  }

  if (!p) return null

  const workerTotal = p.workers?.length ?? 0
  const workerAcked = p.workers?.filter(w => w.isAcknowledged).length ?? 0

  return (
    <Stack spacing={3}>
      {/* ═══ Permit Details ═══ */}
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
                <WorkPermitStatusBadge status={p.status} size='small' />
                <Typography variant='caption' color='text.secondary'>
                  {f?.created ?? 'Created'}: {fmt(p.createdAt)}
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<MapPin size={15} style={{ opacity: 0.6 }} />} label={f?.location ?? 'Location'} value={getLocationLabel()} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<ShieldCheck size={15} style={{ opacity: 0.6 }} />} label={f?.status ?? 'Status'} value={<WorkPermitStatusBadge status={p.status} size='small' />} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<User size={15} style={{ opacity: 0.6 }} />} label={f?.executor ?? 'Executor'} value={p.executorName} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<ShieldCheck size={15} style={{ opacity: 0.6 }} />} label={f?.safetySupervisor ?? 'Safety Supervisor'} value={p.safetySupervisorName} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<User size={15} style={{ opacity: 0.6 }} />} label={f?.deptHead ?? 'Dept. Head'} value={p.requestedByDeptHeadName} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<UserCog size={15} style={{ opacity: 0.6 }} />} label={f?.groupSupervisor ?? 'Group Supervisor'} value={p.requestedByGroupSupervisorName} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<CalendarClock size={15} style={{ opacity: 0.6 }} />} label={f?.startDate ?? 'Start Date'} value={fmt(p.startTime)} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DetailItem icon={<CalendarClock size={15} style={{ opacity: 0.6 }} />} label={f?.endDate ?? 'End Date'} value={fmt(p.endTime)} />
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>

      {/* ═══ Signature Workflow ═══ */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
        <CardContent>
          <SectionTitle icon={<PenTool size={14} style={{ color: 'var(--mui-palette-warning-main)' }} />} label='Signature Workflow' />
          <Grid container spacing={2}>
            {/*
              Workflow order:
              1. Dept Head signs → Draft → Pending
              2. Group Supervisor signs → Pending → Approved
              3. Safety Supervisor signs → Pending → Approved
              4. Executor completes → InProgress → Completed
              5. Safety Manager closes → Completed → Closed
            */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <SignatureBadge
                signed={p.isDeptHeadSigned}
                signedAt={p.deptHeadSignedAt}
                assigneeName={p.requestedByDeptHeadName}
                label={f?.deptHead ?? 'Dept. Head'}
                signatureImg={p.deptHeadSignature}
                icon={<Building2 size={18} />}
                stepLabel={`${statusName(WorkPermitStatus.Draft)} \u2192 ${statusName(WorkPermitStatus.Pending)}`}
                stepDesc='Department head reviews and approves to send the permit for further processing.'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <SignatureBadge
                signed={p.isGroupSupervisorSigned}
                signedAt={p.groupSupervisorSignedAt}
                assigneeName={p.requestedByGroupSupervisorName}
                label={f?.groupSupervisor ?? 'Group Supervisor'}
                signatureImg={p.groupSupervisorSignature}
                icon={<UserCog size={18} />}
                stepLabel={`${statusName(WorkPermitStatus.Pending)} \u2192 ${statusName(WorkPermitStatus.Approved)}`}
                stepDesc='Group supervisor acknowledges and approves the permit for execution.'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <SignatureBadge
                signed={p.isSafetySupervisorSigned}
                signedAt={p.safetySupervisorSignedAt}
                assigneeName={p.safetySupervisorName}
                label={f?.safetySupervisor ?? 'Safety Supervisor'}
                signatureImg={p.safetySupervisorSignature}
                icon={<ShieldCheck size={18} />}
                stepLabel={`${statusName(WorkPermitStatus.Pending)} \u2192 ${statusName(WorkPermitStatus.Approved)}`}
                stepDesc='Safety supervisor reviews safety measures and approves the permit.'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <SignatureBadge
                signed={p.isExecutorCompleted}
                signedAt={p.executorCompletedAt}
                assigneeName={p.executorName}
                label='Executor Completion'
                signatureImg={p.executorCompletionSignature}
                icon={<ScrollText size={18} />}
                stepLabel={`${statusName(WorkPermitStatus.InProgress)} \u2192 ${statusName(WorkPermitStatus.Completed)}`}
                stepDesc='Executor confirms the work is completed and signs off.'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <SignatureBadge
                signed={p.isSafetyManagerClosed}
                signedAt={p.safetyManagerClosedAt}
                assigneeName={null}
                label='Safety Manager'
                signatureImg={p.safetyManagerSignature}
                icon={<Clock size={18} />}
                stepLabel={`${statusName(WorkPermitStatus.Completed)} \u2192 ${statusName(WorkPermitStatus.Closed)}`}
                stepDesc='Safety manager performs final review and closes the permit.'
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ═══ Form Data (dynamic — hazards, PPE, conditions, etc.) ═══ */}
      <FormDataSection formData={p.formData as Record<string, unknown> | null | undefined} />

      {/* ═══ Workers Stats ═══ */}
      {workerTotal > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardContent>
            <SectionTitle icon={<Users size={14} style={{ color: 'var(--mui-palette-warning-main)' }} />} label={t?.detail?.tabs?.workers ?? 'Workers'} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 4 }}>
                <Typography variant='h6' fontWeight={700} color='text.primary'>{workerTotal}</Typography>
                <Typography variant='caption' color='text.secondary'>Total</Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography variant='h6' fontWeight={700} color='primary.main'>{workerAcked}</Typography>
                <Typography variant='caption' color='text.secondary'>Acknowledged</Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography variant='h6' fontWeight={700} color='success.main'>{workerTotal - workerAcked}</Typography>
                <Typography variant='caption' color='text.secondary'>Pending</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* ═══ Created By ═══ */}
      {p.createdByName && (
        <Typography variant='caption' color='text.disabled' sx={{ textAlign: 'right' }}>
          {f?.createdBy ?? 'Created by'}: {p.createdByName}
        </Typography>
      )}
    </Stack>
  )
}

export default WorkPermitOverviewContent

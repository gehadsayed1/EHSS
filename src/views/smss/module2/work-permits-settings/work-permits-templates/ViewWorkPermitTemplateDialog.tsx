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
  Paper,
  Card,
  CardContent,
  Grid,
  Stack
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import {
  ClipboardList,
  Tags,
  Info,
  ListChecks,
  HardHat,
  ShieldAlert,
  FlameKindling,
  Wind,
  Beaker,
  Eye
} from 'lucide-react'

import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'

// ── Severity config (mirrors WorkPermitsTemplatesForm) ────────────────────────

const SEVERITY_CONFIG: Record<string, { icon: string; color: string; bgColor: string }> = {
  critical: { icon: 'ri-skull-line', color: '#d32f2f', bgColor: '#ffebee' },
  high: { icon: 'ri-alarm-warning-line', color: '#e65100', bgColor: '#fff3e0' },
  medium: { icon: 'ri-error-warning-line', color: '#f57c00', bgColor: '#fff8e1' },
  low: { icon: 'ri-information-line', color: '#1976d2', bgColor: '#e3f2fd' },
  negligible: { icon: 'ri-checkbox-circle-line', color: '#388e3c', bgColor: '#e8f5e9' }
}

// ── Shared sub-components ─────────────────────────────────────────────────────

const DetailItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '8px',
        bgcolor: 'action.hover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant='caption'
        color='text.secondary'
        fontWeight={600}
        sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem' }}
      >
        {label}
      </Typography>
      <Typography variant='body2' component='div' color='text.primary' fontWeight={600} sx={{ mt: 0.25 }}>
        {value || '—'}
      </Typography>
    </Box>
  </Box>
)

const SectionTitle = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5, mt: 0.5 }}>
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: '8px',
        bgcolor: 'warning.lighter',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {icon}
    </Box>
    <Typography variant='subtitle2' fontWeight={700}>
      {label}
    </Typography>
  </Box>
)

type Props = {
  open: boolean
  item: WorkPermitTemplate | null
  onClose: () => void
}

// ── FormData section (structured rendering) ───────────────────────────────────

const FormDataSection = ({
  formData,
  isAr,
  t
}: {
  formData: unknown
  isAr: boolean
  t: ReturnType<typeof useWorkPermitTranslations>
}) => {
  if (!formData || typeof formData !== 'object' || Array.isArray(formData)) return null
  const d = formData as Record<string, unknown>
  if (Object.keys(d).length === 0) return null

  const ts = t?.settings?.templates
  const severityLabel = (val: string) => {
    const key = `severity_${val.toLowerCase()}` as keyof typeof ts.formData
    return ts?.formData?.[key] ?? val
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
      <CardContent>
        <SectionTitle
          icon={<HardHat size={14} style={{ color: 'var(--mui-palette-warning-main)' }} />}
          label={ts?.formData?.sectionTitle ?? 'Safety Form Data'}
        />
        <Stack spacing={2.5}>
          {/* PPE */}
          {Array.isArray(d.ppe) && d.ppe.length > 0 && (
            <Box>
              <Typography
                variant='caption'
                fontWeight={700}
                color='text.secondary'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', mb: 1, display: 'block' }}
              >
                {ts?.formData?.ppeLabel ?? 'Required PPE'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                {(d.ppe as string[]).map((item, i) => (
                  <Chip
                    key={i}
                    label={item}
                    size='small'
                    variant='outlined'
                    icon={<i className='ri-hard-hat-line' style={{ fontSize: 12, paddingLeft: 4 }} />}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem' }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Gas / Measurement levels */}
          {(d.oxygenLevel || d.flammableGas || d.toxicGas) && (
            <Grid container spacing={2}>
              {d.oxygenLevel && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<Wind size={15} style={{ opacity: 0.6 }} />}
                    label={ts?.formData?.oxygenLevel ?? 'Oxygen Level'}
                    value={String(d.oxygenLevel)}
                  />
                </Grid>
              )}
              {d.flammableGas && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<FlameKindling size={15} style={{ opacity: 0.6 }} />}
                    label={ts?.formData?.flammableGas ?? 'Flammable Gas Limit'}
                    value={String(d.flammableGas)}
                  />
                </Grid>
              )}
              {d.toxicGas && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<Beaker size={15} style={{ opacity: 0.6 }} />}
                    label={ts?.formData?.toxicGas ?? 'Toxic Gas Limit'}
                    value={String(d.toxicGas)}
                  />
                </Grid>
              )}
            </Grid>
          )}

          {/* Hot work fields */}
          {(d.weldingType || d.gasType || d.fireWatchRequired !== undefined) && (
            <Grid container spacing={2}>
              {d.weldingType && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<i className='ri-tools-line' style={{ fontSize: 15, opacity: 0.6 }} />}
                    label={ts?.formData?.weldingType ?? 'Welding Type'}
                    value={String(d.weldingType)}
                  />
                </Grid>
              )}
              {d.gasType && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<Beaker size={15} style={{ opacity: 0.6 }} />}
                    label={ts?.formData?.gasType ?? 'Gas Type'}
                    value={String(d.gasType)}
                  />
                </Grid>
              )}
              {d.fireWatchRequired !== undefined && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <DetailItem
                    icon={<ShieldAlert size={15} style={{ opacity: 0.6 }} />}
                    label={ts?.formData?.fireWatchRequired ?? 'Fire Watch Required'}
                    value={
                      <Chip
                        size='small'
                        label={
                          d.fireWatchRequired ? (isAr ? 'مطلوب' : 'Required') : isAr ? 'غير مطلوب' : 'Not Required'
                        }
                        color={d.fireWatchRequired ? 'warning' : 'default'}
                        variant={d.fireWatchRequired ? 'filled' : 'outlined'}
                        sx={{ height: 22, fontSize: '0.72rem', fontWeight: 700 }}
                      />
                    }
                  />
                </Grid>
              )}
            </Grid>
          )}

          {/* Hazards */}
          {Array.isArray(d.hazards) && d.hazards.length > 0 && (
            <Box>
              <Typography
                variant='caption'
                fontWeight={700}
                color='text.secondary'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', mb: 1.5, display: 'block' }}
              >
                {ts?.formData?.hazardsLabel ?? 'Hazards'}
              </Typography>
              <Grid container spacing={1.5}>
                {(d.hazards as Record<string, string>[]).map((h, i) => {
                  const sevKey = (h.severity ?? '').toLowerCase()
                  const sev = SEVERITY_CONFIG[sevKey]
                  return (
                    <Grid key={i} size={{ xs: 12, sm: 6 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'background.paper',
                          position: 'relative',
                          overflow: 'hidden',
                          '&::before': sev
                            ? {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: '3px',
                                bgcolor: sev.color
                              }
                            : {}
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant='body2' fontWeight={700}>
                            {h.name || '—'}
                          </Typography>
                          {sev && (
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 1,
                                py: 0.25,
                                borderRadius: '20px',
                                bgcolor: sev.bgColor,
                                border: `1px solid ${sev.color}33`
                              }}
                            >
                              <i className={sev.icon} style={{ fontSize: 11, color: sev.color }} />
                              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: sev.color, lineHeight: 1 }}>
                                {severityLabel(h.severity)}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                        {h.source && (
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                            <b>{ts?.formData?.hazardSource ?? 'Source'}:</b> {h.source}
                          </Typography>
                        )}
                        {h.control && (
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                            <b>{ts?.formData?.hazardControl ?? 'Control'}:</b> {h.control}
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  )
                })}
              </Grid>
            </Box>
          )}

          {/* Entry Conditions */}
          {Array.isArray(d.entryConditions) && d.entryConditions.length > 0 && (
            <Box>
              <Typography
                variant='caption'
                fontWeight={700}
                color='text.secondary'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', mb: 1.5, display: 'block' }}
              >
                {ts?.formData?.entryConditionsLabel ?? 'Entry Conditions'}
              </Typography>
              <Grid container spacing={1.5}>
                {(d.entryConditions as Record<string, string>[]).map((ec, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.5,
                        borderRadius: '10px',
                        bgcolor: 'action.hover',
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: 'success.lighter',
                          color: 'success.main'
                        }}
                      >
                        <i className='ri-checkbox-circle-line' style={{ fontSize: 14 }} />
                      </Box>
                      <Box>
                        <Typography variant='body2' fontWeight={600}>
                          {ec.condition || ec.name || '—'}
                        </Typography>
                        {ec.value && (
                          <Typography variant='caption' color='text.secondary' fontWeight={600}>
                            {ec.value}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

// ── Main dialog ───────────────────────────────────────────────────────────────

const ViewWorkPermitTemplateDialog = ({ open, item, onClose }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useWorkPermitTranslations()
  const ts = t?.settings?.templates
  const tc = t?.settings?.common

  const [activeTab, setActiveTab] = useState('0')

  if (!item) return null

  const fmt = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      scroll='body'
      slotProps={{ paper: { sx: { borderRadius: '16px', overflow: 'hidden' } } }}
    >
      {/* ── Header ── */}
      <Box
        sx={{
          position: 'relative',
          p: 3,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          background: theme =>
            `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.action.hover})`
        }}
      >
        <IconButton
          onClick={onClose}
          size='small'
          sx={{
            position: 'absolute',
            top: 12,
            [isAr ? 'left' : 'right']: 12,
            color: 'text.secondary',
            bgcolor: 'action.hover',
            '&:hover': { bgcolor: 'action.selected' }
          }}
        >
          <i className='ri-close-line' />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 5 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 14px rgba(var(--mui-palette-warning-mainChannel) / 0.35)'
            }}
          >
            <ClipboardList size={26} color='white' />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
              {isAr ? item.nameAr : item.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
              <Typography variant='caption' color='text.secondary'>
                {ts?.listTitle ?? 'Work Permit Template'}
              </Typography>
              <Box
                component='span'
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1.25,
                  py: 0.2,
                  borderRadius: '20px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  ...(item.isActive
                    ? { color: 'success.dark', bgcolor: 'success.lighter' }
                    : { color: 'text.secondary', bgcolor: 'action.hover' })
                }}
              >
                <i
                  className={item.isActive ? 'ri-checkbox-circle-fill' : 'ri-close-circle-line'}
                  style={{ fontSize: 10, marginInlineEnd: 3 }}
                />
                {item.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ── Tabs ── */}
      <DialogContent sx={{ p: 0 }}>
        <Paper sx={{ borderRadius: 0, border: 'none' }}>
          <TabContext value={activeTab}>
            <TabList
              onChange={(_, v) => setActiveTab(v)}
              variant='scrollable'
              scrollButtons='auto'
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                px: 1,
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  py: 1.5,
                  px: 2.5,
                  minHeight: 48
                }
              }}
              TabIndicatorProps={{ sx: { bgcolor: 'warning.main' } }}
            >
              <Tab
                value='0'
                iconPosition='start'
                label={t?.detail?.tabs?.overview ?? 'Overview'}
                icon={
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      bgcolor: 'info.lighter',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Info size={14} style={{ color: 'var(--mui-palette-info-main)' }} />
                  </Box>
                }
              />
              <Tab
                value='1'
                iconPosition='start'
                label={ts?.sections?.permitTypesTitle ?? 'Permit Types'}
                icon={
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      bgcolor: 'primary.lighter',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Tags size={14} style={{ color: 'var(--mui-palette-primary-main)' }} />
                  </Box>
                }
              />
              <Tab
                value='2'
                iconPosition='start'
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {t?.detail?.tabs?.requirements ?? 'Requirements'}
                    {item.requirements?.length > 0 && (
                      <Chip
                        size='small'
                        label={item.requirements.length}
                        sx={{
                          height: 18,
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          bgcolor: 'warning.lighter',
                          color: 'warning.dark',
                          '& .MuiChip-label': { px: 0.75 }
                        }}
                      />
                    )}
                  </Box>
                }
                icon={
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      bgcolor: 'warning.lighter',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <ListChecks size={14} style={{ color: 'var(--mui-palette-warning-main)' }} />
                  </Box>
                }
              />
              <Tab
                value='3'
                iconPosition='start'
                label={ts?.formData?.sectionTitle ?? 'Form Data'}
                icon={
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      bgcolor: 'success.lighter',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Eye size={14} style={{ color: 'var(--mui-palette-success-main)' }} />
                  </Box>
                }
              />
            </TabList>

            {/* ── Tab 0: Overview ── */}
            <TabPanel value='0' sx={{ px: 3, py: 3 }}>
              <Stack spacing={3}>
                {/* Basic info card */}
                <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                  <CardContent>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant='h6' fontWeight={700} color='text.primary'>
                        {isAr ? item.nameAr : item.name}
                      </Typography>
                      {(isAr ? item.descriptionAr : item.description) && (
                        <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
                          {isAr ? item.descriptionAr : item.description}
                        </Typography>
                      )}
                    </Box>

                    <Grid container spacing={1}>
                      {/* EN name / AR name (other lang) */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <DetailItem
                          icon={<i className='ri-translate-2' style={{ fontSize: 15, opacity: 0.6 }} />}
                          label={ts?.fields?.nameEn ?? 'Name (EN)'}
                          value={item.name}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <DetailItem
                          icon={<i className='ri-translate-2' style={{ fontSize: 15, opacity: 0.6 }} />}
                          label={ts?.fields?.nameAr ?? 'Name (AR)'}
                          value={item.nameAr}
                        />
                      </Grid>
                      {item.description && (
                        <Grid size={{ xs: 12, md: 6 }}>
                          <DetailItem
                            icon={<i className='ri-file-text-line' style={{ fontSize: 15, opacity: 0.6 }} />}
                            label={ts?.fields?.descriptionEn ?? 'Description (EN)'}
                            value={item.description}
                          />
                        </Grid>
                      )}
                      {item.descriptionAr && (
                        <Grid size={{ xs: 12, md: 6 }}>
                          <DetailItem
                            icon={<i className='ri-file-text-line' style={{ fontSize: 15, opacity: 0.6 }} />}
                            label={ts?.fields?.descriptionAr ?? 'Description (AR)'}
                            value={item.descriptionAr}
                          />
                        </Grid>
                      )}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <DetailItem
                          icon={<i className='ri-calendar-line' style={{ fontSize: 15, opacity: 0.6 }} />}
                          label={ts?.columns?.createdAt ?? 'Created At'}
                          value={fmt(item.createdAt)}
                        />
                      </Grid>
                      {item.createdByName && (
                        <Grid size={{ xs: 12, md: 6 }}>
                          <DetailItem
                            icon={<i className='ri-user-line' style={{ fontSize: 15, opacity: 0.6 }} />}
                            label={isAr ? 'أنشئ بواسطة' : 'Created By'}
                            value={item.createdByName}
                          />
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                </Card>

                {/* Summary stats row */}
                <Grid container spacing={2}>
                  <Grid size={{ xs: 4 }}>
                    <Card
                      elevation={0}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px',
                        textAlign: 'center',
                        p: 2
                      }}
                    >
                      <Typography variant='h5' fontWeight={700} color='primary.main'>
                        {item.permitTypes?.length ?? 0}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {ts?.sections?.permitTypesTitle ?? 'Permit Types'}
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Card
                      elevation={0}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px',
                        textAlign: 'center',
                        p: 2
                      }}
                    >
                      <Typography variant='h5' fontWeight={700} color='warning.main'>
                        {item.requirements?.length ?? 0}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {ts?.sections?.requirementsTitle ?? 'Requirements'}
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Card
                      elevation={0}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px',
                        textAlign: 'center',
                        p: 2
                      }}
                    >
                      <Typography
                        variant='h5'
                        fontWeight={700}
                        color={item.isActive ? 'success.main' : 'text.disabled'}
                      >
                        {item.isActive ? (
                          <i className='ri-checkbox-circle-fill' />
                        ) : (
                          <i className='ri-close-circle-line' />
                        )}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {item.isActive ? (tc?.active ?? 'Active') : (tc?.inactive ?? 'Inactive')}
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>
              </Stack>
            </TabPanel>

            {/* ── Tab 1: Permit Types ── */}
            <TabPanel value='1' sx={{ px: 3, py: 3 }}>
              {!item.permitTypes || item.permitTypes.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Tags size={36} style={{ opacity: 0.25 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {isAr ? 'لا توجد أنواع تصاريح مرتبطة' : 'No permit types associated'}
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={1.5}>
                  {item.permitTypes.map(pt => (
                    <Grid key={pt.id} size={{ xs: 12, sm: 6 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          p: 2,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'background.paper',
                          '&:hover': { borderColor: 'primary.light', bgcolor: 'primary.lighter' },
                          transition: 'all 0.15s'
                        }}
                      >
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '8px',
                            bgcolor: 'primary.lighter',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <i
                            className='ri-price-tag-3-line'
                            style={{ fontSize: 15, color: 'var(--mui-palette-primary-main)' }}
                          />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant='body2' fontWeight={700} noWrap>
                            {isAr ? pt.nameAr : pt.name}
                          </Typography>
                          {(isAr ? pt.name : pt.nameAr) && (
                            <Typography variant='caption' color='text.secondary' noWrap>
                              {isAr ? pt.name : pt.nameAr}
                            </Typography>
                          )}
                        </Box>
                        <Chip
                          size='small'
                          label={`#${pt.displayOrder || pt.id}`}
                          sx={{ ml: 'auto', height: 20, fontSize: '0.68rem', fontWeight: 600, flexShrink: 0 }}
                        />
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </TabPanel>

            {/* ── Tab 2: Requirements ── */}
            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              {!item.requirements || item.requirements.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <ListChecks size={36} style={{ opacity: 0.25 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {t?.detail?.noRequirements ?? 'No requirements defined'}
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {item.requirements.map((req, i) => (
                    <Box
                      key={i}
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        p: 2,
                        borderRadius: '12px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          [isAr ? 'right' : 'left']: 0,
                          width: '3px',
                          bgcolor: 'warning.main'
                        }
                      }}
                    >
                      <Box
                        sx={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          bgcolor: 'warning.lighter',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Typography variant='caption' fontWeight={700} color='warning.dark'>
                          {i + 1}
                        </Typography>
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        {(isAr ? req.categoryAr : req.category) && (
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            fontWeight={700}
                            sx={{
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              fontSize: '0.68rem',
                              display: 'block'
                            }}
                          >
                            {isAr ? req.categoryAr : req.category}
                          </Typography>
                        )}
                        <Typography variant='body2' fontWeight={600} sx={{ mt: 0.25 }}>
                          {(isAr ? req.nameAr : req.name) || '—'}
                        </Typography>
                        {(isAr ? req.name : req.nameAr) && (
                          <Typography variant='caption' color='text.disabled'>
                            {isAr ? req.name : req.nameAr}
                          </Typography>
                        )}
                      </Box>
                      {req.displayOrder !== undefined && req.displayOrder > 0 && (
                        <Chip
                          size='small'
                          label={req.displayOrder}
                          sx={{ ml: 'auto', height: 20, fontSize: '0.68rem', fontWeight: 600, flexShrink: 0 }}
                        />
                      )}
                    </Box>
                  ))}
                </Stack>
              )}
            </TabPanel>

            {/* ── Tab 3: Form Data ── */}
            <TabPanel value='3' sx={{ px: 3, py: 3 }}>
              <FormDataSection formData={item.formData} isAr={isAr} t={t} />
              {(!item.formData || Object.keys((item.formData as object) ?? {}).length === 0) && (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <HardHat size={36} style={{ opacity: 0.25 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {isAr ? 'لا توجد بيانات نموذج محددة' : 'No form data defined'}
                  </Typography>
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

'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Grid,
  Chip,
  Divider,
  Card,
  CardContent,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useTheme, alpha } from '@mui/material/styles'

import type { EvacuationTemplateDto } from '../../module2/evacuations/types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import {
  deleteEvacuationTemplateAction,
  toggleEvacuationTemplateAction
} from '@/server/actions/evacuationTemplateActions'
import AddEvacuationTemplateModal from './AddEvacuationTemplateModal'

// ─── Section card ─────────────────────────────────────────────────────────────

const SectionCard = ({
  icon,
  color,
  title,
  count,
  children
}: {
  icon: string
  color: string
  title: string
  count: number
  children: React.ReactNode
}) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2.5,
        py: 1.5,
        bgcolor: 'action.hover',
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '8px',
          background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 15, color: 'white' }} />
      </Box>
      <Typography variant='subtitle2' fontWeight={700}>
        {title}
      </Typography>
      <Chip
        label={count}
        size='small'
        color={color as any}
        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, ml: 'auto' }}
      />
    </Box>
    <CardContent sx={{ p: 2 }}>{children}</CardContent>
  </Card>
)

// ─── Empty section ────────────────────────────────────────────────────────────

const EmptySection = ({ message }: { message: string }) => (
  <Box sx={{ textAlign: 'center', py: 3 }}>
    <i className='ri-inbox-line' style={{ fontSize: 28, opacity: 0.2 }} />
    <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mt: 0.5 }}>
      {message}
    </Typography>
  </Box>
)

// ─── Main component ───────────────────────────────────────────────────────────

type Props = {
  template: EvacuationTemplateDto
  onRefresh: () => void
  onDelete?: () => void
}

const EvacuationTemplateOverview = ({ template, onRefresh, onDelete }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const theme = useTheme()
  const t = useEvacuationTranslations()
  const tf = t.templates

  const [activeTab, setActiveTab] = useState('procedures')
  const [editOpen, setEditOpen] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const handleToggle = async () => {
    setToggling(true)
    const result = await toggleEvacuationTemplateAction(template.id, !template.isActive)

    setToggling(false)
    if (result.success) {
      showSnackbar(tf.list.snackbar.toggled, 'success')
      onRefresh()
    } else showSnackbar(result.error ?? tf.list.snackbar.toggleFailed, 'error')
  }

  const handleDelete = async () => {
    setDeleting(true)
    const result = await deleteEvacuationTemplateAction(template.id)

    setDeleting(false)
    setDeleteOpen(false)
    if (result.success) {
      showSnackbar(tf.list.delete.success, 'success')
      onDelete?.()
    } else showSnackbar(result.error ?? tf.list.delete.failed, 'error')
  }

  const procedures = (template.generalProcedures ?? []).filter(p => p && p.step)
  const assemblyPoints = (template.assemblyPoints ?? []).filter(a => a && a.name)
  const channels = (template.communicationChannels ?? []).filter(c => c && c.channel)
  const roles = (template.roles ?? []).filter(r => r && r.roleName)

  return (
    <Box>
      {/* ── Header card ─────────────────────────────────────────────────── */}
      <Card sx={{ border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '14px',
                  background:
                    'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.warning.main, 0.3)}`
                }}
              >
                <i className='ri-file-list-3-line' style={{ fontSize: 24, color: 'white' }} />
              </Box>
              <Box>
                <Typography variant='h5' fontWeight={700}>
                  {isAr ? template.nameAr || template.name : template.name}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {isAr ? template.name : template.nameAr}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75, flexWrap: 'wrap' }}>
                  <Chip
                    size='small'
                    icon={<i className='ri-alarm-warning-line' style={{ fontSize: 11 }} />}
                    label={isAr ? template.emergencyTypeAr || template.emergencyType : template.emergencyType}
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'error.dark',
                      bgcolor: 'error.lighter'
                    }}
                  />
                  <Chip
                    size='small'
                    label={template.isActive ? t.common.active : t.common.inactive}
                    color={template.isActive ? 'success' : 'default'}
                    sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
                  />
                  <Typography variant='caption' color='text.disabled'>
                    {new Date(template.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title={template.isActive ? t.templates.list.deactivate : t.templates.list.activate} arrow>
                <IconButton
                  size='small'
                  onClick={handleToggle}
                  disabled={toggling}
                  sx={{ bgcolor: 'action.hover', borderRadius: '8px' }}
                >
                  {toggling ? (
                    <CircularProgress size={16} />
                  ) : (
                    <i
                      className={template.isActive ? 'ri-toggle-fill' : 'ri-toggle-line'}
                      style={{ fontSize: 18, color: template.isActive ? 'var(--mui-palette-success-main)' : undefined }}
                    />
                  )}
                </IconButton>
              </Tooltip>
              <Tooltip title={t.common.edit} arrow>
                <IconButton
                  size='small'
                  color='warning'
                  onClick={() => setEditOpen(true)}
                  sx={{ bgcolor: alpha(theme.palette.warning.main, 0.08), borderRadius: '8px' }}
                >
                  <i className='ri-edit-line' style={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={t.common.delete} arrow>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() => setDeleteOpen(true)}
                  sx={{ bgcolor: alpha(theme.palette.error.main, 0.08), borderRadius: '8px' }}
                >
                  <i className='ri-delete-bin-line' style={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Stats row */}
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            {[
              {
                label: t.templates.form.proceduresSection,
                value: procedures.length,
                color: 'info.main',
                icon: 'ri-list-ordered'
              },
              {
                label: t.templates.form.assemblySection,
                value: assemblyPoints.length,
                color: 'success.main',
                icon: 'ri-map-pin-2-line'
              },
              {
                label: t.templates.form.channelsSection,
                value: channels.length,
                color: 'secondary.main',
                icon: 'ri-phone-line'
              },
              { label: t.templates.form.rolesSection, value: roles.length, color: 'warning.main', icon: 'ri-team-line' }
            ].map(stat => (
              <Box key={stat.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i
                  className={stat.icon}
                  style={{ fontSize: 16, color: `var(--mui-palette-${stat.color.replace('.', '-')})` }}
                />
                <Typography variant='h6' fontWeight={800} color={stat.color}>
                  {stat.value}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent>
          <TabContext value={activeTab}>
            <TabList onChange={(_, v) => setActiveTab(v)} variant='scrollable' scrollButtons='auto'>
              <Tab
                icon={<i className='ri-list-ordered' />}
                iconPosition='start'
                label={`${t.templates.form.proceduresSection} (${procedures.length})`}
                value='procedures'
              />
              <Tab
                icon={<i className='ri-map-pin-2-line' />}
                iconPosition='start'
                label={`${t.templates.form.assemblySection} (${assemblyPoints.length})`}
                value='assembly'
              />
              <Tab
                icon={<i className='ri-phone-line' />}
                iconPosition='start'
                label={`${t.templates.form.channelsSection} (${channels.length})`}
                value='channels'
              />
              <Tab
                icon={<i className='ri-team-line' />}
                iconPosition='start'
                label={`${t.templates.form.rolesSection} (${roles.length})`}
                value='roles'
              />
            </TabList>

            {/* General Procedures */}
            <TabPanel value='procedures' sx={{ px: 0 }}>
              {procedures.length === 0 ? (
                <EmptySection message={t.templates.list.noItems} />
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {procedures
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((proc, i) => (
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 2,
                          p: 1.5,
                          borderRadius: '10px',
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'action.hover'
                        }}
                      >
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            bgcolor: 'info.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <Typography variant='caption' fontWeight={800} color='info.dark'>
                            {proc.order ?? i + 1}
                          </Typography>
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? proc.stepAr || proc.step : proc.step}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {isAr ? proc.step : proc.stepAr}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                </Box>
              )}
            </TabPanel>

            {/* Assembly Points */}
            <TabPanel value='assembly' sx={{ px: 0 }}>
              {assemblyPoints.length === 0 ? (
                <EmptySection message={t.templates.list.noItems} />
              ) : (
                <Grid container spacing={2}>
                  {assemblyPoints.map((ap, i) => (
                    <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'success.light',
                          bgcolor: 'success.lighter'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <i
                            className='ri-map-pin-2-fill'
                            style={{ fontSize: 16, color: 'var(--mui-palette-success-main)' }}
                          />
                          <Typography variant='body2' fontWeight={700} color='success.dark'>
                            {isAr ? ap.nameAr || ap.name : ap.name}
                          </Typography>
                        </Box>
                        <Typography variant='caption' color='text.secondary'>
                          {isAr ? ap.name : ap.nameAr}
                        </Typography>
                        {ap.location && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            <i className='ri-map-pin-line' style={{ fontSize: 12, opacity: 0.5 }} />
                            <Typography variant='caption' color='text.disabled'>
                              {ap.location}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </TabPanel>

            {/* Communication Channels */}
            <TabPanel value='channels' sx={{ px: 0 }}>
              {channels.length === 0 ? (
                <EmptySection message={t.templates.list.noItems} />
              ) : (
                <Grid container spacing={2}>
                  {channels.map((ch, i) => (
                    <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'action.hover'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <i
                            className='ri-phone-fill'
                            style={{ fontSize: 16, color: 'var(--mui-palette-secondary-main)' }}
                          />
                          <Typography variant='body2' fontWeight={700}>
                            {isAr ? ch.channelAr || ch.channel : ch.channel}
                          </Typography>
                        </Box>
                        <Typography variant='caption' color='text.secondary'>
                          {isAr ? ch.channel : ch.channelAr}
                        </Typography>
                        {ch.contact && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            <i className='ri-contacts-line' style={{ fontSize: 12, opacity: 0.5 }} />
                            <Typography variant='caption' color='text.disabled'>
                              {ch.contact}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </TabPanel>

            {/* Roles */}
            <TabPanel value='roles' sx={{ px: 0 }}>
              {roles.length === 0 ? (
                <EmptySection message={t.templates.list.noItems} />
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {roles
                    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
                    .map((role, ri) => (
                      <Accordion
                        key={ri}
                        defaultExpanded={ri === 0}
                        elevation={0}
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: '12px !important',
                          '&:before': { display: 'none' }
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<i className='ri-arrow-down-s-line' />}
                          sx={{ bgcolor: 'action.hover', borderRadius: '12px' }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                bgcolor: 'warning.lighter',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <Typography variant='caption' fontWeight={800} color='warning.dark'>
                                {role.displayOrder ?? ri + 1}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant='body2' fontWeight={700}>
                                {isAr ? role.roleNameAr || role.roleName : role.roleName}
                              </Typography>
                              <Typography variant='caption' color='text.secondary'>
                                {isAr ? role.roleName : role.roleNameAr}
                              </Typography>
                            </Box>
                            <Chip
                              size='small'
                              label={`${(role.procedures ?? []).filter(p => p && p.step).length} ${t.form.templateSection.countProcedures}`}
                              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600, ml: 1 }}
                            />
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 2 }}>
                          {(role.procedures ?? []).filter(p => p && p.step).length === 0 ? (
                            <EmptySection message={t.templates.list.noItems} />
                          ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              {(role.procedures ?? [])
                                .filter(p => p && p.step)
                                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                                .map((proc, pi) => (
                                  <Box
                                    key={pi}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'flex-start',
                                      gap: 1.5,
                                      p: 1.25,
                                      borderRadius: '8px',
                                      bgcolor: 'background.paper',
                                      border: '1px solid',
                                      borderColor: 'divider'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        width: 22,
                                        height: 22,
                                        borderRadius: '50%',
                                        bgcolor: 'warning.lighter',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                      }}
                                    >
                                      <Typography
                                        variant='caption'
                                        fontWeight={800}
                                        color='warning.dark'
                                        sx={{ fontSize: '0.6rem' }}
                                      >
                                        {proc.order ?? pi + 1}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant='body2' fontWeight={600}>
                                        {isAr ? proc.stepAr || proc.step : proc.step}
                                      </Typography>
                                      <Typography variant='caption' color='text.secondary'>
                                        {isAr ? proc.step : proc.stepAr}
                                      </Typography>
                                    </Box>
                                  </Box>
                                ))}
                            </Box>
                          )}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                </Box>
              )}
            </TabPanel>
          </TabContext>
        </CardContent>
      </Card>

      {/* Edit modal */}
      <AddEvacuationTemplateModal
        open={editOpen}
        item={template}
        onClose={() => setEditOpen(false)}
        onSuccess={() => {
          showSnackbar(tf.list.snackbar.updated, 'success')
          onRefresh()
        }}
      />

      {/* Delete confirmation */}
      <Dialog
        open={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        maxWidth='xs'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '14px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{tf.list.delete.title}</DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary'>
            {tf.list.delete.message}
          </Typography>
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'warning.lighter',
              border: '1px solid',
              borderColor: 'warning.light'
            }}
          >
            <Typography variant='body2' color='warning.dark' fontWeight={600}>
              ⚠ {isAr ? template.nameAr || template.name : template.name}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {isAr ? template.emergencyTypeAr || template.emergencyType : template.emergencyType}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={() => setDeleteOpen(false)}
            disabled={deleting}
            color='inherit'
            sx={{ borderRadius: '10px' }}
          >
            {t.common.cancel}
          </Button>
          <Button
            onClick={handleDelete}
            variant='contained'
            color='error'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={14} color='inherit' /> : <i className='ri-delete-bin-line' />}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            {deleting ? t.common.deleting : t.common.delete}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default EvacuationTemplateOverview

'use client'

import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider,
  IconButton,
  Tooltip,
  Paper,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material'

import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import {
  createEvacuationTemplateAction,
  updateEvacuationTemplateAction
} from '@/server/actions/evacuationTemplateActions'
import type {
  EvacuationTemplateDto,
  EvacuationTemplateRole,
  ProcedureDto,
  AssemblyPointDto,
  CommunicationChannelDto
} from '../../module2/evacuations/types/evacuation-contracts'

// ─── Field style ──────────────────────────────────────────────────────────────
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'warning.light' },
    '&.Mui-focused fieldset': { borderColor: 'warning.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-warning-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

// ─── Section header ───────────────────────────────────────────────────────────
const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 2,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '12px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.3)`
      }}
    >
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// ─── Empty factories ──────────────────────────────────────────────────────────
const emptyProcedure = (order: number): ProcedureDto => ({ step: '', stepAr: '', order })
const emptyAssemblyPoint = (): AssemblyPointDto => ({ name: '', nameAr: '', location: null })
const emptyChannel = (): CommunicationChannelDto => ({ channel: '', channelAr: '', contact: null })

const emptyRole = (displayOrder: number): EvacuationTemplateRole => ({
  roleName: '',
  roleNameAr: '',
  displayOrder,
  procedures: [emptyProcedure(1)]
})

// ─── Types ────────────────────────────────────────────────────────────────────
type Props = {
  open: boolean
  item: EvacuationTemplateDto | null
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = { name: '', nameAr: '', emergencyType: '', emergencyTypeAr: '', isActive: true }

// ─── Component ────────────────────────────────────────────────────────────────
const AddEvacuationTemplateModal = ({ open, item, onClose, onSuccess }: Props) => {
  const t = useEvacuationTranslations()
  const tf = t.templates.form
  const tc = t.common
  const isEdit = !!item

  const [form, setForm] = useState(emptyForm)
  const [procedures, setProcedures] = useState<ProcedureDto[]>([emptyProcedure(1)])
  const [assemblyPoints, setAssemblyPoints] = useState<AssemblyPointDto[]>([emptyAssemblyPoint()])
  const [channels, setChannels] = useState<CommunicationChannelDto[]>([emptyChannel()])
  const [roles, setRoles] = useState<EvacuationTemplateRole[]>([emptyRole(1)])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Populate form when editing
  useEffect(() => {
    if (!open) return

    if (item) {
      setForm({
        name: item.name,
        nameAr: item.nameAr,
        emergencyType: item.emergencyType,
        emergencyTypeAr: item.emergencyTypeAr,
        isActive: item.isActive
      })
      setProcedures(item.generalProcedures?.length ? item.generalProcedures : [emptyProcedure(1)])
      setAssemblyPoints(item.assemblyPoints?.length ? item.assemblyPoints : [emptyAssemblyPoint()])
      setChannels(item.communicationChannels?.length ? item.communicationChannels : [emptyChannel()])
      setRoles(item.roles?.length ? item.roles : [emptyRole(1)])
    } else {
      setForm(emptyForm)
      setProcedures([emptyProcedure(1)])
      setAssemblyPoints([emptyAssemblyPoint()])
      setChannels([emptyChannel()])
      setRoles([emptyRole(1)])
    }

    setErrors({})
  }, [open, item])

  const validate = () => {
    const e: Record<string, string> = {}

    if (!form.name.trim()) e.name = tf.validation.nameRequired
    if (!form.nameAr.trim()) e.nameAr = tf.validation.nameArRequired
    if (!form.emergencyType.trim()) e.emergencyType = tf.validation.emergencyTypeRequired
    if (!form.emergencyTypeAr.trim()) e.emergencyTypeAr = tf.validation.emergencyTypeArRequired
    setErrors(e)
    
return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)

    const payload = {
      name: form.name.trim(),
      nameAr: form.nameAr.trim(),
      emergencyType: form.emergencyType.trim(),
      emergencyTypeAr: form.emergencyTypeAr.trim(),
      generalProcedures: procedures.filter(p => p.step.trim()),
      assemblyPoints: assemblyPoints.filter(a => a.name.trim()),
      communicationChannels: channels.filter(c => c.channel.trim()),
      roles: roles
        .filter(r => r.roleName.trim())
        .map((r, i) => ({
          ...r,
          displayOrder: i + 1,
          procedures: r.procedures.filter(p => p.step.trim()).map((p, j) => ({ ...p, order: j + 1 }))
        }))
    }

    const result = isEdit
      ? await updateEvacuationTemplateAction(item!.id, { ...payload, id: item!.id, isActive: form.isActive })
      : await createEvacuationTemplateAction(payload)

    setSaving(false)
    if (result.success) {
      onSuccess()
      onClose()
    } else setErrors({ _global: result.error ?? 'Failed to save' })
  }

  // ── Procedure helpers ──────────────────────────────────────────────────────
  const updateProc = (i: number, field: keyof ProcedureDto, val: string | number) =>
    setProcedures(prev => prev.map((p, idx) => (idx === i ? { ...p, [field]: val } : p)))

  const addProc = () => setProcedures(prev => [...prev, emptyProcedure(prev.length + 1)])
  const removeProc = (i: number) => setProcedures(prev => prev.filter((_, idx) => idx !== i))

  // ── Assembly point helpers ─────────────────────────────────────────────────
  const updateAP = (i: number, field: keyof AssemblyPointDto, val: string) =>
    setAssemblyPoints(prev => prev.map((a, idx) => (idx === i ? { ...a, [field]: val } : a)))

  const addAP = () => setAssemblyPoints(prev => [...prev, emptyAssemblyPoint()])
  const removeAP = (i: number) => setAssemblyPoints(prev => prev.filter((_, idx) => idx !== i))

  // ── Channel helpers ────────────────────────────────────────────────────────
  const updateCh = (i: number, field: keyof CommunicationChannelDto, val: string) =>
    setChannels(prev => prev.map((c, idx) => (idx === i ? { ...c, [field]: val } : c)))

  const addCh = () => setChannels(prev => [...prev, emptyChannel()])
  const removeCh = (i: number) => setChannels(prev => prev.filter((_, idx) => idx !== i))

  // ── Role helpers ───────────────────────────────────────────────────────────
  const updateRole = (i: number, field: keyof Omit<EvacuationTemplateRole, 'procedures'>, val: string | number) =>
    setRoles(prev => prev.map((r, idx) => (idx === i ? { ...r, [field]: val } : r)))

  const addRole = () => setRoles(prev => [...prev, emptyRole(prev.length + 1)])
  const removeRole = (i: number) => setRoles(prev => prev.filter((_, idx) => idx !== i))

  const updateRoleProc = (ri: number, pi: number, field: keyof ProcedureDto, val: string | number) =>
    setRoles(prev =>
      prev.map((r, idx) =>
        idx === ri ? { ...r, procedures: r.procedures.map((p, pidx) => (pidx === pi ? { ...p, [field]: val } : p)) } : r
      )
    )

  const addRoleProc = (ri: number) =>
    setRoles(prev =>
      prev.map((r, idx) =>
        idx === ri ? { ...r, procedures: [...r.procedures, emptyProcedure(r.procedures.length + 1)] } : r
      )
    )

  const removeRoleProc = (ri: number, pi: number) =>
    setRoles(prev =>
      prev.map((r, idx) => (idx === ri ? { ...r, procedures: r.procedures.filter((_, pidx) => pidx !== pi) } : r))
    )

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth='lg'
      fullWidth
      scroll='paper'
      slotProps={{ paper: { sx: { borderRadius: '20px', boxShadow: '0 24px 64px rgba(0,0,0,0.12)' } } }}
    >
      {/* Title */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          py: 2,
          px: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          borderLeft: '4px solid',
          borderLeftColor: 'warning.main'
        }}
      >
        <i className='ri-file-list-3-line' style={{ fontSize: 20, color: 'var(--mui-palette-warning-main)' }} />
        <Typography variant='h6' fontWeight={700} component='span'>
          {isEdit ? tf.editTitle : tf.addTitle}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }}>
        {errors._global && (
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'error.lighter',
              border: '1px solid',
              borderColor: 'error.light'
            }}
          >
            <Typography variant='body2' color='error.main'>
              {errors._global}
            </Typography>
          </Box>
        )}

        {/* ── 1. Basic Info ─────────────────────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-information-line'
            color='warning'
            title={tf.basicSection}
            subtitle={tf.basicSectionSubtitle}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={tf.name}
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                error={!!errors.name}
                helperText={errors.name}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={tf.nameAr}
                value={form.nameAr}
                onChange={e => setForm(p => ({ ...p, nameAr: e.target.value }))}
                error={!!errors.nameAr}
                helperText={errors.nameAr}
                slotProps={{ htmlInput: { dir: 'rtl' } }}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={tf.emergencyType}
                value={form.emergencyType}
                onChange={e => setForm(p => ({ ...p, emergencyType: e.target.value }))}
                error={!!errors.emergencyType}
                helperText={errors.emergencyType}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={tf.emergencyTypeAr}
                value={form.emergencyTypeAr}
                onChange={e => setForm(p => ({ ...p, emergencyTypeAr: e.target.value }))}
                error={!!errors.emergencyTypeAr}
                helperText={errors.emergencyTypeAr}
                slotProps={{ htmlInput: { dir: 'rtl' } }}
                sx={fieldSx}
              />
            </Grid>
            {isEdit && (
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.isActive}
                      onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                      color='warning'
                    />
                  }
                  label={
                    <Typography variant='body2' fontWeight={600}>
                      {form.isActive ? tc.active : tc.inactive}
                    </Typography>
                  }
                />
              </Grid>
            )}
          </Grid>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── 2. General Procedures ─────────────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-list-ordered'
            color='info'
            title={tf.proceduresSection}
            subtitle={tf.proceduresSectionSubtitle}
          />
          {procedures.map((proc, i) => (
            <Paper
              key={i}
              elevation={0}
              sx={{
                border: '1.5px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                p: 2,
                mb: 1.5,
                bgcolor: 'action.hover'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Chip
                  label={`${tf.stepLabel} ${i + 1}`}
                  size='small'
                  color='info'
                  variant='outlined'
                  sx={{ fontWeight: 700 }}
                />
                {procedures.length > 1 && (
                  <Tooltip title={tc.delete}>
                    <IconButton size='small' color='error' onClick={() => removeProc(i)}>
                      <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.stepEn}
                    value={proc.step}
                    onChange={e => updateProc(i, 'step', e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.stepAr}
                    value={proc.stepAr}
                    onChange={e => updateProc(i, 'stepAr', e.target.value)}
                    slotProps={{ htmlInput: { dir: 'rtl' } }}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </Paper>
          ))}
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={addProc}
            sx={{ borderRadius: '10px', borderStyle: 'dashed', borderColor: 'info.main', color: 'info.main' }}
          >
            {tf.addStep}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── 3. Assembly Points ────────────────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-map-pin-2-line'
            color='success'
            title={tf.assemblySection}
            subtitle={tf.assemblySectionSubtitle}
          />
          {assemblyPoints.map((ap, i) => (
            <Paper
              key={i}
              elevation={0}
              sx={{
                border: '1.5px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                p: 2,
                mb: 1.5,
                bgcolor: 'action.hover'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Chip
                  label={`${tf.assemblyPointLabel} ${i + 1}`}
                  size='small'
                  color='success'
                  variant='outlined'
                  sx={{ fontWeight: 700 }}
                />
                {assemblyPoints.length > 1 && (
                  <Tooltip title={tc.delete}>
                    <IconButton size='small' color='error' onClick={() => removeAP(i)}>
                      <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.apNameEn}
                    value={ap.name}
                    onChange={e => updateAP(i, 'name', e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.apNameAr}
                    value={ap.nameAr}
                    onChange={e => updateAP(i, 'nameAr', e.target.value)}
                    slotProps={{ htmlInput: { dir: 'rtl' } }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.apLocation}
                    value={ap.location ?? ''}
                    onChange={e => updateAP(i, 'location', e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </Paper>
          ))}
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={addAP}
            sx={{ borderRadius: '10px', borderStyle: 'dashed', borderColor: 'success.main', color: 'success.main' }}
          >
            {tf.addAssemblyPoint}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── 4. Communication Channels ─────────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-phone-line'
            color='secondary'
            title={tf.channelsSection}
            subtitle={tf.channelsSectionSubtitle}
          />
          {channels.map((ch, i) => (
            <Paper
              key={i}
              elevation={0}
              sx={{
                border: '1.5px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                p: 2,
                mb: 1.5,
                bgcolor: 'action.hover'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Chip
                  label={`${tf.channelLabel} ${i + 1}`}
                  size='small'
                  color='secondary'
                  variant='outlined'
                  sx={{ fontWeight: 700 }}
                />
                {channels.length > 1 && (
                  <Tooltip title={tc.delete}>
                    <IconButton size='small' color='error' onClick={() => removeCh(i)}>
                      <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.channelEn}
                    value={ch.channel}
                    onChange={e => updateCh(i, 'channel', e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.channelAr}
                    value={ch.channelAr}
                    onChange={e => updateCh(i, 'channelAr', e.target.value)}
                    slotProps={{ htmlInput: { dir: 'rtl' } }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size='small'
                    label={tf.channelContact}
                    value={ch.contact ?? ''}
                    onChange={e => updateCh(i, 'contact', e.target.value)}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </Paper>
          ))}
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={addCh}
            sx={{ borderRadius: '10px', borderStyle: 'dashed', borderColor: 'secondary.main', color: 'secondary.main' }}
          >
            {tf.addChannel}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── 5. Roles (complex nested) ─────────────────────────────────── */}
        <Box>
          <SectionHeader
            icon='ri-team-line'
            color='warning'
            title={tf.rolesSection}
            subtitle={tf.rolesSectionSubtitle}
          />
          {roles.map((role, ri) => (
            <Accordion
              key={ri}
              defaultExpanded={ri === 0}
              elevation={0}
              sx={{
                border: '1.5px solid',
                borderColor: 'divider',
                borderRadius: '12px !important',
                mb: 1.5,
                '&:before': { display: 'none' }
              }}
            >
              <AccordionSummary
                expandIcon={<i className='ri-arrow-down-s-line' />}
                sx={{ bgcolor: 'action.hover', borderRadius: '12px' }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                  <Chip label={`${tf.roleLabel} ${ri + 1}`} size='small' color='warning' sx={{ fontWeight: 700 }} />
                  {role.roleName && (
                    <Typography variant='body2' fontWeight={600}>
                      {role.roleName}
                    </Typography>
                  )}
                  {role.roleNameAr && (
                    <Typography variant='caption' color='text.secondary'>
                      {role.roleNameAr}
                    </Typography>
                  )}
                  <Box sx={{ ml: 'auto' }}>
                    {roles.length > 1 && (
                      <Tooltip title={tc.delete}>
                        <Box
                          component='span'
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            cursor: 'pointer',
                            color: 'error.main',
                            '&:hover': { bgcolor: 'error.lighter' }
                          }}
                          onClick={e => {
                            e.stopPropagation()
                            removeRole(ri)
                          }}
                        >
                          <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                        </Box>
                      </Tooltip>
                    )}
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 2 }}>
                {/* Role name fields */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size='small'
                      label={tf.roleNameEn}
                      value={role.roleName}
                      onChange={e => updateRole(ri, 'roleName', e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size='small'
                      label={tf.roleNameAr}
                      value={role.roleNameAr}
                      onChange={e => updateRole(ri, 'roleNameAr', e.target.value)}
                      slotProps={{ htmlInput: { dir: 'rtl' } }}
                      sx={fieldSx}
                    />
                  </Grid>
                </Grid>

                {/* Role procedures */}
                <Typography
                  variant='caption'
                  fontWeight={700}
                  color='text.secondary'
                  sx={{ textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 1 }}
                >
                  {tf.roleProcedures}
                </Typography>
                {role.procedures.map((proc, pi) => (
                  <Paper
                    key={pi}
                    elevation={0}
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '10px',
                      p: 1.5,
                      mb: 1,
                      bgcolor: 'background.paper'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant='caption' fontWeight={600} color='text.secondary'>
                        {tf.stepLabel} {pi + 1}
                      </Typography>
                      {role.procedures.length > 1 && (
                        <Tooltip title={tc.delete}>
                          <IconButton size='small' color='error' onClick={() => removeRoleProc(ri, pi)}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 13 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size='small'
                          label={tf.stepEn}
                          value={proc.step}
                          onChange={e => updateRoleProc(ri, pi, 'step', e.target.value)}
                          sx={fieldSx}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size='small'
                          label={tf.stepAr}
                          value={proc.stepAr}
                          onChange={e => updateRoleProc(ri, pi, 'stepAr', e.target.value)}
                          slotProps={{ htmlInput: { dir: 'rtl' } }}
                          sx={fieldSx}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
                <Button
                  variant='text'
                  size='small'
                  startIcon={<i className='ri-add-line' />}
                  onClick={() => addRoleProc(ri)}
                  sx={{ fontSize: '0.78rem', color: 'warning.main' }}
                >
                  {tf.addRoleProcedure}
                </Button>
              </AccordionDetails>
            </Accordion>
          ))}
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={addRole}
            sx={{ borderRadius: '10px', borderStyle: 'dashed', borderColor: 'warning.main', color: 'warning.main' }}
          >
            {tf.addRole}
          </Button>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={onClose} disabled={saving} sx={{ borderRadius: '10px' }}>
          {tc.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          color='warning'
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={14} color='inherit' /> : undefined}
          sx={{ borderRadius: '10px', fontWeight: 700 }}
        >
          {saving ? (t.form.actions.saving ?? 'Saving...') : (t.form.actions.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddEvacuationTemplateModal

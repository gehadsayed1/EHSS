'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { Box, Typography, TextField, Card, CardContent, Chip, CircularProgress, LinearProgress, alpha } from '@mui/material'
import { CheckCircle, Circle, ClipboardList, StickyNote } from 'lucide-react'
import { useTheme } from '@mui/material/styles'

import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { PermitRequirement } from '@/services/operations-safety-services/workPermits'
import { updatePermitRequirementAction } from '@/server/actions/workPermitActions'

interface Props {
  permitId: string
  requirements: PermitRequirement[]
  readOnly?: boolean
  onSuccess?: () => void
}

const RequirementsChecklist = ({ permitId, requirements, readOnly = false, onSuccess }: Props) => {
  const t = useWorkPermitTranslations()
  const theme = useTheme()

  const [checkedState, setCheckedState] = useState<Record<string, boolean>>({})
  const [toggling, setToggling] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const savedNotes = useRef<Record<string, string | null>>({})

  useEffect(() => {
    setCheckedState({})
    setToggling({})
    savedNotes.current = {}
  }, [permitId])

  const getChecked = (req: PermitRequirement) => checkedState[req.id] ?? req.isChecked

  const checkedCount = requirements.filter(getChecked).length
  const progress = requirements.length > 0 ? Math.round((checkedCount / requirements.length) * 100) : 0

  const handleToggle = useCallback(async (req: PermitRequirement) => {
    const reqId = req.id
    const newChecked = checkedState[reqId] ?? req.isChecked

    setCheckedState(prev => ({ ...prev, [reqId]: !newChecked }))
    setToggling(prev => ({ ...prev, [reqId]: true }))

    const result = await updatePermitRequirementAction(permitId, reqId, {
      isChecked: !newChecked,
      note: notes[reqId] ?? req.note
    })

    setToggling(prev => ({ ...prev, [reqId]: false }))

    if (result.success) {
      onSuccess?.()
    } else {
      setCheckedState(prev => ({ ...prev, [reqId]: newChecked }))
    }
  }, [permitId, checkedState, notes, onSuccess])

  const handleNoteBlur = useCallback(async (req: PermitRequirement) => {
    const localNote = notes[req.id] ?? null
    if (localNote === (savedNotes.current[req.id] ?? req.note ?? null)) return

    savedNotes.current[req.id] = localNote

    const result = await updatePermitRequirementAction(permitId, req.id, {
      note: localNote
    })

    if (result.success) {
      onSuccess?.()
    }
  }, [permitId, notes, onSuccess])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ClipboardList size={17} style={{ color: 'var(--mui-palette-info-main)' }} />
        </Box>
        <Box>
          <Typography variant='subtitle1' fontWeight={700}>{t?.requirements?.title ?? 'Safety Requirements'}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {t?.requirements?.subtitle ?? 'Check off completed safety requirements'}
          </Typography>
        </Box>
      </Box>

      {requirements.length > 0 && (
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary'>
              {checkedCount}/{requirements.length} completed
            </Typography>
            <Typography variant='caption' fontWeight={700} color={progress === 100 ? 'success.main' : 'warning.main'}>
              {progress}%
            </Typography>
          </Box>
          <LinearProgress
            variant='determinate'
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: alpha(theme.palette.divider, 0.4),
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                background: progress === 100
                  ? 'linear-gradient(90deg, var(--mui-palette-success-main), var(--mui-palette-success-light))'
                  : 'linear-gradient(90deg, var(--mui-palette-warning-main), var(--mui-palette-info-main))'
              }
            }}
          />
        </Box>
      )}

      {requirements.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 6 }}>
          <ClipboardList size={40} style={{ opacity: 0.2 }} />
          <Typography variant='body2' color='text.secondary'>
            {t?.detail?.noRequirements ?? 'No requirements defined'}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {requirements.map((req) => {
            const isChecked = getChecked(req)
            const isToggling = toggling[req.id] ?? false

            return (
              <Card
                key={req.id}
                elevation={0}
                sx={{
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: isChecked ? 'success.main' : 'divider',
                  bgcolor: isChecked ? alpha(theme.palette.success.light, 0.08) : 'background.paper',
                  opacity: readOnly ? 0.8 : 1,
                  transition: 'all 0.2s',
                  '&:hover': readOnly ? {} : { borderColor: isChecked ? 'success.dark' : 'primary.light', boxShadow: theme.shadows[1] },
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': isChecked ? {
                    content: '""',
                    position: 'absolute',
                    top: 0, left: 0, bottom: 0,
                    width: '3px',
                    background: 'linear-gradient(to bottom, var(--mui-palette-success-main), var(--mui-palette-success-light))'
                  } : {}
                }}
              >
                <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Box
                      onClick={() => !readOnly && !isToggling && handleToggle(req)}
                      sx={{
                        mt: 0.25, flexShrink: 0, cursor: readOnly ? 'default' : 'pointer',
                        color: isChecked ? 'success.main' : 'text.disabled',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                        '&:hover': readOnly ? {} : { color: isChecked ? 'success.dark' : 'primary.main', transform: 'scale(1.1)' }
                      }}
                    >
                      {isToggling ? (
                        <CircularProgress size={20} />
                      ) : isChecked ? (
                        <CheckCircle size={22} />
                      ) : (
                        <Circle size={22} />
                      )}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        {req.category && (
                          <Chip label={req.category} size='small' variant='outlined' sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600, borderRadius: '4px' }} />
                        )}
                        <Typography
                          variant='body2'
                          fontWeight={600}
                          sx={{
                            textDecoration: isChecked ? 'line-through' : 'none',
                            color: isChecked ? 'text.secondary' : 'text.primary'
                          }}
                        >
                          {req.name}
                        </Typography>
                      </Box>

                      {!readOnly && (
                        <TextField
                          size='small'
                          fullWidth
                          placeholder='Add a note...'
                          value={notes[req.id] ?? req.note ?? ''}
                          onChange={e => setNotes(prev => ({ ...prev, [req.id]: e.target.value }))}
                          onBlur={() => handleNoteBlur(req)}
                          slotProps={{
                            input: {
                              startAdornment: <StickyNote size={14} style={{ opacity: 0.4, marginRight: 6 }} />
                            }
                          }}
                          sx={{
                            mt: 0.75,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '8px',
                              fontSize: '0.8rem',
                              bgcolor: 'action.hover',
                              '& fieldset': { borderColor: 'transparent' },
                              '&:hover fieldset': { borderColor: 'divider' },
                              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '1.5px' }
                            }
                          }}
                        />
                      )}
                      {req.note && readOnly && (
                        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                          Note: {req.note}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}
    </Box>
  )
}

export default RequirementsChecklist

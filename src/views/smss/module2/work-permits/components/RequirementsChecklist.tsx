'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { Box, Typography, Checkbox, TextField, Paper, Chip, CircularProgress } from '@mui/material'
import { ClipboardList } from 'lucide-react'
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

  const [checkedState, setCheckedState] = useState<Record<string, boolean>>({})
  const [toggling, setToggling] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const savedNotes = useRef<Record<string, string | null>>({})

  useEffect(() => {
    setCheckedState({})
    setToggling({})
    savedNotes.current = {}
  }, [permitId])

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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ClipboardList size={20} />
        <Typography variant='h6' fontWeight={700}>{t?.requirements?.title ?? 'Safety Requirements'}</Typography>
      </Box>
      <Typography variant='body2' color='text.secondary'>
        {t?.requirements?.subtitle ?? 'Check off completed safety requirements'}
      </Typography>
      {requirements.length === 0 ? (
        <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
          {t?.detail?.noRequirements ?? 'No requirements defined'}
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {requirements.map((req) => {
            const isChecked = checkedState[req.id] ?? req.isChecked
            const isToggling = toggling[req.id] ?? false

            return (
              <Paper key={req.id} sx={{
                p: 2, borderRadius: 2, border: '1px solid',
                borderColor: isChecked ? 'success.main' : 'divider',
                bgcolor: isChecked ? 'success.lighter' : 'background.paper',
                opacity: readOnly ? 0.8 : 1,
                transition: 'all 0.15s ease'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <Checkbox
                    checked={isChecked}
                    onChange={() => handleToggle(req)}
                    disabled={readOnly || isToggling}
                    size='small'
                  />
                  {isToggling && (
                    <CircularProgress size={14} sx={{ mt: 0.5, ml: -0.5, mr: 0.5, flexShrink: 0 }} />
                  )}
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Chip label={req.category} size='small' variant='outlined' sx={{ height: 20, fontSize: '0.7rem' }} />
                      <Typography variant='body2' fontWeight={600}>{req.name}</Typography>
                    </Box>
                    {!readOnly && (
                      <TextField
                        size='small'
                        fullWidth
                        placeholder='Add note...'
                        value={notes[req.id] ?? req.note ?? ''}
                        onChange={e => setNotes(prev => ({ ...prev, [req.id]: e.target.value }))}
                        sx={{ mt: 0.5 }}
                        onBlur={() => handleNoteBlur(req)}
                      />
                    )}
                    {req.note && (
                      <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                        Note: {req.note}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Paper>
            )
          })}
        </Box>
      )}
    </Box>
  )
}

export default RequirementsChecklist

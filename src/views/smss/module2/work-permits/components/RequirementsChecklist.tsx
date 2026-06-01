'use client'

import { useState } from 'react'
import { Box, Typography, Checkbox, TextField, Button, Paper, Chip } from '@mui/material'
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
  const [notes, setNotes] = useState<Record<string, string>>({})

  const handleToggle = async (req: PermitRequirement) => {
    const result = await updatePermitRequirementAction(permitId, req.id, {
      isChecked: !req.isChecked,
      note: notes[req.id] ?? req.note
    })
    if (result.success && onSuccess) onSuccess()
  }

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
          {requirements.map((req) => (
            <Paper key={req.id} sx={{
              p: 2, borderRadius: 2, border: '1px solid',
              borderColor: req.isChecked ? 'success.main' : 'divider',
              bgcolor: req.isChecked ? 'success.lighter' : 'background.paper',
              opacity: readOnly ? 0.8 : 1
            }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Checkbox
                  checked={req.isChecked}
                  onChange={() => handleToggle(req)}
                  disabled={readOnly}
                  size='small'
                />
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
                      onBlur={() => {
                        if (notes[req.id] !== req.note) {
                          updatePermitRequirementAction(permitId, req.id, {
                            note: notes[req.id] ?? null
                          })
                        }
                      }}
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
          ))}
        </Box>
      )}
    </Box>
  )
}

export default RequirementsChecklist

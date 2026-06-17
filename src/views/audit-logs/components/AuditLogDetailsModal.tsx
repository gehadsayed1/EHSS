'use client'

/**
 * AuditLogDetailsModal — shows full detail of a single audit log entry.
 *
 * Fetches the full record on demand via React Query when opened.
 * Displays old/new values as formatted JSON diffs.
 */

import { useQuery } from '@tanstack/react-query'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Grid
} from '@mui/material'

import { getAuditLogById } from '../services/auditLog.api'
import { auditLogKeys } from '../lib/queryKeys'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'

type Props = {
  logId: string | null
  open: boolean
  onClose: () => void
}

// ─── JSON pretty-printer ──────────────────────────────────────────────────────
const JsonBlock = ({ value, label }: { value: string | null; label: string }) => {
  if (!value) return null
  let parsed: unknown = value

  try {
    parsed = JSON.parse(value)
  } catch {
    // not JSON — display as-is
  }

  
return (
    <Box>
      <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Box
        component='pre'
        sx={{
          m: 0,
          p: 1.5,
          bgcolor: 'action.hover',
          borderRadius: '8px',
          fontSize: '0.75rem',
          fontFamily: 'monospace',
          overflowX: 'auto',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
          maxHeight: 200,
          overflowY: 'auto',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        {typeof parsed === 'object' ? JSON.stringify(parsed, null, 2) : String(parsed)}
      </Box>
    </Box>
  )
}

const AuditLogDetailsModal = ({ logId, open, onClose }: Props) => {
  const t = useAuditLogTranslations()

  const {
    data: log,
    isLoading,
    isError
  } = useQuery({
    // Only construct the key when logId is a real value.
    // When logId is null, enabled:false prevents the query from running,
    // but passing '' to auditLogKeys.detail() would still register a
    // phantom cache entry for key ['auditLogs', 'detail', ''].
    queryKey: auditLogKeys.detail(logId ?? 'none'),
    queryFn: () => getAuditLogById(logId!),
    enabled: open && !!logId,
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      scroll='body'
      closeAfterTransition={false}
      sx={{ '& .MuiDialog-paper': { borderRadius: '14px' } }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-file-list-3-line' style={{ fontSize: 18, color: '#775DD0' }} />
          </Box>
          {t.modal.title}
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5 }}>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={32} />
          </Box>
        )}

        {isError && <Alert severity='error'>{t.modal.errorLoading}</Alert>}

        {log && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* ── Meta row ── */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.logId}
                </Typography>
                <Typography variant='body2' fontFamily='monospace' sx={{ wordBreak: 'break-all' }}>
                  {log.id}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.timestamp}
                </Typography>
                <Typography variant='body2'>{new Date(log.timestamp).toLocaleString()}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.user}
                </Typography>
                <Typography variant='body2' fontWeight={600}>
                  {log.userName}
                </Typography>
                <Typography variant='caption' color='text.disabled' fontFamily='monospace'>
                  {log.userId}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.status}
                </Typography>
                <Chip
                  size='small'
                  label={log.isSuccess ? t.modal.status.success : t.modal.status.failed}
                  color={log.isSuccess ? 'success' : 'error'}
                  variant='filled'
                  sx={{ fontWeight: 700, borderRadius: '6px' }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.action}
                </Typography>
                <Chip
                  size='small'
                  label={log.action}
                  variant='outlined'
                  sx={{ fontWeight: 600, borderRadius: '6px', fontFamily: 'monospace' }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.entity}
                </Typography>
                <Typography variant='body2'>
                  <strong>{log.entityName}</strong>
                  {log.entityId && (
                    <Typography component='span' variant='caption' color='text.disabled' fontFamily='monospace' ml={1}>
                      #{log.entityId}
                    </Typography>
                  )}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.ipAddress}
                </Typography>
                <Typography variant='body2' fontFamily='monospace'>
                  {log.ipAddress || '—'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='caption' fontWeight={700} color='text.secondary' display='block' mb={0.5}>
                  {t.modal.fields.userAgent}
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ wordBreak: 'break-all', display: 'block' }}>
                  {log.userAgent || '—'}
                </Typography>
              </Grid>
            </Grid>

            {/* ── Error message ── */}
            {!log.isSuccess && log.errorMessage && (
              <Alert severity='error' sx={{ borderRadius: '10px' }}>
                <Typography variant='body2' fontFamily='monospace'>
                  {log.errorMessage}
                </Typography>
              </Alert>
            )}

            {/* ── Value diff ── */}
            {(log.oldValues || log.newValues) && (
              <>
                <Divider />
                <Grid container spacing={2}>
                  {log.oldValues && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <JsonBlock value={log.oldValues} label={t.modal.fields.oldValues} />
                    </Grid>
                  )}
                  {log.newValues && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <JsonBlock value={log.newValues} label={t.modal.fields.newValues} />
                    </Grid>
                  )}
                </Grid>
              </>
            )}
          </Box>
        )}
      </DialogContent>

      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button variant='outlined' onClick={onClose}>
          {t.modal.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AuditLogDetailsModal

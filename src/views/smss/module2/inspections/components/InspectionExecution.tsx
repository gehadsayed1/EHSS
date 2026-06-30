import React from 'react'
import { Box, Typography, Button, Grid, Card, CardContent } from '@mui/material'
import type { AlertColor } from '@mui/material'
import { PlayCircle, CheckCircle, XCircle, AlertCircle, ShieldCheck } from 'lucide-react'
import { useTheme, alpha } from '@mui/material/styles'
import InspectionPerform from '../InspectionPerform'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const parseSig = (v: string | null | undefined): string | null => {
  if (!v) return null
  let result: string
  try { result = JSON.parse(v) } catch { result = v }
  return result.startsWith('data:image/') ? result : null
}

interface InspectionExecutionProps {
  data: any
  isAr: boolean
  t: any
  isPerformDialogOpen: boolean
  setIsPerformDialogOpen: (open: boolean) => void
  inspectionDataForPerform: any
  localAnswers: any
  setLocalAnswers: (answers: any) => void
  handleOperationSuccess: (data?: any) => void
  isAdmin: boolean
  isSafetyManager: boolean
  isInspector: boolean
  showToast: (message: string, type: AlertColor) => void
}

const InspectionExecution: React.FC<InspectionExecutionProps> = ({
  data,
  isAr,
  t,
  isPerformDialogOpen,
  setIsPerformDialogOpen,
  inspectionDataForPerform,
  localAnswers,
  setLocalAnswers,
  handleOperationSuccess,
  isAdmin,
  isSafetyManager,
  isInspector,
  showToast
}) => {
  const theme = useTheme()

  const handlePerformClick = () => {
    if (!data || !data.id || !data.templateId) {
      console.error('Invalid inspection data:', data)
      showToast(
        t?.inspection?.execution?.errors?.invalidData ?? 'Invalid inspection data. Please refresh the page.',
        'error'
      )
      return
    }
    setIsPerformDialogOpen(true)
  }

  const hasResults = data?.results && data.results.length > 0
  const isSigned = data?.isInspectorSigned === true

  // Signed state — show completion card
  if (isSigned) {
    return (
      <Box>
        <Typography variant='h6' fontWeight={600} mb={3}>
          {t?.detail?.tabs?.execution ?? 'Inspection Execution'}
        </Typography>

        {/* Results grid */}
        {hasResults && (
          <>
            <Typography color='text.secondary' mb={4}>
              {t?.inspection?.execution?.descriptions?.viewResults ??
                'View executed inspection results with compliance indicators and details'}
            </Typography>
            <Grid container spacing={2} sx={{ mb: 4 }}>
              {data.results.map((result: any, index: number) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4, xl: 2.4 }} key={result.id}>
                  <Card
                    sx={{
                      height: '100%',
                      position: 'relative',
                      transition: 'all 0.3s ease',
                      borderLeft: `4px solid ${
                        result.isCompliant === true
                          ? theme.palette.success.main
                          : result.isCompliant === false
                            ? theme.palette.error.main
                            : theme.palette.grey[400]
                      }`,
                      '&:hover': {
                        elevation: 3,
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2, textAlign: 'center' }}>
                      <Box sx={{ mb: 1 }}>
                        {result.isCompliant === true ? (
                          <CheckCircle size={24} style={{ color: theme.palette.success.main }} />
                        ) : result.isCompliant === false ? (
                          <XCircle size={24} style={{ color: theme.palette.error.main }} />
                        ) : (
                          <AlertCircle size={24} style={{ color: theme.palette.grey[400] }} />
                        )}
                      </Box>
                      <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
                        {t?.inspection?.execution?.item ?? 'Item'} {index + 1}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {result.isCompliant === true
                          ? (t?.inspection?.execution?.status?.compliant ?? 'Compliant')
                          : result.isCompliant === false
                            ? (t?.inspection?.execution?.status?.nonCompliant ?? 'Non-compliant')
                            : (t?.inspection?.execution?.status?.notSpecified ?? 'Not specified')}
                      </Typography>
                      {(result.note || result.noteAr) && (
                        <Typography variant='caption' sx={{ mt: 1, display: 'block', fontStyle: 'italic' }}>
                          {isAr ? result.noteAr : result.note}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {/* Signed completion card */}
        <Card
          sx={{
            p: 6,
            textAlign: 'center',
            bgcolor: alpha(theme.palette.success.main, 0.03),
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            borderRadius: 2
          }}
        >
          <ShieldCheck size={48} color={theme.palette.success.main} />
          <Typography variant='h5' fontWeight={700} sx={{ mt: 2, color: 'success.main' }}>
            {t?.inspection?.execution?.signedTitle ?? 'Inspection Completed & Signed'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 1, mb: 3 }}>
            {data.endTime
              ? (t?.inspection?.execution?.signedAt ?? 'Signed on') + ' ' +
                new Date(data.endTime).toLocaleString(isAr ? 'ar-EG' : 'en-EG')
              : ''}
          </Typography>

          {parseSig(data.inspectorSignature) && (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  bgcolor: '#fff',
                  border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  lineHeight: 0,
                  overflow: 'hidden'
                }}
              >
                <img
                  src={parseSig(data.inspectorSignature) ?? undefined}
                  alt='inspector signature'
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    maxHeight: 56,
                    display: 'block',
                    objectFit: 'contain'
                  }}
                />
              </Box>
            </Box>
          )}
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant='h6' fontWeight={600} mb={3}>
        {t?.detail?.tabs?.execution ?? 'Inspection Execution'}
      </Typography>

      {/* Show performed inspections if they exist */}
      {hasResults && (
        <>
          <Typography color='text.secondary' mb={4}>
            {t?.inspection?.execution?.descriptions?.viewResults ??
              'View executed inspection results with compliance indicators and details'}
          </Typography>

          {/* Executed Items Grid - 5 columns */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {data.results.map((result: any, index: number) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4, xl: 2.4 }} key={result.id}>
                <Card
                  sx={{
                    height: '100%',
                    position: 'relative',
                    transition: 'all 0.3s ease',
                    borderLeft: `4px solid ${
                      result.isCompliant === true
                        ? theme.palette.success.main
                        : result.isCompliant === false
                          ? theme.palette.error.main
                          : theme.palette.grey[400]
                    }`,
                    '&:hover': {
                      elevation: 3,
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Box sx={{ mb: 1 }}>
                      {result.isCompliant === true ? (
                        <CheckCircle size={24} style={{ color: theme.palette.success.main }} />
                      ) : result.isCompliant === false ? (
                        <XCircle size={24} style={{ color: theme.palette.error.main }} />
                      ) : (
                        <AlertCircle size={24} style={{ color: theme.palette.grey[400] }} />
                      )}
                    </Box>
                    <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
                      {t?.inspection?.execution?.item ?? 'Item'} {index + 1}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {result.isCompliant === true
                        ? (t?.inspection?.execution?.status?.compliant ?? 'Compliant')
                        : result.isCompliant === false
                          ? (t?.inspection?.execution?.status?.nonCompliant ?? 'Non-compliant')
                          : (t?.inspection?.execution?.status?.notSpecified ?? 'Not specified')}
                    </Typography>
                    {/* Data localization: select note field by locale */}
                    {(result.note || result.noteAr) && (
                      <Typography variant='caption' sx={{ mt: 1, display: 'block', fontStyle: 'italic' }}>
                        {isAr ? result.noteAr : result.note}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Execution description + action button */}
      <Typography color='text.secondary' mb={4}>
        {hasResults
          ? (t?.inspection?.execution?.descriptions?.continue ??
            'Continue inspection execution or complete remaining items')
          : (t?.inspection?.execution?.descriptions?.start ??
            'Execute the inspection by answering checklist items and providing evidence.')}
      </Typography>
      <PermissionGate permission={PERMISSIONS.INSPECTIONS.EDIT}>
        <Button
          variant='contained'
          color='primary'
          size='large'
          startIcon={<PlayCircle />}
          onClick={handlePerformClick}
          sx={{ mb: 4 }}
        >
          {hasResults
            ? (t?.inspection?.execution?.actions?.continue ?? 'Continue Inspection')
            : (t?.inspection?.execution?.actions?.start ?? 'Start Inspection Execution')}
        </Button>
      </PermissionGate>

      <InspectionPerform
        open={isPerformDialogOpen}
        setOpen={setIsPerformDialogOpen}
        inspectionData={inspectionDataForPerform}
        localAnswers={localAnswers}
        setLocalAnswers={setLocalAnswers}
        onSuccess={handleOperationSuccess}
        userRole={isAdmin ? 'admin' : isSafetyManager ? 'safetyManager' : 'inspector'}
      />
    </Box>
  )
}

export default InspectionExecution

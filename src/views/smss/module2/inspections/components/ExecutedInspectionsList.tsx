'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

// MUI Imports
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Chip,
  Grid,
  IconButton,
  Button,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Paper,
  LinearProgress,
  Tooltip,
  Menu,
  MenuItem
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'

// Icons
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Eye,
  FileText,
  Calendar,
  Shield,
  ShieldOff,
  X,
  AlertTriangle,
  MoreVertical,
  Trash2
} from 'lucide-react'

// Services & Types
import type { InspectionResult, InspectionChecklistItem } from '@/services/operations-safety-services/inspections'
import {
  getInspectionChecklistItems,
  getInspectionTemplate,
  deleteInspection,
  updateInspectionResult
} from '@/services/operations-safety-services/inspections'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useToast } from '../../useToast'

interface ExecutedInspectionsListProps {
  inspectionId: string
  templateId: string
  results: InspectionResult[]
  inspectionData?: any
  onInspectionUpdate?: () => void
}

const ExecutedInspectionsList = ({
  inspectionId,
  templateId,
  results,
  inspectionData,
  onInspectionUpdate
}: ExecutedInspectionsListProps) => {
  const theme = useTheme()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const t = useInspectionTranslations()
  const { showToast, ToastElement } = useToast()

  // --- States ---
  const [questions, setQuestions] = useState<InspectionChecklistItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [templateName, setTemplateName] = useState<string>('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingResult, setEditingResult] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Fetch questions and template data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        const templateData = await getInspectionTemplate(templateId)
        if (templateData) {
          setTemplateName(isAr ? templateData.nameAr || templateData.name : templateData.name)

          if (templateData.checklistId) {
            const questionsData = await getInspectionChecklistItems(templateData.checklistId)
            setQuestions(questionsData)
          }
        }
      } catch (error) {
        console.error('Error fetching inspection data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (templateId) {
      fetchData()
    }
  }, [templateId, isAr])

  // Get question text by ID — data localization (field selection), not UI localization
  const getQuestionText = (itemId: string) => {
    const question = questions.find(q => q.id === itemId)
    if (!question) return t?.common?.unknown ?? 'Unknown'
    return isAr ? question.textAr || question.text : question.text
  }

  // Calculate statistics
  const stats = {
    total: results.length,
    compliant: results.filter(r => r.isCompliant === true).length,
    nonCompliant: results.filter(r => r.isCompliant === false).length,
    withNotes: results.filter(r => r.note || r.noteAr).length,
    complianceRate:
      results.length > 0
        ? Math.round(
            (results.filter(r => r.isCompliant === true).length / results.filter(r => r.isCompliant !== null).length) *
              100
          )
        : 0
  }

  // Handle status toggle
  const handleStatusToggle = async (result: InspectionResult) => {
    try {
      setIsUpdating(true)
      setEditingResult(result.id)

      const newCompliantStatus = result.isCompliant === null ? true : !result.isCompliant

      await updateInspectionResult(result.id, { isCompliant: newCompliantStatus })

      showToast(
        newCompliantStatus
          ? (t?.executedList?.toast?.updatedCompliant ?? 'Status updated to Compliant')
          : (t?.executedList?.toast?.updatedNonCompliant ?? 'Status updated to Non-Compliant'),
        'success'
      )

      onInspectionUpdate?.()
    } catch (error) {
      console.error('Error toggling status:', error)
      showToast(t?.executedList?.toast?.updateFailed ?? 'Failed to update status', 'error')
    } finally {
      setIsUpdating(false)
      setEditingResult(null)
    }
  }

  // Handle delete inspection
  const handleDeleteInspection = async () => {
    try {
      setIsUpdating(true)

      await deleteInspection(inspectionId)

      showToast(t?.executedList?.toast?.deleteSuccess ?? 'Inspection deleted successfully', 'success')

      setDeleteDialogOpen(false)

      if (onInspectionUpdate) {
        onInspectionUpdate()
      }

      setTimeout(() => {
        window.location.href = `/${langValue}/operations-safety/inspections`
      }, 1500)
    } catch (error) {
      console.error('Error deleting inspection:', error)

      let errorMessage = t?.executedList?.toast?.deleteFailed ?? 'Failed to delete inspection'

      if (error && typeof error === 'object') {
        const err = error as any
        errorMessage = err.response?.data?.message || err.response?.data?.title || err.message || errorMessage
      } else if (typeof error === 'string') {
        errorMessage = error
      }

      showToast(errorMessage, 'error')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  if (loading) {
    return (
      <Box className='flex flex-col items-center justify-center p-10'>
        <CircularProgress size={60} thickness={4} />
        <Typography sx={{ mt: 3 }} variant='h6' color='text.secondary'>
          {t?.executedList?.loading ?? 'Loading execution data...'}
        </Typography>
      </Box>
    )
  }

  if (results.length === 0) {
    return (
      <Paper
        sx={{
          p: 6,
          textAlign: 'center',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          border: `2px dashed ${alpha(theme.palette.primary.main, 0.2)}`
        }}
      >
        <Avatar
          sx={{
            width: 80,
            height: 80,
            mx: 'auto',
            mb: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main
          }}
        >
          <Clock size={40} />
        </Avatar>
        <Typography variant='h5' fontWeight='bold' color='text.secondary' gutterBottom>
          {t?.executedList?.noExecutions ?? 'No Executions Recorded'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 400, mx: 'auto' }}>
          {t?.executedList?.noExecutionsHint ??
            'This inspection has not been executed yet. Start execution to see results here.'}
        </Typography>
      </Paper>
    )
  }

  return (
    <Box>
      {/* Header with Statistics */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ position: 'absolute', top: -20, right: -20, opacity: 0.1 }}>
          <Shield size={200} />
        </Box>

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box>
              <Typography variant='h4' fontWeight='bold' gutterBottom>
                <FileText size={32} className='inline mr-3' />
                {t?.executedList?.executionReport ?? 'Execution Report'}
              </Typography>
              <Typography variant='h6' sx={{ opacity: 0.9 }}>
                {templateName}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title={t?.executedList?.options ?? 'Options'}>
                <IconButton
                  onClick={handleMenuOpen}
                  sx={{
                    bgcolor: alpha('#fff', 0.2),
                    color: 'white',
                    '&:hover': { bgcolor: alpha('#fff', 0.3) }
                  }}
                >
                  <MoreVertical />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Grid container spacing={3}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold'>
                  {stats.total}
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {t?.executedList?.stats?.totalItems ?? 'Total Items'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#4ade80' }}>
                  {stats.compliant}
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {t?.executedList?.stats?.compliant ?? 'Compliant'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#f87171' }}>
                  {stats.nonCompliant}
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {t?.executedList?.stats?.nonCompliant ?? 'Non-Compliant'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#60a5fa' }}>
                  {stats.complianceRate}%
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {t?.executedList?.stats?.complianceRate ?? 'Compliance Rate'}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <LinearProgress
              variant='determinate'
              value={stats.complianceRate}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: alpha('#fff', 0.3),
                '& .MuiLinearProgress-bar': {
                  bgcolor: '#4ade80',
                  borderRadius: 4
                }
              }}
            />
          </Box>
        </Box>
      </Paper>

      {/* Executed Items Grid */}
      <Typography variant='h5' fontWeight='bold' mb={3}>
        <Eye size={24} className='inline mr-2' />
        {t?.executedList?.complianceIndex ?? 'Inspection Performed - Compliance Index'}
      </Typography>

      <Grid container spacing={2}>
        {results.map((result, index) => {
          const questionText = getQuestionText(result.inspectionItemId)
          const hasNotes = result.note || result.noteAr

          return (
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
                {/* Status Badge */}
                <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
                  <Chip
                    icon={
                      result.isCompliant === true ? (
                        <CheckCircle2 size={14} />
                      ) : result.isCompliant === false ? (
                        <AlertCircle size={14} />
                      ) : (
                        <Clock size={14} />
                      )
                    }
                    label={
                      result.isCompliant === true
                        ? (t?.executedList?.status?.compliant ?? 'Compliant')
                        : result.isCompliant === false
                          ? (t?.executedList?.status?.nonCompliant ?? 'Non-Compliant')
                          : (t?.executedList?.status?.notExecuted ?? 'Not Executed')
                    }
                    color={result.isCompliant === true ? 'success' : result.isCompliant === false ? 'error' : 'default'}
                    variant='filled'
                    size='small'
                    sx={{ fontSize: '0.7rem', height: 20, fontWeight: 600 }}
                  />
                </Box>

                <CardContent sx={{ pb: 2, pt: 2, px: 2 }}>
                  {/* Item Number */}
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      mb: 1.5,
                      bgcolor: result.isCompliant ? theme.palette.success.main : theme.palette.error.main,
                      fontSize: '1rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {index + 1}
                  </Avatar>

                  {/* Question Text — data localization handled in getQuestionText() */}
                  <Typography
                    variant='body2'
                    fontWeight={600}
                    sx={{
                      mb: 1.5,
                      lineHeight: 1.3,
                      minHeight: 36,
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {questionText?.length > 60 ? `${questionText.substring(0, 60)}...` : questionText}
                  </Typography>

                  {/* Metadata */}
                  <Stack direction='row' spacing={0.5} sx={{ mb: 1.5 }}>
                    {hasNotes && (
                      <Chip
                        icon={<FileText size={12} />}
                        label={t?.executedList?.notes ?? 'Notes'}
                        variant='outlined'
                        size='small'
                        sx={{ fontSize: '0.7rem', height: 20 }}
                      />
                    )}
                  </Stack>

                  {/* Notes Display — data localization: select correct field by locale */}
                  {hasNotes && (
                    <Paper
                      sx={{
                        p: 1.5,
                        mb: 1.5,
                        bgcolor: alpha(theme.palette.info.main, 0.05),
                        border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`
                      }}
                    >
                      <Typography variant='caption' color='text.secondary' display='block' gutterBottom>
                        <FileText size={10} className='inline mr-1' />
                        {t?.executedList?.notes ?? 'Notes'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.3 }}>
                        {isAr ? result.noteAr || result.note : result.note || result.noteAr}
                      </Typography>
                    </Paper>
                  )}

                  {/* Date */}
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1.5 }}>
                    <Calendar size={10} className='inline mr-1' />
                    {new Date(result.createdAt).toLocaleDateString(isAr ? 'ar-SA' : 'en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </Typography>

                  {/* Action Buttons */}
                  <Stack direction='row' spacing={0.5}>
                    <Tooltip
                      title={
                        result.isCompliant === true
                          ? (t?.executedList?.actions?.markNonCompliant ?? 'Mark as Non-Compliant')
                          : (t?.executedList?.actions?.markCompliant ?? 'Mark as Compliant')
                      }
                    >
                      <Button
                        variant='outlined'
                        size='small'
                        startIcon={result.isCompliant === true ? <ShieldOff size={12} /> : <Shield size={12} />}
                        onClick={() => handleStatusToggle(result)}
                        disabled={isUpdating && editingResult === result.id}
                        sx={{
                          fontSize: '0.75rem',
                          py: 0.5,
                          px: 1,
                          borderColor:
                            result.isCompliant === true
                              ? theme.palette.error.main
                              : result.isCompliant === false
                                ? theme.palette.success.main
                                : theme.palette.primary.main,
                          color:
                            result.isCompliant === true
                              ? theme.palette.error.main
                              : result.isCompliant === false
                                ? theme.palette.success.main
                                : theme.palette.primary.main,
                          '&:hover': {
                            bgcolor:
                              result.isCompliant === true
                                ? alpha(theme.palette.error.main, 0.1)
                                : result.isCompliant === false
                                  ? alpha(theme.palette.success.main, 0.1)
                                  : alpha(theme.palette.primary.main, 0.1)
                          }
                        }}
                      >
                        {isUpdating && editingResult === result.id
                          ? '...'
                          : result.isCompliant === true
                            ? (t?.executedList?.status?.nonCompliant ?? 'Non-Compliant')
                            : (t?.executedList?.status?.compliant ?? 'Compliant')}
                      </Button>
                    </Tooltip>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      {/* Options Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{ sx: { minWidth: 200 } }}
      >
        <MenuItem
          onClick={() => {
            setDeleteDialogOpen(true)
            handleMenuClose()
          }}
        >
          <Trash2 size={16} className='mr-2' />
          {t?.executedList?.actions?.delete ?? 'Delete Inspection'}
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: theme.palette.error.main }}>
              <AlertTriangle />
            </Avatar>
            <Typography variant='h6' fontWeight='bold'>
              {t?.executedList?.delete?.title ?? 'Confirm Delete'}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t?.executedList?.delete?.message ??
              'Are you sure you want to delete this inspection? This action cannot be undone and will remove all associated data.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={isUpdating}>
            {t?.executedList?.delete?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleDeleteInspection}
            variant='contained'
            color='error'
            disabled={isUpdating}
            startIcon={isUpdating ? <CircularProgress size={16} /> : <Trash2 size={16} />}
          >
            {isUpdating
              ? (t?.executedList?.delete?.deleting ?? 'Deleting...')
              : (t?.executedList?.delete?.confirm ?? 'Delete Inspection')}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </Box>
  )
}

export default ExecutedInspectionsList

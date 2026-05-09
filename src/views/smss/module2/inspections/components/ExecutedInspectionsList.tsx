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
  Image as ImageIcon,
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
  inspectionResults,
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
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Fetch questions and template data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch template data
        const templateData = await getInspectionTemplate(templateId)
        if (templateData) {
          setTemplateName(isAr ? templateData.nameAr || templateData.name : templateData.name)
          
          // Fetch checklist items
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

  // Get question text by ID
  const getQuestionText = (itemId: string) => {
    const question = questions.find(q => q.id === itemId)
    if (!question) return 'Unknown Question'
    return isAr ? (question.textAr || question.text) : question.text
  }

  // Calculate statistics
  const stats = {
    total: results.length,
    compliant: results.filter(r => r.isCompliant).length,
    nonCompliant: results.filter(r => !r.isCompliant).length,
    withNotes: results.filter(r => r.note || r.noteAr).length,
    withImages: results.filter(r => r.imageUrl).length,
    complianceRate: results.length > 0 ? Math.round((results.filter(r => r.isCompliant).length / results.length) * 100) : 0
  }

  // Handle status toggle
  const handleStatusToggle = async (result: InspectionResult) => {
    try {
      setIsUpdating(true)
      setEditingResult(result.id)
      
      // Update the result with new compliance status using PUT endpoint
      await updateInspectionResult(result.id, {
        value: result.isCompliant ? 'No' : 'Yes',
        isCompliant: !result.isCompliant
      })
      
      showToast(
        isAr ? 'تم تحديث الحالة بنجاح' : 'Status updated successfully',
        'success'
      )
      
      onInspectionUpdate?.()
    } catch (error) {
      console.error('Error updating status:', error)
      showToast(
        isAr ? 'فشل تحديث الحالة' : 'Failed to update status',
        'error'
      )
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
      
      showToast(
        isAr ? 'تم حذف التفتيش بنجاح' : 'Inspection deleted successfully',
        'success'
      )
      
      setDeleteDialogOpen(false)
      
      // Redirect or refresh would be handled by parent
      window.location.href = `/${langValue}/operations-safety/inspections`
    } catch (error) {
      console.error('Error deleting inspection:', error)
      showToast(
        isAr ? 'فشل حذف التفتيش' : 'Failed to delete inspection',
        'error'
      )
    } finally {
      setIsUpdating(false)
    }
  }

  // Handle menu open
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  // Handle menu close
  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  if (loading) {
    return (
      <Box className='flex flex-col items-center justify-center p-10'>
        <CircularProgress size={60} thickness={4} />
        <Typography sx={{ mt: 3 }} variant='h6' color='text.secondary'>
          {isAr ? 'جاري تحميل بيانات التنفيذ...' : 'Loading execution data...'}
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
          {isAr ? 'لا توجد عمليات تنفيذ مسجلة' : 'No Executions Recorded'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 400, mx: 'auto' }}>
          {isAr ? 'لم يتم تنفيذ هذا التفتيش بعد. ابدأ التنفيذ لرؤية النتائج هنا.' : 'This inspection has not been executed yet. Start execution to see results here.'}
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
                {isAr ? 'تقرير التنفيذ' : 'Execution Report'}
              </Typography>
              <Typography variant='h6' sx={{ opacity: 0.9 }}>
                {templateName}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title={isAr ? 'خيارات' : 'Options'}>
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
                  {isAr ? 'إجمالي العناصر' : 'Total Items'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#4ade80' }}>
                  {stats.compliant}
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {isAr ? 'متوافق' : 'Compliant'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#f87171' }}>
                  {stats.nonCompliant}
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {isAr ? 'غير متوافق' : 'Non-Compliant'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Box className='text-center'>
                <Typography variant='h3' fontWeight='bold' sx={{ color: '#60a5fa' }}>
                  {stats.complianceRate}%
                </Typography>
                <Typography variant='body2' sx={{ opacity: 0.9 }}>
                  {isAr ? 'معدل التوافق' : 'Compliance Rate'}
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
        {isAr ? 'عناصر التفتيش المنفذة' : 'Inspection Items'}
      </Typography>

      <Grid container spacing={3}>
        {results.map((result, index) => {
          const questionText = getQuestionText(result.inspectionItemId)
          const hasNotes = result.note || result.noteAr
          const hasImage = result.imageUrl
          
          return (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={result.id}>
              <Card 
                sx={{
                  height: '100%',
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[8]
                  },
                  borderLeft: `4px solid ${result.isCompliant ? theme.palette.success.main : theme.palette.error.main}`
                }}
              >
                {/* Status Badge */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    zIndex: 1
                  }}
                >
                  <Chip
                    icon={result.isCompliant ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    label={result.isCompliant ? (isAr ? 'متوافق' : 'Compliant') : (isAr ? 'غير متوافق' : 'Non-Compliant')}
                    color={result.isCompliant ? 'success' : 'error'}
                    variant='filled'
                    size='small'
                    sx={{ fontWeight: 'bold' }}
                  />
                </Box>

                <CardContent sx={{ pb: 2 }}>
                  {/* Item Number */}
                  <Avatar 
                    sx={{ 
                      width: 40, 
                      height: 40, 
                      mb: 2,
                      bgcolor: result.isCompliant ? theme.palette.success.main : theme.palette.error.main,
                      fontSize: '1.2rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {index + 1}
                  </Avatar>

                  {/* Question Text */}
                  <Typography 
                    variant='body1' 
                    fontWeight={600} 
                    sx={{ 
                      mb: 2,
                      lineHeight: 1.4,
                      minHeight: 48,
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {questionText}
                  </Typography>

                  {/* Metadata */}
                  <Stack direction='row' spacing={1} sx={{ mb: 2 }}>
                    {hasNotes && (
                      <Chip
                        icon={<FileText size={14} />}
                        label={isAr ? 'ملاحظات' : 'Notes'}
                        variant='outlined'
                        size='small'
                        sx={{ fontSize: '0.75rem' }}
                      />
                    )}
                    {hasImage && (
                      <Chip
                        icon={<ImageIcon size={14} />}
                        label={isAr ? 'صورة' : 'Image'}
                        variant='outlined'
                        size='small'
                        sx={{ fontSize: '0.75rem' }}
                      />
                    )}
                  </Stack>

                  {/* Notes Display */}
                  {hasNotes && (
                    <Paper 
                      sx={{ 
                        p: 2, 
                        mb: 2, 
                        bgcolor: alpha(theme.palette.info.main, 0.05),
                        border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`
                      }}
                    >
                      <Typography variant='caption' color='text.secondary' display='block' gutterBottom>
                        <FileText size={12} className='inline mr-1' />
                        {isAr ? 'الملاحظات' : 'Notes'}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {isAr ? (result.noteAr || result.note) : (result.note || result.noteAr)}
                      </Typography>
                    </Paper>
                  )}

                  {/* Image Display */}
                  {hasImage && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant='caption' color='text.secondary' display='block' gutterBottom>
                        <ImageIcon size={12} className='inline mr-1' />
                        {isAr ? 'الصورة المرفقة' : 'Attached Image'}
                      </Typography>
                      <Box 
                        component='img'
                        src={result.imageUrl ?? ''}
                        alt='Inspection evidence'
                        sx={{
                          width: '100%',
                          height: 120,
                          objectFit: 'cover',
                          borderRadius: 2,
                          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            transform: 'scale(1.02)',
                            boxShadow: theme.shadows[4]
                          }
                        }}
                        onClick={() => setSelectedImage(result.imageUrl)}
                      />
                    </Box>
                  )}

                  {/* Date */}
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 2 }}>
                    <Calendar size={12} className='inline mr-1' />
                    {new Date(result.createdAt).toLocaleDateString(langValue === 'ar' ? 'ar-SA' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>

                  {/* Action Buttons */}
                  <Stack direction='row' spacing={1}>
                    <Tooltip title={result.isCompliant ? (isAr ? 'تعيين كغير متوافق' : 'Mark as Non-Compliant') : (isAr ? 'تعيين كمتوافق' : 'Mark as Compliant')}>
                      <Button
                        variant='outlined'
                        size='small'
                        startIcon={result.isCompliant ? <ShieldOff size={14} /> : <Shield size={14} />}
                        onClick={() => handleStatusToggle(result)}
                        disabled={isUpdating && editingResult === result.id}
                        sx={{ 
                          flex: 1,
                          borderColor: result.isCompliant ? theme.palette.error.main : theme.palette.success.main,
                          color: result.isCompliant ? theme.palette.error.main : theme.palette.success.main,
                          '&:hover': {
                            bgcolor: result.isCompliant ? alpha(theme.palette.error.main, 0.1) : alpha(theme.palette.success.main, 0.1)
                          }
                        }}
                      >
                        {isUpdating && editingResult === result.id 
                          ? (isAr ? 'جاري التحديث...' : 'Updating...')
                          : (result.isCompliant ? (isAr ? 'تعيين غير متوافق' : 'Mark Non-Compliant') : (isAr ? 'تعيين متوافق' : 'Mark Compliant'))
                        }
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
        PaperProps={{
          sx: { minWidth: 200 }
        }}
      >
        <MenuItem onClick={() => { setDeleteDialogOpen(true); handleMenuClose(); }}>
          <Trash2 size={16} className='mr-2' />
          {isAr ? 'حذف التفتيش' : 'Delete Inspection'}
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
              {isAr ? 'تأكيد الحذف' : 'Confirm Delete'}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {isAr 
              ? 'هل أنت متأكد من أنك تريد حذف هذا التفتيش؟ هذا الإجراء لا يمكن التراجع عنه وسيؤدي إلى حذف جميع البيانات المرتبطة به.' 
              : 'Are you sure you want to delete this inspection? This action cannot be undone and will remove all associated data.'
            }
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setDeleteDialogOpen(false)} 
            disabled={isUpdating}
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button 
            onClick={handleDeleteInspection} 
            variant='contained' 
            color='error'
            disabled={isUpdating}
            startIcon={isUpdating ? <CircularProgress size={16} /> : <Trash2 size={16} />}
          >
            {isUpdating 
              ? (isAr ? 'جاري الحذف...' : 'Deleting...') 
              : (isAr ? 'حذف التفتيش' : 'Delete Inspection')
            }
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Preview Dialog */}
      <Dialog 
        open={!!selectedImage} 
        onClose={() => setSelectedImage(null)}
        maxWidth='lg'
        fullWidth
        PaperProps={{
          sx: { bgcolor: 'transparent', boxShadow: 'none' }
        }}
      >
        <DialogContent sx={{ p: 0, textAlign: 'center' }}>
          {selectedImage && (
            <Box sx={{ position: 'relative' }}>
              <IconButton
                onClick={() => setSelectedImage(null)}
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  bgcolor: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  zIndex: 1,
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
                }}
              >
                <X />
              </IconButton>
              <Box
                component='img'
                src={selectedImage}
                alt='Inspection evidence'
                sx={{
                  maxWidth: '100%',
                  maxHeight: '80vh',
                  borderRadius: 2
                }}
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {ToastElement}
    </Box>
  )
}

export default ExecutedInspectionsList

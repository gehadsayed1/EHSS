'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import { useParams } from 'next/navigation'

import {
  Card,
  Grid,
  Button,
  Divider,
  Select,
  MenuItem,
  Typography,
  InputLabel,
  CardContent,
  Chip,
  Box,
  CircularProgress,
  TextField,
  Stack,
  IconButton,
  Badge,
  Paper,
  FormControl,
  DialogActions,
  Dialog,
  DialogTitle,
  DialogContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  LinearProgress,
  useTheme,
  alpha
} from '@mui/material'
// Lucide React Icons - consistent with codebase

// Icons
import { 
  Trash2, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  Building, 
  BriefcaseBusiness,
  User, 
  X, 
  Shield, 
  AlertTriangle, 
  Clock, 
  Calendar, 
  FileText,
  ChevronDown,
  List,
  ClipboardList
} from 'lucide-react'

// Services & Types
import {
  AddUser,
  findingDepartmentAssigning,
  findingUserAssigning,
  getDepartments,
  getInspectionChecklistItems,
  getInspectionFindings,
  getInspectionTemplate,
  getUsers,
  inspectionCreateFinding,
  InspectionsUpload
} from '@/services/operations-safety-services/inspections'
import type {
  FindingType,
  UserType,
  DepartmentType,
  InspectionResult,
  InspectionChecklistItem
} from '@/services/operations-safety-services/inspections'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useToast } from '../../useToast'

const Inspector = ({
  inspectionId,
  templateId,
  results
}: {
  inspectionId: string
  templateId: string
  results: InspectionResult[]
}) => {
  const theme = useTheme()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const t = useInspectionTranslations()
  const { showToast, ToastElement } = useToast()

  // --- States ---
  const [findings, setFindings] = useState<FindingType[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [departments, setDepartments] = useState<DepartmentType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [questions, setQuestions] = useState<InspectionChecklistItem[]>([]) // Store questions

  // Manage accreditation process (independent for each item)
  const [accreditationForms, setAccreditationForms] = useState<{ [key: string]: any }>({})

  // Manage assignment (existing)
  const [assignmentData, setAssignmentData] = useState<{
    [key: string]: { type: 'User' | 'Department'; selectedId: string }
  }>({})

  const [openUserModal, setOpenUserModal] = useState(false)
  const [isSaveAndAdopt, setIsSaveAndAdopt] = useState<string | null>(null)
  const [isAssigning, setIsAssigning] = useState<string | null>(null)
  const [isSavingUser, setIsSavingUser] = useState(false)

  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    fullName: '',
    fullNameAr: '',
    userName: '',
    departmentId: ''
  })
  const [isAddingUser, setIsAddingUser] = useState(false)

  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [expandedAccordions, setExpandedAccordions] = useState<Set<string>>(new Set())

  const loadData = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true)

      try {
        const templateData = await getInspectionTemplate(templateId)

        const [findingsRes, usersRes, departmentsRes, questionsRes] = await Promise.all([
          getInspectionFindings(inspectionId),
          getUsers(),
          getDepartments(),
          getInspectionChecklistItems(templateData.checklistId)
        ])

        setFindings(findingsRes)
        setUsers(usersRes)
        setDepartments(departmentsRes)
        setQuestions(questionsRes)

        const initialAssignments: { [key: string]: { type: 'User' | 'Department'; selectedId: string } } = {}

        findingsRes.forEach(f => {
          if (!f.assignedToUserId && !f.assignedToDepartmentId) {
            initialAssignments[f.id] = { type: 'User', selectedId: '' }
          }
        })
        setAssignmentData(prev => ({ ...initialAssignments, ...prev }))
      } catch (error) {
        console.error('Fetch Error:', error)
      } finally {
        if (!isSilent) setLoading(false)
      }
    },
    [inspectionId, templateId]
  )

  useEffect(() => {
    loadData()
  }, [loadData])

  // --- Handlers ---

  const handleStartAccredit = (result: InspectionResult) => {
    const initialImages = result.imageUrl ? [result.imageUrl] : []

    setAccreditationForms(prev => ({
      ...prev,
      [result.inspectionItemId]: {
        inspectionItemId: result.inspectionItemId,
        descriptionAr: result.noteAr || '',
        description: '',
        imageUrls: initialImages,
        severity: 'متوسط',
        correctiveAction: '',
        correctiveActionAr: '',
        dueDate: new Date().toISOString()
      }
    }))
  }

  const handleUpdateForm = (itemId: string, field: string, value: any) => {
    setAccreditationForms(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value }
    }))
  }

  const handleAccreditSubmit = async (itemId: string) => {
    setIsSaveAndAdopt(itemId)

    try {
      const form = accreditationForms[itemId]
      const pendingFiles: File[] = form.pendingFiles || []
      let finalImageUrls = [...(form.imageUrls || [])]

      if (pendingFiles.length > 0) {
        const uploadPromises = pendingFiles.map(file => InspectionsUpload(file))
        const uploadResults = await Promise.all(uploadPromises)

        finalImageUrls = [...finalImageUrls, ...uploadResults.map(res => res.fileUrl)]
      }

      const payload = { ...form, imageUrls: finalImageUrls }

      delete (payload as any).pendingFiles

      await inspectionCreateFinding(inspectionId, payload)

      setAccreditationForms(prev => {
        const newState = { ...prev }

        delete newState[itemId]

        return newState
      })

      await loadData(true) // ✅ تحديث صامت
    } catch (error) {
      showToast(t?.messages?.approved || 'Approved successfully', 'success')
    } finally {
      setIsSaveAndAdopt(null)
    }
  }

  const handleAssignSubmit = async (findingId: string) => {
    const assignment = assignmentData[findingId]

    if (!assignment || !assignment.selectedId) return

    const { type, selectedId } = assignment

    setIsAssigning(findingId)

    try {
      if (type === 'User') {
        await findingUserAssigning(findingId, selectedId)
      } else {
        await findingDepartmentAssigning(findingId, selectedId)
      }

      await loadData(true) // ✅ تحديث صامت
    } catch (error) {
      console.error(error)
    } finally {
      setIsAssigning(null)
    }
  }

  const handleFileUpload = (itemId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files

    if (!files || files.length === 0) return
    const newFile = files[0]
    const currentFiles = accreditationForms[itemId]?.pendingFiles || []

    handleUpdateForm(itemId, 'pendingFiles', [...currentFiles, newFile])
  }

  const handleCreateUserSubmit = async () => {
    setIsSavingUser(true)

    try {
      await AddUser(newUser)
      const usersRes = await getUsers()

      setUsers(usersRes)
      setOpenUserModal(false)
      setNewUser({ email: '', password: '', fullName: '', fullNameAr: '', userName: '', departmentId: '' })
    } catch (error) {
      console.error('Error creating user:', error)
      showToast(t?.messages?.created || 'User added successfully', 'success')
    } finally {
      setIsSavingUser(false)
    }
  }

  const handleAddUser = async () => {
    setIsAddingUser(true)
    try {
      await handleCreateUserSubmit()
    } catch (error) {
      console.error('Error adding user:', error)
    } finally {
      setIsAddingUser(false)
    }
  }

  const handleOpenPreview = (url: string) => setPreviewImage(url)
  const handleClosePreview = () => setPreviewImage(null)

  const handleAccordionChange = (panelId: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedAccordions(prev => {
      const newSet = new Set(prev)
      if (isExpanded) {
        newSet.add(panelId)
      } else {
        newSet.delete(panelId)
      }
      return newSet
    })
  }

  // Initialize expanded accordions for non-compliant items
  React.useEffect(() => {
    const nonCompliantPanelIds = results
      .filter(result => !result.isCompliant)
      .map(result => `panel-${result.id}`)
    
    setExpandedAccordions(prev => {
      const newSet = new Set(prev)
      nonCompliantPanelIds.forEach(panelId => {
        if (!newSet.has(panelId)) {
          newSet.add(panelId)
        }
      })
      return newSet
    })
  }, [results])

  if (loading)
    return (
      <Box className='flex flex-col items-center justify-center p-10'>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>{isAr ? 'جاري جلب نتائج التفتيش... ' : 'Fetching Inspection Results...'}</Typography>
      </Box>
    )

  return (
    <Box className='px-2'>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: 'primary.main',
              boxShadow: theme.shadows[4]
            }}
          >
            <ClipboardList style={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant='h4' fontWeight={800} color='primary.main'>
              {isAr ? 'نتائج التفتيش وإدارة المخالفات' : 'Inspection Results & Findings Management'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {isAr 
                ? 'مراجعة النتائج غير المتوافقة واتخاذ الإجراءات التصحيحية'
                : 'Review non-compliant results and take corrective actions'
              }
            </Typography>
          </Box>
        </Box>
        
        {/* Statistics Cards */}
        <Grid container spacing={3}>
          {[
            {
              label: isAr ? 'إجمالي العناصر' : 'Total Items',
              value: results.length,
              icon: <ClipboardList style={{ fontSize: 20 }} />,
              color: theme.palette.primary.main
            },
            {
              label: isAr ? 'غير متوافق' : 'Non-Compliant',
              value: results.filter(r => !r.isCompliant).length,
              icon: <AlertTriangle />,
              color: theme.palette.error.main
            },
            {
              label: isAr ? 'المخالفات المعتمدة' : 'Adopted Findings',
              value: findings.length,
              icon: <Shield />,
              color: theme.palette.success.main
            },
            {
              label: isAr ? 'في انتظار الإسناد' : 'Pending Assignment',
              value: findings.filter(f => !f.assignedToUserId && !f.assignedToDepartmentId).length,
              icon: <Clock />,
              color: theme.palette.warning.main
            }
          ].map((stat, index) => (
            <Grid key={index} size={{ xs: 6, sm: 3 }}>
              <Card
                elevation={0}
                sx={{
                  p: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '12px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: theme.shadows[4]
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: alpha(stat.color, 0.1),
                      color: stat.color
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Box>
                    <Typography variant='h5' fontWeight={700} color={stat.color}>
                      {stat.value}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {stat.label}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Inspection Items Accordion */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' fontWeight={700} mb={3} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <List style={{ color: theme.palette.primary.main }} />
          {isAr ? 'عناصر التفتيش' : 'Inspection Items'}
        </Typography>
        
        {results.map((result, index) => {
          const finding = findings.find(f => f.inspectionItemId === result.inspectionItemId)
          const isAccrediting = !!accreditationForms[result.inspectionItemId]
          const questionData = questions.find(q => q.id === result.inspectionItemId)
          const panelId = `panel-${result.id}`

          return (
            <Accordion
              key={result.id}
              expanded={expandedAccordions.has(panelId)}
              onChange={handleAccordionChange(panelId)}
              elevation={0}
              sx={{
                border: `1px solid ${result.isCompliant ? alpha(theme.palette.success.main, 0.3) : alpha(theme.palette.error.main, 0.3)}`,
                borderRadius: '12px !important',
                mb: 2,
                overflow: 'hidden',
                '&:before': { display: 'none' },
                '&.Mui-expanded': {
                  borderColor: result.isCompliant ? theme.palette.success.main : theme.palette.error.main,
                  boxShadow: theme.shadows[2]
                }
              }}
            >
              <AccordionSummary
                expandIcon={<ChevronDown />}
                sx={{
                  px: 3,
                  py: 2,
                  bgcolor: result.isCompliant 
                    ? alpha(theme.palette.success.main, 0.02) 
                    : alpha(theme.palette.error.main, 0.02),
                  '& .MuiAccordionSummary-content': {
                    alignItems: 'center',
                    gap: 2
                  }
                }}
              >
                {/* Item Number */}
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    bgcolor: result.isCompliant ? theme.palette.success.main : theme.palette.error.main,
                    color: 'white',
                    flexShrink: 0
                  }}
                >
                  {index + 1}
                </Avatar>

                {/* Question Text */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='body1' fontWeight={600} noWrap>
                    {isAr
                      ? questionData?.textAr || 'جاري تحميل نص السؤال...'
                      : questionData?.text || t?.common?.loading || 'Loading...'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {new Date(result.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>

                {/* Status Chips */}
                <Stack direction='row' spacing={1} alignItems='center'>
                  <Chip
                    label={
                      result.isCompliant
                        ? t?.findings?.status?.compliant || 'Compliant'
                        : t?.findings?.status?.notCompliant || 'Not Compliant'
                    }
                    color={result.isCompliant ? 'success' : 'error'}
                    variant='filled'
                    size='small'
                    icon={result.isCompliant ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                    sx={{ fontWeight: 600 }}
                  />
                  
                  {finding && (
                    <Chip
                      label={t?.findings?.status?.adoptedFinding || 'Adopted Finding'}
                      color='info'
                      variant='tonal'
                      size='small'
                      icon={<Shield size={14} />}
                    />
                  )}
                </Stack>
              </AccordionSummary>

              <AccordionDetails sx={{ px: 3, py: 0 }}>
                <Box sx={{ py: 3 }}>
                  {/* Notes Section */}
                  <Box sx={{ mb: 3 }}>
                    <Typography variant='subtitle2' fontWeight={600} mb={1} color='text.secondary'>
                      <FileText size={16} className='inline mr-1' />
                      {t?.findings?.notes || 'Notes'}
                    </Typography>
                    <Paper
                      sx={{
                        p: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.04),
                        border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                        borderRadius: '8px'
                      }}
                    >
                      <Typography variant='body2'>
                        {isAr ? result.noteAr : result.note}
                      </Typography>
                    </Paper>
                  </Box>

                  {/* Image Section */}
                  {result.imageUrl && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant='subtitle2' fontWeight={600} mb={1} color='text.secondary'>
                        <Calendar size={16} className='inline mr-1' />
                        {isAr ? 'الصورة المرفقة' : 'Attached Image'}
                      </Typography>
                      <Box
                        component='img'
                        src={result.imageUrl}
                        alt='Inspection evidence'
                        sx={{
                          width: 200,
                          height: 150,
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            transform: 'scale(1.02)',
                            boxShadow: theme.shadows[4]
                          }
                        }}
                        onClick={() => result.imageUrl && handleOpenPreview(result.imageUrl)}
                      />
                    </Box>
                  )}

                  {/* Non-Compliant Actions */}
                  {!result.isCompliant && (
                    <Box>
                      {!finding ? (
                        !isAccrediting ? (
                          <Box sx={{ textAlign: 'center', py: 2 }}>
                            <Button
                              variant='contained'
                              color='error'
                              size='large'
                              startIcon={<Shield size={20} />}
                              onClick={() => handleStartAccredit(result)}
                              sx={{
                                px: 4,
                                py: 1.5,
                                borderRadius: '8px',
                                fontWeight: 600,
                                boxShadow: theme.shadows[2]
                              }}
                            >
                              {t?.findings?.actions?.adoptAsFinding || 'Adopt as Finding'}
                            </Button>
                          </Box>
                        ) : (
                          <Card
                            elevation={0}
                            sx={{
                              p: 4,
                              border: '2px solid',
                              borderColor: 'primary.main',
                              borderRadius: '16px',
                              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`
                            }}
                          >
                            <Box sx={{ textAlign: 'center', mb: 4 }}>
                              <Avatar
                                sx={{
                                  width: 48,
                                  height: 48,
                                  bgcolor: 'primary.main',
                                  mx: 'auto',
                                  mb: 2
                                }}
                              >
                                <Shield style={{ fontSize: 24 }} />
                              </Avatar>
                              <Typography variant='h6' fontWeight={700} color='primary.main'>
                                {t?.findings?.adoptingData || 'Finding Adoption Form'}
                              </Typography>
                              <Typography variant='body2' color='text.secondary'>
                                {isAr 
                                  ? 'يرجى ملء التفاصيل أدناه لتحويل هذا البند غير المتوافق إلى مخالفة رسمية'
                                  : 'Please complete the details below to convert this non-compliant item to an official finding'
                                }
                              </Typography>
                            </Box>
                            
                            <Grid container spacing={3}>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  label={t?.findings?.fields?.descriptionAr || 'Description (AR)'}
                                  size='medium'
                                  multiline
                                  rows={3}
                                  value={accreditationForms[result.inspectionItemId].descriptionAr}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'descriptionAr', e.target.value)
                                  }
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '8px',
                                      '&:hover fieldset': { borderColor: 'primary.main' }
                                    }
                                  }}
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  label={t?.findings?.fields?.description || 'Description'}
                                  size='medium'
                                  multiline
                                  rows={3}
                                  value={accreditationForms[result.inspectionItemId].description}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'description', e.target.value)
                                  }
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '8px',
                                      '&:hover fieldset': { borderColor: 'primary.main' }
                                    }
                                  }}
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <FormControl fullWidth size='medium'>
                                  <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>
                                    {t?.findings?.fields?.severity || 'Severity'}
                                  </InputLabel>
                                  <Select
                                    value={accreditationForms[result.inspectionItemId].severity}
                                    label={t?.findings?.fields?.severity || 'Severity'}
                                    onChange={e =>
                                      handleUpdateForm(result.inspectionItemId, 'severity', e.target.value)
                                    }
                                    sx={{
                                      borderRadius: '8px',
                                      '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'primary.main'
                                      }
                                    }}
                                  >
                                      <MenuItem value='عالي'>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <Avatar sx={{ width: 20, height: 20, bgcolor: 'error.main' }}>
                                            <AlertTriangle style={{ fontSize: 12 }} />
                                          </Avatar>
                                          {t?.priority?.high || 'High'}
                                        </Box>
                                      </MenuItem>
                                      <MenuItem value='متوسط'>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <Avatar sx={{ width: 20, height: 20, bgcolor: 'warning.main' }}>
                                            <AlertTriangle style={{ fontSize: 12 }} />
                                          </Avatar>
                                          {t?.priority?.medium || 'Medium'}
                                        </Box>
                                      </MenuItem>
                                      <MenuItem value='منخفض'>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <Avatar sx={{ width: 20, height: 20, bgcolor: 'success.main' }}>
                                            <CheckCircle2 style={{ fontSize: 12 }} />
                                          </Avatar>
                                          {t?.priority?.low || 'Low'}
                                        </Box>
                                      </MenuItem>
                                  </Select>
                                </FormControl>
                              </Grid>
                              <Grid size={{ xs: 12 }}>
                                <TextField
                                  fullWidth
                                  label={t?.findings?.correctiveActions?.correctiveActionAr || 'Corrective Action (Arabic)'}
                                  size='medium'
                                  multiline
                                  rows={3}
                                  value={accreditationForms[result.inspectionItemId].correctiveActionAr}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'correctiveActionAr', e.target.value)
                                  }
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '8px',
                                      '&:hover fieldset': { borderColor: 'primary.main' }
                                    }
                                  }}
                                />
                              </Grid>
                              <Grid size={{ xs: 12 }}>
                                <TextField
                                  fullWidth
                                  label={t?.findings?.correctiveActions?.correctiveAction || 'Corrective Action (English)'}
                                  size='medium'
                                  multiline
                                  rows={3}
                                  value={accreditationForms[result.inspectionItemId].correctiveAction}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'correctiveAction', e.target.value)
                                  }
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '8px',
                                      '&:hover fieldset': { borderColor: 'primary.main' }
                                    }
                                  }}
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  type='datetime-local'
                                  label={t?.findings?.correctiveActions?.dueDate || 'Due Date'}
                                  size='medium'
                                  InputLabelProps={{ shrink: true }}
                                  value={
                                    accreditationForms[result.inspectionItemId].dueDate
                                      ? accreditationForms[result.inspectionItemId].dueDate.substring(0, 16)
                                      : ''
                                  }
                                  onChange={e => {
                                    const val = e.target.value
                                    handleUpdateForm(
                                      result.inspectionItemId,
                                      'dueDate',
                                      val ? new Date(val).toISOString() : ''
                                    )
                                  }}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '8px',
                                      '&:hover fieldset': { borderColor: 'primary.main' }
                                    }
                                  }}
                                />
                              </Grid>

                              <Grid size={{ xs: 12 }}>
                                <Box sx={{ mb: 2 }}>
                                  <Typography variant='subtitle2' fontWeight={600} mb={2} color='text.secondary'>
                                    <Calendar size={16} className='inline mr-1' />
                                    {t?.findings?.correctiveActions?.attachedPhotos || 'Attached Photos Of The Finding'}
                                  </Typography>
                                  <Paper
                                    sx={{
                                      p: 3,
                                      border: '2px dashed',
                                      borderColor: 'divider',
                                      borderRadius: '12px',
                                      bgcolor: alpha(theme.palette.background.default, 0.5)
                                    }}
                                  >
                                    <Stack direction='row' spacing={2} flexWrap='wrap'>
                                      {accreditationForms[result.inspectionItemId]?.imageUrls?.map(
                                        (url: string, index: number) => (
                                          <Badge
                                            key={`remote-${index}`}
                                            badgeContent={
                                              <IconButton
                                                size='small'
                                                color='error'
                                                sx={{
                                                  bgcolor: 'white',
                                                  width: 24,
                                                  height: 24,
                                                  '&:hover': { bgcolor: 'error.light' }
                                                }}
                                                onClick={() => {
                                                  const newUrls = [...accreditationForms[result.inspectionItemId].imageUrls]
                                                  newUrls.splice(index, 1)
                                                  handleUpdateForm(result.inspectionItemId, 'imageUrls', newUrls)
                                                }}
                                              >
                                                <Trash2 size={12} />
                                              </IconButton>
                                            }
                                          >
                                            <Box
                                              component='img'
                                              src={url}
                                              sx={{
                                                width: 80,
                                                height: 80,
                                                objectFit: 'cover',
                                                borderRadius: '8px',
                                                border: '2px solid',
                                                borderColor: 'divider'
                                              }}
                                            />
                                          </Badge>
                                        )
                                      )}

                                      {accreditationForms[result.inspectionItemId]?.pendingFiles?.map(
                                        (file: File, index: number) => (
                                          <Badge
                                            key={`local-${index}`}
                                            badgeContent={
                                              <IconButton
                                                size='small'
                                                color='error'
                                                sx={{
                                                  bgcolor: 'white',
                                                  width: 24,
                                                  height: 24,
                                                  '&:hover': { bgcolor: 'error.light' }
                                                }}
                                                onClick={() => {
                                                  const newFiles = [
                                                    ...accreditationForms[result.inspectionItemId].pendingFiles
                                                  ]
                                                  newFiles.splice(index, 1)
                                                  handleUpdateForm(result.inspectionItemId, 'pendingFiles', newFiles)
                                                }}
                                              >
                                                <Trash2 size={12} />
                                              </IconButton>
                                            }
                                          >
                                            <Box
                                              component='img'
                                              src={URL.createObjectURL(file)}
                                              sx={{
                                                width: 80,
                                                height: 80,
                                                objectFit: 'cover',
                                                borderRadius: '8px',
                                                border: '2px dashed',
                                                borderColor: 'primary.main'
                                              }}
                                            />
                                          </Badge>
                                        )
                                      )}

                                      <Button
                                        variant='outlined'
                                        component='label'
                                        sx={{
                                          width: 80,
                                          height: 80,
                                          borderRadius: '8px',
                                          border: '2px dashed',
                                          borderColor: 'primary.main',
                                          color: 'primary.main',
                                          flexDirection: 'column',
                                          gap: 0.5,
                                          '&:hover': {
                                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                                            borderColor: 'primary.dark'
                                          }
                                        }}
                                      >
                                        <Plus size={20} />
                                        <Typography variant='caption' sx={{ fontSize: '0.65rem' }}>
                                          {isAr ? 'إضافة' : 'Add'}
                                        </Typography>
                                        <input
                                          type='file'
                                          hidden
                                          accept='image/*'
                                          onChange={e => handleFileUpload(result.inspectionItemId, e)}
                                        />
                                      </Button>
                                    </Stack>
                                  </Paper>
                                </Box>
                              </Grid>

                              <Grid size={{ xs: 12 }}>
                                <Stack direction='row' spacing={2} justifyContent='flex-end' sx={{ mt: 3 }}>
                                  <Button
                                    onClick={() =>
                                      setAccreditationForms(p => {
                                        const n = { ...p }
                                        delete n[result.inspectionItemId]
                                        return n
                                      })
                                    }
                                    variant='outlined'
                                    size='large'
                                    sx={{
                                      px: 4,
                                      py: 1.5,
                                      borderRadius: '8px',
                                      fontWeight: 600
                                    }}
                                  >
                                    {t?.common?.cancel || 'Cancel'}
                                  </Button>
                                  <Button
                                    variant='contained'
                                    onClick={() => handleAccreditSubmit(result.inspectionItemId)}
                                    disabled={isSaveAndAdopt === result.inspectionItemId}
                                    size='large'
                                    startIcon={<Shield size={18} />}
                                    sx={{
                                      px: 4,
                                      py: 1.5,
                                      borderRadius: '8px',
                                      fontWeight: 600,
                                      boxShadow: theme.shadows[2]
                                    }}
                                  >
                                    {isSaveAndAdopt === result.inspectionItemId 
                                      ? (isAr ? 'جاري الحفظ...' : 'Saving...') 
                                      : (t?.findings?.actions?.saveAndAdopt || 'Save And Adopt')
                                    }
                                    {isSaveAndAdopt === result.inspectionItemId && (
                                      <CircularProgress size={20} sx={{ ml: 2, color: 'inherit' }} />
                                    )}
                                  </Button>
                                </Stack>
                              </Grid>
                            </Grid>
                          </Card>
                        )
                      ) : (
                        <Card
                          elevation={0}
                          sx={{
                            p: 4,
                            background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.05)} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
                            border: '2px solid',
                            borderColor: 'success.light',
                            borderRadius: '16px'
                          }}
                        >
                          <Box sx={{ mb: 3 }}>
                            <Stack direction='row' alignItems='center' spacing={2}>
                              <Avatar sx={{ bgcolor: 'success.main', width: 32, height: 32 }}>
                                <Shield size={18} />
                              </Avatar>
                              <Typography variant='h6' fontWeight={700} color='success.main'>
                                {t?.findings?.status?.adoptedFinding || 'Adopted Finding'}
                              </Typography>
                              <Divider orientation='vertical' flexItem sx={{ borderColor: 'success.light' }} />
                              {finding.assignedToUserId || finding.assignedToDepartmentId ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Chip
                                    label={t?.findings?.status?.assigned || 'Assigned'}
                                    size='small'
                                    color='success'
                                    icon={<UserCheck size={14} />}
                                    sx={{ fontWeight: 600 }}
                                  />
                                  <Typography variant='body2' sx={{ color: 'success.main', fontWeight: 500 }}>
                                    {finding.assignedToUserName 
                                      ? `${isAr ? 'إلى' : 'To'}: ${finding.assignedToUserName}`
                                      : finding.assignedToDepartmentName
                                        ? `${isAr ? 'إلى' : 'To'}: ${finding.assignedToDepartmentName}`
                                        : ''
                                    }
                                  </Typography>
                                </Box>
                              ) : (
                                <Chip
                                  label={t?.findings?.status?.waitingForCorrector || 'Waiting For Corrector Assigning'}
                                  size='small'
                                  color='warning'
                                  icon={<Clock size={14} />}
                                  sx={{ fontWeight: 600 }}
                                />
                              )}
                              <Divider orientation='vertical' flexItem sx={{ borderColor: 'success.light' }} />
                              <Chip
                                label={`${t?.findings?.fields?.severity || 'Severity'}: ${finding.severity}`}
                                size='small'
                                variant='filled'
                                sx={{
                                  fontWeight: 'bold',
                                  backgroundColor:
                                    finding.severity === 'عالي'
                                      ? theme.palette.error.dark
                                      : finding.severity === 'متوسط'
                                        ? theme.palette.warning.dark
                                        : theme.palette.success.dark,
                                  color: '#fff'
                                }}
                              />
                            </Stack>
                          </Box>

                          {/* Finding Details */}
                          <Box sx={{ mb: 3 }}>
                            <Typography variant='body1' fontWeight={600} mb={1}>
                              {isAr ? finding.descriptionAr : finding.description}
                            </Typography>
                            <Typography variant='body2' color='text.secondary' mb={2}>
                              <strong>{isAr ? 'التصحيح المطلوب' : 'Required Correction'}:</strong>{' '}
                              {isAr ? finding.correctiveActionAr : finding.correctiveAction}
                            </Typography>
                          </Box>

                          {/* Assignment Section */}
                          {!(finding.assignedToUserId || finding.assignedToDepartmentId) && (
                            <Card
                              elevation={0}
                              sx={{
                                p: 3,
                                border: '2px dashed',
                                borderColor: 'warning.main',
                                borderRadius: '12px',
                                bgcolor: alpha(theme.palette.warning.main, 0.02)
                              }}
                            >
                              <Box sx={{ textAlign: 'center', mb: 3 }}>
                                <Avatar sx={{ bgcolor: 'warning.main', mx: 'auto', mb: 1, width: 40, height: 40 }}>
                                  <BriefcaseBusiness style={{ fontSize: 20 }} />
                                </Avatar>
                                <Typography variant='h6' fontWeight={600} color='warning.main' mb={1}>
                                  {isAr ? 'إسناد المخالفة' : 'Assign Finding'}
                                </Typography>
                                <Typography variant='body2' color='text.secondary'>
                                  {isAr 
                                    ? 'اختر مستخدمًا أو قسمًا مسؤولاً عن معالجة هذه المخالفة'
                                    : 'Choose a user or department responsible for handling this finding'
                                  }
                                </Typography>
                              </Box>
                              
                              <Grid container spacing={2} alignItems='center'>
                                <Grid size={{ xs: 12, sm: 4 }}>
                                  <FormControl fullWidth size='medium'>
                                    <Select
                                      fullWidth
                                      size='medium'
                                      value={assignmentData[finding.id]?.type || 'User'}
                                      onChange={e =>
                                        setAssignmentData(p => ({
                                          ...p,
                                          [finding.id]: {
                                            type: e.target.value as 'User' | 'Department',
                                            selectedId: ''
                                          }
                                        }))
                                      }
                                      sx={{
                                        borderRadius: '8px',
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                          borderColor: 'warning.main'
                                        }
                                      }}
                                    >
                                      <MenuItem value='User'>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <User style={{ fontSize: 18, color: theme.palette.primary.main }} />
                                          {t?.common?.user || 'User'}
                                        </Box>
                                      </MenuItem>
                                      <MenuItem value='Department'>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <Building style={{ fontSize: 18, color: theme.palette.primary.main }} />
                                          {t?.common?.department || 'Department'}
                                        </Box>
                                      </MenuItem>
                                    </Select>
                                  </FormControl>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 5 }}>
                                  <Select
                                    fullWidth
                                    size='medium'
                                    value={assignmentData[finding.id]?.selectedId || ''}
                                    onChange={e => {
                                      if (e.target.value === 'ADD_NEW_USER') {
                                        setOpenUserModal(true)
                                      } else {
                                        setAssignmentData(p => ({
                                          ...p,
                                          [finding.id]: { ...p[finding.id], selectedId: e.target.value }
                                        }))
                                      }
                                    }}
                                    sx={{
                                      borderRadius: '8px',
                                      '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'warning.main'
                                      }
                                    }}
                                  >
                                    {assignmentData[finding.id]?.type === 'User' && (
                                      <MenuItem value='ADD_NEW_USER' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          <Plus size={16} />
                                          {t?.actions?.addNewUser || 'Add New User'}
                                        </Box>
                                      </MenuItem>
                                    )}

                                    {assignmentData[finding.id]?.type === 'User'
                                      ? users.map(u => (
                                          <MenuItem key={u.id} value={u.id}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                              <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                                                {u.fullName.charAt(0)}
                                              </Avatar>
                                              {isAr ? u.fullNameAr : u.fullName}
                                            </Box>
                                          </MenuItem>
                                        ))
                                      : departments.map(d => (
                                          <MenuItem key={d.id} value={d.id}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                              <Building style={{ fontSize: 16, color: theme.palette.primary.main }} />
                                              {isAr ? d.nameAr : d.name}
                                            </Box>
                                          </MenuItem>
                                        ))}
                                  </Select>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 3 }}>
                                  <Button
                                    variant='contained'
                                    size='large'
                                    fullWidth
                                    onClick={() => handleAssignSubmit(finding.id)}
                                    disabled={isAssigning === finding.id}
                                    startIcon={<UserCheck size={18} />}
                                    sx={{
                                      borderRadius: '8px',
                                      fontWeight: 600,
                                      boxShadow: theme.shadows[2],
                                      py: 1.5
                                    }}
                                  >
                                    {isAssigning === finding.id 
                                      ? (isAr ? 'جاري الإسناد...' : 'Assigning...') 
                                      : (isAr ? 'إسناد' : 'Assign')
                                    }
                                    {isAssigning === finding.id && (
                                      <CircularProgress size={20} sx={{ ml: 1, color: 'inherit' }} />
                                    )}
                                  </Button>
                                </Grid>
                              </Grid>
                            </Card>
                          )}
                        </Card>
                      )}
                    </Box>
                  )}
                </Box>
              </AccordionDetails>
            </Accordion>
          )
        })}
      </Box>

      {/* Preview Image Modal */}
      <Dialog open={!!previewImage} onClose={handleClosePreview} maxWidth='lg'>
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <IconButton
            onClick={handleClosePreview}
            sx={{ position: 'absolute', right: 8, top: 8, bgcolor: 'rgba(0,0,0,0.5)', color: 'white' }}
          >
            <X size={20} />
          </IconButton>
          {previewImage && <img src={previewImage} alt='Preview' style={{ maxWidth: '100%', display: 'block' }} />}
        </DialogContent>
      </Dialog>

      {/* Add User Modal */}
      <Dialog open={openUserModal} onClose={() => setOpenUserModal(false)} maxWidth='md' fullWidth>
        <DialogTitle sx={{ 
          bgcolor: 'primary.main', 
          color: 'white',
          py: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <Avatar sx={{ bgcolor: 'white', color: 'primary.main' }}>
            <Plus />
          </Avatar>
          <Typography variant='h6' fontWeight={700}>
            {isAr ? 'إضافة مستخدم جديد' : 'Add New User'}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          <Card elevation={0} sx={{ 
            border: '1px solid', 
            borderColor: 'divider',
            borderRadius: '12px',
            p: 3,
            mb: 3
          }}>
            <Typography variant='body2' color='text.secondary' mb={3}>
              {isAr 
                ? 'املأ النموذج أدناه لإضافة مستخدم جديد إلى النظام'
                : 'Fill the form below to add a new user to the system'
              }
            </Typography>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'الاسم الكامل' : 'Full Name'}
                  value={newUser.fullName}
                  onChange={e => setNewUser(p => ({ ...p, fullName: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      '&:hover fieldset': { borderColor: 'primary.main' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'الاسم الكامل (عربي)' : 'Full Name (Arabic)'}
                  value={newUser.fullNameAr}
                  onChange={e => setNewUser(p => ({ ...p, fullNameAr: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      '&:hover fieldset': { borderColor: 'primary.main' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'البريد الإلكتروني' : 'Email'}
                  type='email'
                  value={newUser.email}
                  onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      '&:hover fieldset': { borderColor: 'primary.main' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'اسم المستخدم' : 'Username'}
                  value={newUser.userName}
                  onChange={e => setNewUser(p => ({ ...p, userName: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      '&:hover fieldset': { borderColor: 'primary.main' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>
                    {isAr ? 'القسم' : 'Department'}
                  </InputLabel>
                  <Select
                    value={newUser.departmentId}
                    label={isAr ? 'القسم' : 'Department'}
                    onChange={e => setNewUser(p => ({ ...p, departmentId: e.target.value }))}
                    sx={{
                      borderRadius: '8px',
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main'
                      }
                    }}
                  >
                    {departments.map(d => (
                      <MenuItem key={d.id} value={d.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Building style={{ fontSize: 16, color: theme.palette.primary.main }} />
                          {isAr ? d.nameAr : d.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Card>
        </DialogContent>
        <DialogActions sx={{ p: 4, pt: 0 }}>
          <Button
            onClick={() => setOpenUserModal(false)}
            variant='outlined'
            size='large'
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: '8px',
              fontWeight: 600
            }}
          >
            {t?.common?.cancel || 'Cancel'}
          </Button>
          <Button
            onClick={handleAddUser}
            variant='contained'
            disabled={isAddingUser}
            startIcon={<Plus size={18} />}
            size='large'
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: theme.shadows[2]
            }}
          >
            {isAddingUser 
              ? (isAr ? 'جاري الإضافة...' : 'Adding...') 
              : (t?.actions?.addUser || 'Add User')
            }
            {isAddingUser && <CircularProgress size={20} sx={{ ml: 1, color: 'inherit' }} />}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </Box>
  )
}

export default Inspector

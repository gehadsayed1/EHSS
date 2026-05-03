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
  DialogContent
} from '@mui/material'
import { useTheme } from '@mui/material/styles'

// Icons
import { Trash2, Plus, CheckCircle2, AlertCircle, UserCheck, Building, User, X } from 'lucide-react'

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
import { useDictionary } from '@/contexts/DictionaryContext'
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
  const dictionary = useDictionary()
  const { showToast, ToastElement } = useToast()

  // --- States ---
  const [findings, setFindings] = useState<FindingType[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [departments, setDepartments] = useState<DepartmentType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [questions, setQuestions] = useState<InspectionChecklistItem[]>([]) // تخزين الأسئلة

  // إدارة عملية الاعتماد (لكل بند بشكل مستقل)
  const [accreditationForms, setAccreditationForms] = useState<{ [key: string]: any }>({})

  // إدارة الإسناد (الموجودة مسبقاً)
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
    departmentId: ''
  })

  const [previewImage, setPreviewImage] = useState<string | null>(null)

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
      showToast(isAr ? 'حدث خطأ أثناء الاعتماد' : 'Error during adoption', 'error')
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
      setNewUser({ email: '', password: '', fullName: '', fullNameAr: '', departmentId: '' })
    } catch (error) {
      console.error('Error creating user:', error)
      showToast(isAr ? 'فشل في إضافة الموظف' : 'Failed To Add The User', 'error')
    } finally {
      setIsSavingUser(false)
    }
  }

  const handleOpenPreview = (url: string) => setPreviewImage(url)
  const handleClosePreview = () => setPreviewImage(null)

  if (loading)
    return (
      <Box className='flex flex-col items-center justify-center p-10'>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>{isAr ? 'جاري جلب نتائج التفتيش... ' : 'Fetching Inspection Results...'}</Typography>
      </Box>
    )

  return (
    <Box className='px-2'>
      <Typography variant='h5' className='font-bold mb-6 text-primary'>
        {isAr ? 'نتائج التفتيش وإدارة المخالفات' : 'Inspection Results And Findings Management'}
      </Typography>

      <Grid container spacing={6}>
        {results.map(result => {
          const finding = findings.find(f => f.inspectionItemId === result.inspectionItemId)
          const isAccrediting = !!accreditationForms[result.inspectionItemId]
          const questionData = questions.find(q => q.id === result.inspectionItemId)

          return (
            <Grid size={{ xs: 12 }} key={result.id}>
              <Card
                sx={{
                  borderLeft: `5px solid ${result.isCompliant ? theme.palette.success.main : theme.palette.error.main}`,
                  opacity: result.isCompliant ? 0.8 : 1,
                  boxShadow: 10
                }}
              >
                <CardContent>
                  <Stack direction='row' justifyContent='space-between' alignItems='center' mb={3}>
                    <Box>
                      <Typography variant='h6' className='font-bold text-[#fff]' sx={{ mb: 1 }}>
                        {isAr ? 'الاختبار' : 'Test'}:{' '}
                        {isAr
                          ? questionData?.textAr || 'جاري تحميل نص السؤال...'
                          : questionData?.text || 'Test text loading...'}
                      </Typography>
                    </Box>
                    <Chip
                      label={
                        result.isCompliant
                          ? `${isAr ? 'مطابق' : 'Compliant'}`
                          : `${isAr ? 'غير مطابق' : 'Not Compliant'}`
                      }
                      color={result.isCompliant ? 'success' : 'error'}
                      icon={result.isCompliant ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    />
                  </Stack>

                  <Typography variant='body1' className='mb-4 mt-2'>
                    <strong>{isAr ? 'ملاحظات' : 'Notes'}:</strong> {isAr ? result.noteAr : result.note}
                  </Typography>

                  <Typography variant='h6' color='text.secondary'>
                    {isAr ? 'تاريخ النتيجة' : 'Result Date'}:{' '}
                    {new Date(result.createdAt).toLocaleString(isAr ? 'ar-EG' : 'en-EG', {
                      year: 'numeric',
                      month: 'numeric',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </Typography>

                  {result.imageUrl && (
                    <img
                      src={result.imageUrl}
                      alt='Result'
                      className='w-32 h-32 mt-5 object-cover rounded-md border cursor-pointer hover:opacity-80 transition-opacity'
                      onClick={() => result.imageUrl && handleOpenPreview(result.imageUrl)}
                    />
                  )}

                  {!result.isCompliant && (
                    <Box>
                      {!finding ? (
                        !isAccrediting ? (
                          <Button
                            variant='contained'
                            color='error'
                            sx={{ mt: 6 }}
                            onClick={() => handleStartAccredit(result)}
                          >
                            {isAr ? 'اعتماد كمخالفة' : 'Adopted As A Finding'}
                          </Button>
                        ) : (
                          <Paper
                            sx={{ p: 4, mt: 4, '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
                            variant='outlined'
                          >
                            <Typography className='font-bold mb-6'>
                              {isAr ? 'بيانات اعتماد المخالفة' : 'Finding Adopting Data'}
                            </Typography>
                            <Grid container spacing={3}>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  label={dictionary['module_2']?.critical[68] || ''}
                                  size='small'
                                  value={accreditationForms[result.inspectionItemId].descriptionAr}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'descriptionAr', e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  label={dictionary['module_2']?.critical[69] || ''}
                                  size='small'
                                  value={accreditationForms[result.inspectionItemId].description}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'description', e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }} sx={{ my: 2 }}>
                                <FormControl fullWidth size='small'>
                                  <InputLabel>{isAr ? 'الخطورة' : 'Severity'}</InputLabel>
                                  <Select
                                    value={accreditationForms[result.inspectionItemId].severity}
                                    label={isAr ? 'الخطورة' : 'Severity'}
                                    onChange={e =>
                                      handleUpdateForm(result.inspectionItemId, 'severity', e.target.value)
                                    }
                                  >
                                    <MenuItem value='عالي'>{isAr ? 'عالي' : 'High'}</MenuItem>
                                    <MenuItem value='متوسط'>{isAr ? 'متوسط' : 'Medium'}</MenuItem>
                                    <MenuItem value='منخفض'>{isAr ? 'منخفض' : 'Low'}</MenuItem>
                                  </Select>
                                </FormControl>
                              </Grid>
                              <Grid size={{ xs: 12 }}>
                                <TextField
                                  fullWidth
                                  label={isAr ? 'الإجراء التصحيحي (بالعربي)' : 'Corrective Action (Arabic)'}
                                  size='small'
                                  multiline
                                  rows={2}
                                  value={accreditationForms[result.inspectionItemId].correctiveActionAr}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'correctiveActionAr', e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={{ xs: 12 }}>
                                <TextField
                                  fullWidth
                                  label={isAr ? 'الإجراء التصحيحي (بالانكليزي)' : 'Corrective Action (English)'}
                                  size='small'
                                  multiline
                                  rows={2}
                                  value={accreditationForms[result.inspectionItemId].correctiveAction}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'correctiveAction', e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }} sx={{ mt: 3 }}>
                                <TextField
                                  fullWidth
                                  type='datetime-local'
                                  label={isAr ? 'تاريخ و وقت الاستحقاق' : 'Due Date'}
                                  size='small'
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
                                />
                              </Grid>

                              <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                                <Typography variant='caption'>
                                  {isAr ? 'الصور المرفقة للمخالفة' : 'Attached Photos Of The Finding'}:
                                </Typography>
                                <Stack direction='row' spacing={5} mt={4}>
                                  {accreditationForms[result.inspectionItemId]?.imageUrls?.map(
                                    (url: string, index: number) => (
                                      <Badge
                                        key={`remote-${index}`}
                                        badgeContent={
                                          <IconButton
                                            size='small'
                                            color='error'
                                            sx={{ bgcolor: 'white' }}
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
                                        <img src={url} className='w-16 h-16 object-cover rounded border' />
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
                                            sx={{ bgcolor: 'white' }}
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
                                        <img
                                          src={URL.createObjectURL(file)}
                                          className='w-16 h-16 object-cover rounded border border-dashed border-primary'
                                        />
                                      </Badge>
                                    )
                                  )}

                                  <Button
                                    variant='outlined'
                                    size='small'
                                    component='label'
                                    startIcon={<Plus size={16} />}
                                  >
                                    {isAr ? 'إضافة' : 'Add'}
                                    <input
                                      type='file'
                                      hidden
                                      accept='image/*'
                                      onChange={e => handleFileUpload(result.inspectionItemId, e)}
                                    />
                                  </Button>
                                </Stack>
                              </Grid>

                              <Grid size={{ xs: 12 }} className='flex justify-end gap-2 mt-3 mb-1'>
                                <Button
                                  onClick={() =>
                                    setAccreditationForms(p => {
                                      const n = { ...p }

                                      delete n[result.inspectionItemId]

                                      return n
                                    })
                                  }
                                >
                                  {isAr ? 'إالغاء' : 'Cancel'}{' '}
                                </Button>
                                <Button
                                  variant='contained'
                                  onClick={() => handleAccreditSubmit(result.inspectionItemId)}
                                  disabled={isSaveAndAdopt === result.inspectionItemId}
                                  sx={{ display: 'flex', gap: 2 }}
                                >
                                  {isAr ? '   حفظ واعتماد ' : 'Save And Adopt'}
                                  {isSaveAndAdopt === result.inspectionItemId && (
                                    <CircularProgress size={20} sx={{ ml: 2, color: 'inherit' }} />
                                  )}
                                </Button>
                              </Grid>
                            </Grid>
                          </Paper>
                        )
                      ) : (
                        <Box className='py-5 bg-[#28243d] rounded-md mt-3'>
                          <Stack direction='row' alignItems='center' spacing={2} mb={4}>
                            <Chip
                              label={isAr ? 'مخالفة معتمدة' : 'Adopted Finding'}
                              size='small'
                              color='info'
                              variant='outlined'
                            />
                            <Divider
                              orientation='vertical'
                              flexItem
                              sx={{
                                mx: 1,
                                height: 20,
                                alignSelf: 'center',
                                borderColor: 'rgba(148, 163, 184, 0.4)'
                              }}
                            />
                            {finding.assignedToUserId || finding.assignedToDepartmentId ? (
                              <Chip
                                label={isAr ? 'تم الإسناد' : 'Assigned'}
                                size='small'
                                color='success'
                                icon={<UserCheck size={14} />}
                              />
                            ) : (
                              <Chip
                                label={isAr ? 'بانتظار إسناد مصحح' : 'Waiting For Corrector Assigning'}
                                size='small'
                                color='warning'
                              />
                            )}
                            <Divider
                              orientation='vertical'
                              flexItem
                              sx={{
                                mx: 1,
                                height: 20,
                                alignSelf: 'center',
                                borderColor: 'rgba(148, 163, 184, 0.4)'
                              }}
                            />
                            <Chip
                              label={`${isAr ? 'الخطورة' : 'Severity'}: ${finding.severity}`}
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

                          {!(finding.assignedToUserId || finding.assignedToDepartmentId) && (
                            <Grid container spacing={2} alignItems='center'>
                              <Grid size={{ xs: 4 }}>
                                <Select
                                  fullWidth
                                  size='small'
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
                                >
                                  <MenuItem value='User'>{isAr ? 'موظف' : 'User'}</MenuItem>
                                  <MenuItem value='Department'>{isAr ? 'قسم' : 'Department'}</MenuItem>
                                </Select>
                              </Grid>
                              <Grid size={{ xs: 5 }}>
                                <Select
                                  fullWidth
                                  size='small'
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
                                >
                                  {assignmentData[finding.id]?.type === 'User' && (
                                    <MenuItem value='ADD_NEW_USER' sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                                      <Plus size={16} /> {isAr ? 'إضافة موظف جديد' : 'Adding New User'}
                                    </MenuItem>
                                  )}

                                  {assignmentData[finding.id]?.type === 'User'
                                    ? users.map(u => (
                                        <MenuItem key={u.id} value={u.id}>
                                          {isAr ? u.fullNameAr : u.fullName}
                                        </MenuItem>
                                      ))
                                    : departments.map(d => (
                                        <MenuItem key={d.id} value={d.id}>
                                          {isAr ? d.nameAr : d.name}
                                        </MenuItem>
                                      ))}
                                </Select>
                              </Grid>
                              <Grid size={{ xs: 3 }}>
                                <Button
                                  variant='contained'
                                  size='medium'
                                  fullWidth
                                  onClick={() => handleAssignSubmit(finding.id)}
                                  disabled={isAssigning === finding.id}
                                  sx={{ borderRadius: 4, display: 'flex', gap: 2 }}
                                >
                                  {isAr ? 'إسناد' : 'Assigning'}{' '}
                                  {isAssigning === finding.id && <CircularProgress size={24} color='inherit' />}
                                </Button>
                              </Grid>
                            </Grid>
                          )}
                        </Box>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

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
      <Dialog open={openUserModal} onClose={() => setOpenUserModal(false)} fullWidth maxWidth='sm'>
        <DialogTitle className='font-bold flex items-center gap-2'>
          <User size={22} />
          {isAr ? 'إضافة موظف جديد' : 'Add New User'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={4} sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'الاسم الكامل (عربي)' : 'Full Name (Arabic)'}
                  size='small'
                  value={newUser.fullNameAr}
                  onChange={e => setNewUser({ ...newUser, fullNameAr: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'الاسم الكامل (إنجليزي)' : 'Full Name (English)'}
                  size='small'
                  value={newUser.fullName}
                  onChange={e => setNewUser({ ...newUser, fullName: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={isAr ? 'البريد الإلكتروني' : 'Email'}
                  size='small'
                  value={newUser.email}
                  onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  type='password'
                  label={isAr ? 'كلمة المرور' : 'Password'}
                  size='small'
                  value={newUser.password}
                  onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth size='small'>
                  <InputLabel>{isAr ? 'القسم' : 'Department'}</InputLabel>
                  <Select
                    label={isAr ? 'القسم' : 'Department'}
                    value={newUser.departmentId}
                    onChange={e => setNewUser({ ...newUser, departmentId: e.target.value })}
                  >
                    {departments.map(d => (
                      <MenuItem key={d.id} value={d.id}>
                        {isAr ? d.nameAr : d.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setOpenUserModal(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
          <Button variant='contained' onClick={handleCreateUserSubmit} disabled={isSavingUser}>
            {isSavingUser ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ' : 'Save'}{' '}
            {isSavingUser && <CircularProgress size={24} color='inherit' />}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </Box>
  )
}

export default Inspector

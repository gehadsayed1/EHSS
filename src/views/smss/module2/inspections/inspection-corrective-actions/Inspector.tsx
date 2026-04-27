'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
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
  FormControl
} from '@mui/material'
import { useTheme } from '@mui/material/styles'

// Icons
import { Trash2, Plus, CheckCircle2, AlertCircle, UserCheck, Building } from 'lucide-react'

// Services & Types
import {
  findingDepartmentAssigning,
  findingUserAssigning,
  getDepartments,
  getInspectionChecklistItems,
  getInspectionFindings,
  getInspectionTemplate,
  getUsers,
  inspectionCreateFinding,
  InspectionsUpload
} from '@/services/operationsSafetyServices'
import type {
  FindingType,
  UserType,
  DepartmentType,
  InspectionResult,
  InspectionChecklistItem
} from '@/services/operationsSafetyServices'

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

  const loadData = useCallback(async () => {
    setLoading(true)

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

      // --- الحل هنا: تهيئة البيانات الافتراضية للإسناد ---
      const initialAssignments: { [key: string]: { type: 'User' | 'Department'; selectedId: string } } = {}

      findingsRes.forEach(f => {
        // نضع 'User' كقيمة افتراضية لكل مخالفة لم يتم إسنادها بعد
        if (!f.assignedToUserId && !f.assignedToDepartmentId) {
          initialAssignments[f.id] = { type: 'User', selectedId: '' }
        }
      })

      setAssignmentData(initialAssignments)

      // -----------------------------------------------
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setLoading(false)
    }
  }, [inspectionId, templateId])

  useEffect(() => {
    loadData()
  }, [loadData])

  // --- Handlers ---

  const handleStartAccredit = (result: InspectionResult) => {
    // إنشاء مصفوفة صور تبدأ بالصورة الأصلية إذا وجدت
    const initialImages = result.imageUrl ? [result.imageUrl] : []

    setAccreditationForms(prev => ({
      ...prev,
      [result.inspectionItemId]: {
        inspectionItemId: result.inspectionItemId,
        descriptionAr: result.noteAr || '',
        description: '',

        // --- التعديل هنا: دمج الصورة القديمة ---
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
    try {
      const form = accreditationForms[itemId]
      const pendingFiles: File[] = form.pendingFiles || []

      let finalImageUrls = [...(form.imageUrls || [])] // الروابط الموجودة مسبقاً (مثل صورة النتيجة الأصلية)

      // 1. رفع الملفات الجديدة واحداً تلو الآخر (أو باستخدام Promise.all)
      if (pendingFiles.length > 0) {
        const uploadPromises = pendingFiles.map(file => InspectionsUpload(file))
        const uploadResults = await Promise.all(uploadPromises)

        // استخراج الروابط من نتائج الرفع الناجحة
        const newRemoteUrls = uploadResults.map(res => res.fileUrl)

        finalImageUrls = [...finalImageUrls, ...newRemoteUrls]
      }

      // 2. تجهيز البيانات النهائية مع الروابط الجديدة
      const payload = {
        ...form,
        imageUrls: finalImageUrls
      }

      // حذف المصفوفة المؤقتة للملفات قبل الإرسال للسيرفر (لأن السيرفر لا يتوقع ملفات هنا)
      delete (payload as any).pendingFiles

      // 3. إرسال طلب الاعتماد النهائي بـ JSON يحتوي على كل الروابط
      await inspectionCreateFinding(inspectionId, payload)

      // تنظيف الحالة
      setAccreditationForms(prev => {
        const newState = { ...prev }

        delete newState[itemId]

        return newState
      })

      loadData()
    } catch (error) {
      console.error('فشل عملية الاعتماد أو الرفع:', error)
      alert('حدث خطأ أثناء رفع الصور أو حفظ البيانات')
    }
  }

  const handleAssignSubmit = async (findingId: string) => {
    const assignment = assignmentData[findingId]

    // التأكد من وجود بيانات للإسناد
    if (!assignment || !assignment.selectedId) return

    const { type, selectedId } = assignment

    try {
      // التحقق الصريح من النوع
      if (type === 'User') {
        await findingUserAssigning(findingId, selectedId)
      } else {
        await findingDepartmentAssigning(findingId, selectedId)
      }

      loadData()
    } catch (error) {
      console.error(error)
    }
  }

  const handleFileUpload = (itemId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files

    if (!files || files.length === 0) return

    const newFile = files[0]

    // جلب الملفات الموجودة مسبقاً (التي لم ترفع بعد)
    const currentFiles = accreditationForms[itemId]?.pendingFiles || []

    // إضافة الملف الجديد للمصفوفة "المعلقة"
    handleUpdateForm(itemId, 'pendingFiles', [...currentFiles, newFile])
  }

  if (loading)
    return (
      <Box className='flex flex-col items-center justify-center p-10'>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>جاري جلب نتائج التفتيش...</Typography>
      </Box>
    )

  return (
    <Box className='px-2'>
      <Typography variant='h5' className='font-bold mb-6 text-primary'>
        نتائج التفتيش وإدارة المخالفات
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
                      {/* <Typography variant='subtitle1' className='font-bold'>
                        بند التفتيش: {result.inspectionItemId.split('-')[0]} 
                      </Typography> */}
                      <Typography variant='h6' className='font-bold text-[#fff]' sx={{ mb: 1 }}>
                        الاختبار : {questionData?.textAr || 'جاري تحميل نص السؤال...'}
                      </Typography>
                    </Box>
                    <Chip
                      label={result.isCompliant ? 'مطابق' : 'غير مطابق'}
                      color={result.isCompliant ? 'success' : 'error'}
                      icon={result.isCompliant ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    />
                  </Stack>

                  <Typography variant='body1' className='mb-4 mt-2'>
                    <strong>ملاحظات:</strong> {result.noteAr || result.note || 'لا توجد ملاحظات'}
                  </Typography>

                  <Typography variant='h6' color='text.secondary'>
                    تاريخ النتيجة:{' '}
                    {new Date(result.createdAt).toLocaleString('en-EG', {
                      year: 'numeric',
                      month: 'numeric',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </Typography>

                  {/* صور النتيجة الأصلية */}
                  {result.imageUrl && (
                    <Box className='mt-4'>
                      <img src={result.imageUrl} alt='Result' className='w-32 h-32 object-cover rounded-md border' />
                    </Box>
                  )}

                  {/* {!result.isCompliant && <Divider className='my-4' />} */}

                  {/* --- منطق الأزرار والعمليات --- */}
                  {!result.isCompliant && (
                    <Box>
                      {!finding ? (
                        // حالة: لم يتم الاعتماد بعد
                        !isAccrediting ? (
                          <Button
                            variant='contained'
                            color='error'
                            sx={{ mt: 6 }}
                            onClick={() => handleStartAccredit(result)}
                          >
                            اعتماد كمخالفة
                          </Button>
                        ) : (
                          // فورم الاعتماد
                          <Paper
                            sx={{ p: 4, mt: 4, '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
                            variant='outlined'
                          >
                            <Typography className='font-bold mb-6'>بيانات اعتماد المخالفة</Typography>
                            <Grid container spacing={3}>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                  fullWidth
                                  label='الوصف (Ar)'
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
                                  label='الوصف (En)'
                                  size='small'
                                  value={accreditationForms[result.inspectionItemId].description}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'description', e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }} sx={{ my: 2 }}>
                                <FormControl fullWidth size='small'>
                                  <InputLabel>الخطورة</InputLabel>
                                  <Select
                                    value={accreditationForms[result.inspectionItemId].severity}
                                    label='الخطورة'
                                    onChange={e =>
                                      handleUpdateForm(result.inspectionItemId, 'severity', e.target.value)
                                    }
                                  >
                                    <MenuItem value='عالي'>عالي</MenuItem>
                                    <MenuItem value='متوسط'>متوسط</MenuItem>
                                    <MenuItem value='منخفض'>منخفض</MenuItem>
                                  </Select>
                                </FormControl>
                              </Grid>
                              <Grid size={{ xs: 12 }}>
                                <TextField
                                  fullWidth
                                  label='الإجراء التصحيحي (Ar)'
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
                                  label='الإجراء التصحيحي (En)'
                                  size='small'
                                  multiline
                                  rows={2}
                                  value={accreditationForms[result.inspectionItemId].correctiveAction}
                                  onChange={e =>
                                    handleUpdateForm(result.inspectionItemId, 'correctiveAction', e.target.value)
                                  }
                                />
                              </Grid>
                              {/* حقل تاريخ ووقت الاستحقاق */}
                              <Grid size={{ xs: 12, sm: 6 }} sx={{ mt: 3 }}>
                                <TextField
                                  fullWidth
                                  type='datetime-local'
                                  label='تاريخ ووقت الاستحقاق'
                                  size='small'
                                  InputLabelProps={{ shrink: true }}
                                  // معالجة القيمة لتناسب تنسيق datetime-local (YYYY-MM-DDTHH:mm)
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

                              {/* إدارة الصور في الفورم */}
                              <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                                <Typography variant='caption'>الصور المرفقة للمخالفة:</Typography>
                                <Stack direction='row' spacing={5} mt={4}>
                                  {/* عرض الصور المرفوعة مسبقاً أو روابط السيرفر */}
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

                                  {/* عرض الصور التي تم اختيارها ولم ترفع بعد (Pending) */}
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
                                        {/* استخدام URL.createObjectURL لعمل معاينة للملف المحلي */}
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
                                    إضافة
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
                                  إلغاء
                                </Button>
                                <Button
                                  variant='contained'
                                  onClick={() => handleAccreditSubmit(result.inspectionItemId)}
                                >
                                  حفظ واعتماد
                                </Button>
                              </Grid>
                            </Grid>
                          </Paper>
                        )
                      ) : (
                        // حالة: المخالفة معتمدة (موجودة في الـ findings)
                        <Box className='py-5 bg-[#28243d] rounded-md mt-3'>
                          <Stack direction='row' alignItems='center' spacing={2} mb={4}>
                            <Chip label='مخالفة معتمدة' size='small' color='info' variant='outlined' />
                            <Divider
                              orientation='vertical'
                              flexItem
                              sx={{
                                mx: 1, // مسافة أفقية حول الخط
                                height: 20,
                                alignSelf: 'center',
                                borderColor: 'rgba(148, 163, 184, 0.4)' // لون slate-500
                              }}
                            />{' '}
                            {finding.assignedToUserId || finding.assignedToDepartmentId ? (
                              <Chip label='تم الإسناد' size='small' color='success' icon={<UserCheck size={14} />} />
                            ) : (
                              <Chip label='بانتظار إسناد مصحح' size='small' color='warning' />
                            )}
                            <Divider
                              orientation='vertical'
                              flexItem
                              sx={{
                                mx: 1, // مسافة أفقية حول الخط
                                height: 20,
                                alignSelf: 'center',
                                borderColor: 'rgba(148, 163, 184, 0.4)' // لون slate-500
                              }}
                            />{' '}
                            <Chip
                              label={`الخطورة: ${finding.severity || 'غير محدد'}`}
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

                          {!(finding.assignedToUserId || finding.assignedToDepartmentId) ? (
                            // واجهة الإسناد
                            <Grid container spacing={2} alignItems='center'>
                              <Grid size={{ xs: 4 }}>
                                <Select
                                  fullWidth
                                  size='small'
                                  // نستخدم القيمة من الـ state مباشرة لأننا هيأناها في loadData
                                  value={assignmentData[finding.id]?.type || 'User'}
                                  onChange={e =>
                                    setAssignmentData(p => ({
                                      ...p,
                                      [finding.id]: {
                                        type: e.target.value as 'User' | 'Department',
                                        selectedId: '' // تصفير الاختيار عند تغيير النوع
                                      }
                                    }))
                                  }
                                >
                                  <MenuItem value='User'>موظف</MenuItem>
                                  <MenuItem value='Department'>قسم</MenuItem>
                                </Select>
                              </Grid>
                              <Grid size={{ xs: 5 }}>
                                <Select
                                  fullWidth
                                  size='small'
                                  value={assignmentData[finding.id]?.selectedId || ''}
                                  onChange={e =>
                                    setAssignmentData(p => ({
                                      ...p,
                                      [finding.id]: { ...p[finding.id], selectedId: e.target.value }
                                    }))
                                  }
                                >
                                  {assignmentData[finding.id]?.type === undefined ||
                                  assignmentData[finding.id]?.type === 'User'
                                    ? users.map(u => (
                                        <MenuItem key={u.id} value={u.id}>
                                          {u.fullNameAr}
                                        </MenuItem>
                                      ))
                                    : departments.map(d => (
                                        <MenuItem key={d.id} value={d.id}>
                                          {d.nameAr}
                                        </MenuItem>
                                      ))}
                                </Select>
                              </Grid>
                              <Grid size={{ xs: 3 }}>
                                <Button
                                  fullWidth
                                  variant='contained'
                                  size='medium'
                                  disabled={!assignmentData[finding.id]?.selectedId}
                                  onClick={() => handleAssignSubmit(finding.id)}
                                  sx={{ borderRadius: 4 }}
                                >
                                  إسناد
                                </Button>
                              </Grid>
                            </Grid>
                          ) : (
                            // عرض معلومات الجهة المسند إليها
                            <Stack direction='row' spacing={2} alignItems='center'>
                              {/* أيقونة ديناميكية حسب الحالة */}
                              {/* {finding.assignedToUserId ? <UserCheck size={18} /> : <Building size={18} />} */}

                              <Typography variant='body2' className='font-bold mt-2'>
                                مسندة إلى: {finding.assignedToUserName || finding.assignedToDepartmentName}
                              </Typography>

                              {/* تمييز النوع باستخدام Chip أو نص ملون */}
                              <Box
                                component='span'
                                sx={{
                                  fontSize: '0.75rem',
                                  padding: '2px 8px',
                                  borderRadius: '12px',
                                  backgroundColor: finding.assignedToUserId ? '#e3f2fd' : '#f5f5f5',
                                  color: finding.assignedToUserId ? '#1976d2' : '#616161',
                                  border: '1px solid',
                                  borderColor: finding.assignedToUserId ? '#bbdefb' : '#e0e0e0',
                                  fontWeight: 'medium'
                                }}
                              >
                                {finding.assignedToUserId ? 'موظف' : 'قسم'}
                              </Box>
                            </Stack>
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
    </Box>
  )
}

export default Inspector

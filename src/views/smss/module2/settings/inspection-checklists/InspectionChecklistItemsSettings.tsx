/* eslint-disable */
'use client'

// React Imports
import { useState, useEffect, useCallback, useMemo } from 'react'

// MUI Imports
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  IconButton,
  TextField,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
  CircularProgress,
  Divider,
  Stack,
  Chip
} from '@mui/material'
import { styled } from '@mui/material/styles'

// Third-party Imports
import { Controller, useForm, UseFormReturn } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { ListCheck, Plus, Trash2, Edit2, ChevronDown, GripVertical, X, SquarePen } from 'lucide-react'

// Context & Services Imports
import { useDictionary } from '@/contexts/DictionaryContext'
import { useParams } from 'next/navigation'
import {
  addInspectionChecklistItem,
  deleteInspectionChecklistItem,
  getInspectionChecklistItems,
  InspectionChecklistItem,
  updateInspectionChecklistItem
} from '@/services/operationsSafetyServices'
import { useErrorToast } from '../../useErrorToast'
// افترضت وجود هذه الخدمات في ملف الخدمات الخاص بك
// import {
//   getInspectionItemsByChecklistId,
//   addInspectionItem,
//   updateInspectionItem,
//   deleteInspectionItem,
//   type InspectionItemDataType // افترضت وجود هذا التايب
// } from '@/services/operationsSafetyServices'

// ==========================================
// 1. Valibot Schema & Types
// ==========================================

export const InspectionItemSchema = v.object({
  id: v.optional(v.string()),
  checklistId: v.string(), // مطلوب لربط السؤال بالقائمة
  text: v.pipe(v.string(), v.minLength(1, 'English text is required')),
  textAr: v.pipe(v.string(), v.minLength(1, 'النص بالعربي مطلوب')),
  // category: v.pipe(v.string(), v.minLength(1, 'English text is required')),
  // categoryAr: v.pipe(v.string(), v.minLength(1, 'النص بالعربي مطلوب')),
  // responseType: v.pipe(v.string(), v.minLength(1, 'Response type is required')), // YesNo, Text, etc.
  weight: v.picklist(['عالي', 'متوسط', 'منخفض'], 'الرجاء اختيار الأولوية بشكل صحيح'),
  displayOrder: v.pipe(v.number(), v.minValue(1, 'Order must be positive'))
})

export type InspectionItemSchemaType = v.InferOutput<typeof InspectionItemSchema>

// ==========================================
// 2. Styled Components (Optional for UI)
// ==========================================
const DragHandle = styled(Box)(({ theme }) => ({
  cursor: 'grab',
  color: theme.palette.text.secondary,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  paddingRight: theme.spacing(1)
}))

// ==========================================
// 3. Sub-Component: ItemForm
// (نموذج الإدخال المستخدم للإضافة والتعديل)
// ==========================================
type ItemFormProps = {
  formMethods: UseFormReturn<InspectionItemSchemaType>
  onSubmit: (data: InspectionItemSchemaType) => Promise<void>
  onCancel: () => void
  isEdit?: boolean
}

const priorityOptions = [
  { en: 'High', ar: 'عالي' },
  { en: 'Medium', ar: 'متوسط' },
  { en: 'Low', ar: 'منخفض' }
]

const ItemForm = ({ formMethods, onSubmit, onCancel, isEdit = false }: ItemFormProps) => {
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const dictionary = useDictionary()
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = formMethods

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={4} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name='text'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                label={dictionary['module_2'].settings['inspection-checklists']['question-ar']}
                error={!!errors.text}
                helperText={errors.text?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name='textAr'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                label={dictionary['module_2'].settings['inspection-checklists']['question-en']}
                error={!!errors.textAr}
                helperText={errors.textAr?.message}
              />
            )}
          />
        </Grid>
        {/* <Grid size={{ xs: 12, sm: 4 }}>
          <Controller
            name='responseType'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label='نوع الاستجابة'
                error={!!errors.responseType}
                helperText={errors.responseType?.message}
                size='small'
              >
                <MenuItem value='YesNo'>نعم/لا (Yes/No)</MenuItem>
                <MenuItem value='Text'>نص (Text)</MenuItem>
                <MenuItem value='Number'>رقم (Number)</MenuItem>
              </TextField>
            )}
          />
        </Grid> */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name='weight'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select // تحويل الحقل إلى Select
                fullWidth
                value={field.value || ''}
                label={dictionary['module_2'].settings['inspection-checklists'].priority}
                error={!!errors.weight}
                helperText={errors.weight?.message}
                size='small'
              >
                {priorityOptions.map(option => (
                  <MenuItem key={option.ar} value={option.ar}>
                    {' '}
                    {/* الـ value دائماً عربي ليطابق الـ API */}
                    {langValue === 'ar' ? option.ar : option.en} {/* العرض فقط يتغير حسب اللغة */}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name='displayOrder'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                type='number'
                label={dictionary['module_2'].settings['inspection-checklists']['display-order']}
                slotProps={{ htmlInput: { min: 1 } }}
                error={!!errors.displayOrder}
                helperText={errors.displayOrder?.message}
                onChange={e => {
                  const val = Number(e.target.value)
                  field.onChange(e.target.value === '' ? '' : Math.max(1, val))
                }}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Stack direction='row' spacing={2} justifyContent='flex-end' sx={{ mt: 2 }}>
            <Button type='submit' variant='contained' disabled={isSubmitting}>
              {isSubmitting ? dictionary['module_2'].critical[63] : dictionary['module_2'].critical[62]}
            </Button>
            <Button type='button' variant='outlined' color='secondary' onClick={onCancel}>
              {dictionary['module_2'].critical[46]}
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </form>
  )
}

// ==========================================
// 4. Main Component: InspectionItemsManagerDialog
// ==========================================
type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  checklistId: string // معرف القائمة الأب
  checklistName?: string // اسم القائمة للعرض
}

const InspectionChecklistItemsSettings = ({ open, setOpen, checklistId, checklistName }: Props) => {
  // console.log(checklistId)
  const dictionary = useDictionary()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const { showError, ErrorToast } = useErrorToast()

  // --- States ---
  const [itemToDelete, setItemToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [items, setItems] = useState<InspectionChecklistItem[]>([]) // قائمة الأسئلة
  const [loading, setLoading] = useState(false) // حالة التحميل العامة
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(false) // للتحكم في الأكورديون المفتوح (الإضافة أو التعديل)

  // --- Forms Handling ---
  // 1. فورم الإضافة
  const addFormMethods = useForm<InspectionItemSchemaType>({
    resolver: valibotResolver(InspectionItemSchema),
    defaultValues: {
      checklistId: checklistId,
      text: '',
      textAr: '',
      // category: '',
      // categoryAr: '',
      // responseType: 'YesNo',
      weight: 'متوسط',
      displayOrder: 1
    }
  })

  // 2. فورم التعديل (سنستخدم مثيل واحد ونعيد تعيين قيمه عند الحاجة)
  const editFormMethods = useForm<InspectionItemSchemaType>({
    resolver: valibotResolver(InspectionItemSchema)
  })

  // --- API Actions (Wrapped in useCallback for stability) ---

  // جلب الأسئلة
  // جلب الأسئلة
  const fetchChecklistItems = useCallback(async () => {
    setLoading(true) // تفعيل التحميل
    try {
      const data = await getInspectionChecklistItems(checklistId)
      setItems(data)
    } catch (error) {
      console.error('Failed to fetch items:', error)
    } finally {
      setLoading(false) // إيقاف التحميل
    }
  }, [checklistId])

  // تنفيذ جلب البيانات عند فتح الدايالوج
  useEffect(() => {
    if (open) {
      fetchChecklistItems()
      setExpandedAccordion(false) // إغلاق أي أكورديون مفتوح عند الفتح الجديد
      addFormMethods.reset() // إعادة تعيين فورم الإضافة
    }
  }, [open, fetchChecklistItems, addFormMethods])

  // التحكم في فتح/إغلاق الأكورديون
  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedAccordion(isExpanded ? panel : false)
  }

  // --- CRUD Handlers ---

  // 1. إضافة سؤال جديد
  const onAddItemSubmit = async (data: InspectionItemSchemaType) => {
    try {
      await addInspectionChecklistItem({
        checklistId: checklistId,
        text: data.text,
        textAr: data.textAr,
        category: checklistId,
        categoryAr: checklistId,
        responseType: 'YesNo',
        weight: data.weight,
        displayOrder: data.displayOrder
      })
      // // نجحت العملية:
      await fetchChecklistItems() // إعادة تحميل القائمة من الـ API
      addFormMethods.reset() // إعادة تعيين الفورم لقيمه الافتراضية
      setExpandedAccordion(false) // إغلاق قائمة الإضافة
      console.log('Item added successfully')
    } catch (error) {
      console.error('Add item error:', error)
    }
  }

  // 2. التحضير للتعديل (فتح الأكورديون وتعبئة البيانات)
  const handleEditClick = (item: InspectionChecklistItem) => {
    // نقوم بدمج الـ checklistId يدوياً ليقبل الـ Schema البيانات
    editFormMethods.reset({
      ...item,
      checklistId: checklistId, // القادمة من props المكون الأساسي
      weight: item.weight as 'عالي' | 'متوسط' | 'منخفض' // عمل Type Casting للتأكد من مطابقة الـ picklist
    })

    setExpandedAccordion(`edit-${item.id}`) // فتح الأكورديون الخاص بهذا السؤال
  }

  // 3. حفظ التعديل
  const onEditItemSubmit = async (data: InspectionItemSchemaType) => {
    if (!data.id) return
    try {
      await updateInspectionChecklistItem(data)
      // // نجحت العملية:
      await fetchChecklistItems() // إعادة تحميل القائمة
      setExpandedAccordion(false) // إغلاق قائمة التعديل
      console.log('Item updated successfully')
    } catch (error) {
      console.error('Update item error:', error)
    }
  }

  // 4. حذف سؤال
  const handleDeleteItem = async (itemId: string) => {
    setIsDeleting(true)
    try {
      await deleteInspectionChecklistItem(itemId)
      await fetchChecklistItems()
      setItemToDelete(null) // إغلاق وضع التأكيد بعد الحذف
    } catch (error) {
      console.error('Delete error:', error)
      showError('فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleClose = () => {
    setOpen(false)
  }

  const getPriorityColor = (weight: string): 'error' | 'warning' | 'success' | 'default' => {
    switch (weight) {
      case 'عالي':
      case 'High': // للاحتياط فقط
        return 'error'
      case 'متوسط':
      case 'Medium':
        return 'warning'
      case 'منخفض':
      case 'Low':
        return 'success'
      default:
        return 'default'
    }
  }

  // ==========================================
  // 5. Render UI
  // ==========================================
  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='paper' // تغيير لـ paper ليبقى الهيدر والفوتر ثابتين
      sx={{ '& .MuiDialog-paper': { background: 'var(--c1-bg-color)', minHeight: '80vh' } }}
    >
      {/* --- Header --- */}
      <DialogTitle
        className='[background:var(--c1-bg-linear)] flex gap-3 justify-between items-center sm:pli-10'
        sx={{ borderBottom: '1px solid var(--mui-palette-divider)' }}
      >
        <Stack direction='row' spacing={3} alignItems='center'>
          <div className='flex items-start justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <ListCheck className='w-7 h-7 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <Box>
            <Typography variant='h5' component='div' className='font-bold'>
              {dictionary['module_2'].settings['inspection-checklists']['inspection-checklist-items']}
            </Typography>
            {checklistName && (
              <Typography variant='body2' color='text.secondary'>
                {dictionary['module_2'].settings['inspection-checklists'].list}: {checklistName}
              </Typography>
            )}
          </Box>
        </Stack>
        {/* <IconButton onClick={handleClose} size='small'>
          <X />
        </IconButton> */}
      </DialogTitle>

      {/* --- Content --- */}
      <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
        {/* شريط الأدوات العلوي داخل المحتوى */}
        <Box
          sx={{ p: 4, borderBottom: '1px solid var(--mui-palette-divider)', bg: 'var(--mui-palette-background-paper)' }}
        >
          <Typography variant='subtitle1' className='font-medium' sx={{ mb: 3 }}>
            {dictionary['module_2'].settings['inspection-checklists']['current-items']} ({items.length})
          </Typography>

          {/* محتوى أكورديون الإضافة */}
          <Accordion
            expanded={expandedAccordion === 'add-panel'}
            onChange={handleAccordionChange('add-panel')}
            sx={{
              '&:before': { display: 'none' },
              boxShadow: 'none',
              border: '1px solid var(--mui-palette-divider)',
              borderRadius: '8px !important'
            }}
          >
            <AccordionSummary expandIcon={<ChevronDown />}>
              <Typography className='font-medium' color='primary'>
                {dictionary['module_2'].settings['inspection-checklists']['add-new-item']}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, pb: 4 }}>
              <ItemForm
                formMethods={addFormMethods}
                onSubmit={onAddItemSubmit}
                onCancel={() => setExpandedAccordion(false)}
              />
            </AccordionDetails>
          </Accordion>
        </Box>

        {/* قائمة الأسئلة */}
        <Box sx={{ flexGrow: 1, p: 4, position: 'relative' }}>
          {loading ? (
            <Box className='flex flex-col justify-center items-center' sx={{ py: 15, gap: 2 }}>
              <CircularProgress size={40} thickness={4} />
              <Typography color='text.secondary' variant='body2'>
                {langValue === 'ar' ? 'جاري تحميل الأسئلة...' : 'Loading items...'}
              </Typography>
            </Box>
          ) : items.length === 0 ? (
            <Box
              className='flex justify-center items-center'
              sx={{ py: 10, border: '1px dashed var(--mui-palette-divider)', borderRadius: '8px' }}
            >
              <Typography color='text.secondary'>
                {dictionary['module_2'].settings['inspection-checklists']['no-questions']}
              </Typography>
            </Box>
          ) : (
            <Stack spacing={3}>
              {items.map((item, index) => {
                const isEditingThis = expandedAccordion === `edit-${item.id}`
                const isConfirmingDelete = itemToDelete === item.id // هل المستخدم طلب حذف هذا العنصر؟
                const itemText = langValue === 'ar' ? item.textAr : item.text

                return (
                  <Box
                    key={item.id}
                    sx={{
                      border: '1px solid var(--mui-palette-divider)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      bg: 'var(--mui-palette-background-paper)',
                      ...(isEditingThis && {
                        borderColor: 'var(--mui-palette-primary-main)',
                        boxShadow: 'var(--mui-customShadows-xs)'
                      }),
                      // إضافة تمييز بصري عند الحذف
                      ...(isConfirmingDelete && { borderColor: 'var(--mui-palette-error-main)' })
                    }}
                  >
                    <Stack
                      direction='row'
                      spacing={2}
                      alignItems='center'
                      justifyContent='space-between'
                      sx={{ p: 3, ...(isEditingThis && { borderBottom: '1px solid var(--mui-palette-divider)' }) }}
                    >
                      {isConfirmingDelete ? (
                        /* --- واجهة تأكيد الحذف المضمنة --- */
                        <Stack direction='row' spacing={3} alignItems='center' sx={{ width: '100%' }}>
                          <Typography color='error' variant='body2' className='flex-grow'>
                            {langValue === 'ar'
                              ? 'هل أنت متأكد من حذف هذا السؤال؟'
                              : 'Are you sure you want to delete this?'}
                          </Typography>
                          <Stack direction='row' spacing={2}>
                            <Button
                              size='small'
                              variant='contained'
                              color='error'
                              disabled={isDeleting}
                              onClick={() => handleDeleteItem(item.id)}
                              startIcon={isDeleting && <CircularProgress size={14} color='inherit' />}
                            >
                              {langValue === 'ar' ? 'تأكيد' : 'Confirm'}
                            </Button>
                            <Button
                              size='small'
                              variant='outlined'
                              color='secondary'
                              disabled={isDeleting}
                              onClick={() => setItemToDelete(null)}
                            >
                              {langValue === 'ar' ? 'إلغاء' : 'Cancel'}
                            </Button>
                          </Stack>
                        </Stack>
                      ) : (
                        /* --- الواجهة العادية (نفس كودك الأصلي مع تعديل بسيط) --- */
                        <>
                          <Stack direction='row' spacing={1} alignItems='center' sx={{ flexGrow: 1 }}>
                            <Typography variant='body1' className='font-medium' color='text.primary'>
                              {index + 1}. {itemText}
                            </Typography>

                            <Chip
                              label={
                                langValue === 'ar'
                                  ? item.weight
                                  : priorityOptions.find(o => o.ar === item.weight)?.en || item.weight
                              }
                              size='small'
                              variant='tonal'
                              color={getPriorityColor(item.weight)}
                              sx={{ height: 20, fontSize: '0.75rem', fontWeight: 600, ml: 2 }}
                            />
                          </Stack>

                          <Stack direction='row' spacing={1}>
                            <IconButton
                              size='small'
                              onClick={() => (isEditingThis ? setExpandedAccordion(false) : handleEditClick(item))}
                              disabled={!!itemToDelete} // تعطيل التعديل إذا كان هناك حذف معلق في أي مكان
                            >
                              <SquarePen size={17} className='text-blue-500 hover:text-blue-700' />
                            </IconButton>

                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => setItemToDelete(item.id)} // هنا نغير الوظيفة لفتح التأكيد فقط
                              disabled={isEditingThis || !!itemToDelete}
                            >
                              <Trash2 size={17} />
                            </IconButton>
                          </Stack>
                        </>
                      )}
                    </Stack>

                    {/* أكورديون التعديل يبقى كما هو تحت الـ Stack */}
                    <Accordion
                      expanded={isEditingThis}
                      sx={{
                        '&:before': { display: 'none' },
                        boxShadow: 'none',
                        m: '0 !important',
                        borderRadius: '0 !important'
                      }}
                    >
                      <AccordionSummary sx={{ display: 'none' }} />
                      <AccordionDetails sx={{ px: 3, pb: 4, pt: 0 }}>
                        {/* <Divider sx={{ mb: 3 }} /> */}
                        <Typography className='font-medium my-5' color='primary'>
                          {dictionary['module_2'].settings['inspection-checklists']['edit-current-item']}
                        </Typography>
                        <ItemForm
                          isEdit
                          formMethods={editFormMethods}
                          onSubmit={onEditItemSubmit}
                          onCancel={() => setExpandedAccordion(false)}
                        />
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                )
              })}
            </Stack>
          )}
        </Box>
      </DialogContent>

      {/* --- Footer Actions --- */}
      <DialogActions sx={{ p: 4, borderTop: '1px solid var(--mui-palette-divider)' }}>
        <Button sx={{ mt: 4 }} onClick={handleClose} variant='outlined' color='secondary'>
          {dictionary['module_2'].critical[46]}
        </Button>
      </DialogActions>

      {ErrorToast}
    </Dialog>
  )
}

export default InspectionChecklistItemsSettings

'use client'

// React & Next Imports
import { useState, useEffect, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import type { ButtonProps } from '@mui/material'
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Tab,
  Box,
  Stack,
  CircularProgress,
  Button,
  IconButton
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'

// Icons Imports (Lucide)
import {
  FileText,
  PlayCircle,
  Settings2,
  InspectionPanel,
  Form,
  MapPin,
  Building2,
  User,
  Calendar,
  Info,
  ArrowLeft,
  ArrowRight,
  DownloadCloud,
  HatGlasses
} from 'lucide-react'

// Context & Services
import { useSelector } from 'react-redux'

import jsPDF from 'jspdf'

import html2canvas from 'html2canvas'


import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import type { InspectionChecklistItem, InspectionDataType } from '@/services/operations-safety-services/inspections'
import {
  fetchInspectionDetails,
  fetchInspectionChecklist,
  fetchInspectionTemplateData
} from './services/inspection-details.service'
import InspectionPerform from './InspectionPerform'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import SafetyManager from './inspection-corrective-actions/SafetyManager'
import type { ThemeColor } from '@/@core/types'
import Inspector from './inspection-corrective-actions/Inspector'
import Corrector from './inspection-corrective-actions/Corrector'
import { useAppPermission } from '@/hooks/usePermissions'
import { selectCurrentUser, userSlice } from '@/redux-store/slices/userSlice'
import type { RootState } from '@/redux-store'
import { useToast } from '../useToast'

const InspectionDetails = ({ id: inspectionId, refreshTrigger, onOperationSuccess }: { 
  id: string 
  refreshTrigger?: number
  onOperationSuccess?: () => void 
}) => {
  // const { permissions, hasPermission, hasAnyPermission } = useAppPermission()
  const user = useSelector(selectCurrentUser)
  const isSafetyManager = user?.user?.roles?.includes('SafetyManager') ?? false
  const isAdmin = user?.user?.roles?.includes('Admin') ?? false
  const { showToast, ToastElement } = useToast()

  const router = useRouter()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const t = useInspectionTranslations()

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // --- States ---
  const [activeTab, setActiveTab] = useState('overview')
  const [data, setData] = useState<InspectionDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [questions, setQuestions] = useState<InspectionChecklistItem[] | null>(null)

  // مرجع لتصوير قسم الـ Overview
  const reportRef = useRef<HTMLDivElement>(null)
  const logoSrc = '/images/logos/joelight.svg'

  // داخل InspectionDetails
  const [localAnswers, setLocalAnswers] = useState<any[]>(() => {
    // محاولة جلب البيانات من localStorage عند البداية (اختياري)
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`inspection_draft_${inspectionId}`)

      return saved ? JSON.parse(saved) : []
    }

    return []
  })

  // داخل InspectionDetails
  useEffect(() => {
    // نحفظ دائماً طالما أن هناك ID تفتيش، حتى لو كانت المصفوفة فارغة (لمسح المسودة بعد الإرسال)
    if (inspectionId) {
      localStorage.setItem(`inspection_draft_${inspectionId}`, JSON.stringify(localAnswers))
    }
  }, [localAnswers, inspectionId])

  // --- Fetch Data ---
  const fetchData = async (id: string, isSilent = false) => {
    try {
      // ✅ لا تظهر اللودينغ الكبير إذا كان التحديث صامتاً (خلفياً)
      if (!isSilent) setLoading(true)

      const res = await fetchInspectionDetails(id) // Use details service

      setData(res)
    } catch (error) {
      console.error(error)

      if (!isSilent) {
        showToast(
          t?.detail?.loadFailed || 'An error occurred while fetching inspection data',
          'error'
        )
      }
    } finally {
      if (!isSilent) setLoading(false)
    }
  }

  // Event handler for successful operations - emits event only
  const handleOperationSuccess = () => {
    // Event emission ONLY - parent container decides refresh behavior
    onOperationSuccess?.()
  }

  useEffect(() => {
    if (typeof inspectionId === 'string') fetchData(inspectionId)
  }, [inspectionId, refreshTrigger]) // Use refreshTrigger instead of refreshKey

  // دالة التصدير
  const handleExportPDF = async () => {
    const element = reportRef.current

    if (!element || !data) return

    setIsExporting(true)

    try {
      if (!questions) {
        const { checklistId } = await fetchInspectionTemplateData(data.templateId) // Use details service
        const questionsRes = await fetchInspectionChecklist(checklistId) // Use details service

        setQuestions(questionsRes)
      }

      // ننتظر قليلاً للتأكد من أن الـ DOM تم تحديثه
      await new Promise(resolve => setTimeout(resolve, 500))

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',

        // تحسين: تحديد الأبعاد يدوياً لـ html2canvas إذا فشل في تلقائيته
        width: 794
      })

      if (canvas.width === 0 || canvas.height === 0) {
        // محاولة أخيرة: جلب الأبعاد من الـ Offset
        console.warn('Retrying with offset dimensions...')

        const finalCanvas = await html2canvas(element, {
          scale: 2,
          width: element.offsetWidth || 794,
          height: element.offsetHeight || 1123
        })

        // استكمل العمل بـ finalCanvas
      }

      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      const pdf = new jsPDF('p', 'mm', 'a4')

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()

      // الحسابات
      const renderImgWidth = pdfWidth
      const renderImgHeight = (canvas.height * pdfWidth) / canvas.width

      let heightLeft = renderImgHeight
      let position = 0

      // الصفحة الأولى
      pdf.addImage(imgData, 'JPEG', 0, position, renderImgWidth, renderImgHeight)
      heightLeft -= pdfHeight

      // الصفحات الإضافية
      while (heightLeft > 0) {
        position = heightLeft - renderImgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, position, renderImgWidth, renderImgHeight)
        heightLeft -= pdfHeight
      }

      pdf.save(`Inspection-Report-${data?.inspectionNumber}.pdf`)
    } catch (error) {
      console.error('Export error:', error)
      showToast(t?.detail?.exportFailed || 'Export failed', 'error')
    } finally {
      setIsExporting(false)
    }
  }

  if (loading)
    return (
      <Box className='flex justify-center items-center min-h-[400px]'>
        <CircularProgress />
      </Box>
    )
  if (!data) return <Typography>No Data Found</Typography>

  return (
    <Grid container spacing={6}>
      {/* ================= Header Section ================= */}
      <Grid size={{ xs: 12 }}>
        <Card sx={{ border: '1px solid var(--mui-palette-divider)' }}>
          <CardContent>
            <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={4}>
              <Stack direction='row' alignItems='center' spacing={4}>
                <IconButton
                  onClick={() => router.back()}
                  sx={{
                    backgroundColor: 'rgba(var(--mui-palette-customColors-mainChannel), 0.04)',
                    '&:hover': { backgroundColor: 'rgba(var(--mui-palette-customColors-mainChannel), 0.08)' },
                    '& svg': {
                      width: '32px',
                      height: '32px'
                    }
                  }}
                >
                  {langValue === 'ar' ? <ArrowRight /> : <ArrowLeft />}
                </IconButton>

                <div className='flex items-center justify-center w-14 h-14 bg-(--mui-palette-primary-main) rounded-full shadow-md text-white'>
                  <InspectionPanel className='w-8 h-8 text-(--mui-palette-primary-contrastText)' />
                </div>

                <Box>
                  <Typography variant='h4' className='font-bold mb-1'>
                    {data.inspectionNumber}
                  </Typography>
                  <Typography variant='body1' color='text.secondary' className='flex items-center gap-1'>
                    <Form size={16} /> {data.templateName}
                  </Typography>
                </Box>
              </Stack>

              <Chip
                label={`${data.statusColor} ${t?.enums?.status?.[data.status] || t?.status?.closed || 'Closed'}`}
                color={(data.statusColor as any) || 'primary'}
                variant='tonal'
                sx={{ fontWeight: 600, fontSize: '1rem', px: 2, height: 36 }}
              />
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* ================= Tabs Section ================= */}
      <Grid size={{ xs: 12 }}>
        <TabContext value={activeTab}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
            <TabList onChange={(_, val) => setActiveTab(val)} variant='scrollable' scrollButtons='auto'>
              <Tab
                value='overview'
                label={isAr ? 'معلومات' : 'Information'}
                icon={<FileText size={18} />}
                iconPosition='start'
              />
              <Tab
                value='execution'
                label={isAr ? 'التنفيذ' : 'Execution'}
                icon={<PlayCircle size={18} />}
                iconPosition='start'
              />
              <Tab
                value='corrective'
                label={isAr ? 'الإجراءات التصحيحية' : 'Corrective actions'}
                icon={<Settings2 size={18} />}
                iconPosition='start'
              />
            </TabList>
          </Box>

          {/* --- Tab 1: Overview --- */}
          <TabPanel value='overview' sx={{ p: 0 }}>
            <Grid container spacing={6}>
              <Grid size={12}>
                {' '}
                {/* تم تغيير العرض هنا ليأخذ المساحة كاملة */}
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ mb: 4, mt: -2 }}>
                      <Typography variant='h6' sx={{ fontWeight: 600 }}>
                        {langValue === 'ar' ? 'تفاصيل التفتيش' : 'Inspection Details'}
                      </Typography>

                      <Button
                        variant='outlined'
                        color='secondary'
                        size='small'
                        startIcon={isExporting ? <CircularProgress size={16} /> : <DownloadCloud size={18} />}
                        onClick={handleExportPDF}
                        disabled={isExporting}
                      >
                        {langValue === 'ar' ? 'تصدير PDF' : 'Export PDF'}
                      </Button>
                    </Stack>
                    <Box ref={reportRef} sx={{ px: 3, py: 5, bgcolor: 'background.paper' }}>
                      <Grid container spacing={4}>
                        <InfoItem
                          icon={<Form size={20} />}
                          label={t?.table?.fields?.type || 'Type'}
                          value={langValue === 'ar' ? data.templateNameAr : data.templateName}
                        />
                        <InfoItem
                          icon={<MapPin size={20} />}
                          label={t?.table?.fields?.location || 'Location'}
                          value={langValue === 'ar' ? data.locationAr : data.location}
                        />
                        <InfoItem
                          icon={<Building2 size={20} />}
                          label={t?.table?.fields?.department || 'Department'}
                          value={langValue === 'ar' ? data.departmentNameAr : data.departmentName}
                        />
                        <InfoItem
                          icon={<User size={20} />}
                          label={t?.table?.fields?.inspector || 'Inspector'}
                          value={langValue === 'ar' ? data.inspectorNameAr : data.inspectorName}
                        />
                        <InfoItem
                          icon={<Calendar size={20} />}
                          label={t?.table?.fields?.date || 'Date'}
                          value={new Date(data.scheduledDate).toLocaleString(langValue === 'ar' ? 'ar-EG' : 'en-EG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })}
                        />
                        <InfoItem
                          icon={<Info size={20} />}
                          label={t?.form?.fields?.status || 'Status'}
                          value={t?.enums?.status?.[data.status] || t?.status?.closed || 'Closed'}
                        />
                        {/* <InfoItem icon={<Clock size={20} />} label='Start Time' value={data.startTime} /> */}
                      </Grid>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* --- قسم التصدير المخفي --- */}
          <div
            style={{
              position: 'fixed', // ثابت لضمان عدم تأثره بالتمرير
              top: 0,
              left: 0,
              width: '794px', // عرض ورقة A4 بالبكسل
              zIndex: -1000,
              opacity: 0,
              pointerEvents: 'none'
            }}
          >
            <div
              ref={reportRef}
              className='bg-white p-10 font-sans'
              style={{
                direction: 'rtl',
                width: '794px', // تأكيد العرض هنا أيضاً
                minHeight: '1123px', // طول A4 بالبكسل
                display: 'block'
              }}
            >
              {/* --- الهيدر الاحترافي  --- */}
              <div className='flex justify-between items-center border-b-2 border-[#2092ec] pb-5 mb-8'>
                <div className='flex items-center gap-5'>
                  <img src={logoSrc} alt='EHSS Logo' className='h-[60px] w-auto object-contain' />
                  <div className='text-right'>
                    <h1 className='m-0 text-[#1a237e] text-2xl font-bold leading-tight'>تقرير تفتيش سلامة</h1>
                    <p className='m-0 text-[#666] text-base whitespace-pre-wrap'>
                      رقم التفتيش: <span className='inline-block'>{data.inspectionNumber}</span>
                    </p>
                  </div>
                </div>
                <div className='text-left'>
                  <p className='m-0 text-sm font-bold text-[#1a237e]'>تاريخ التقرير</p>
                  <p className='m-0 text-sm text-[#1a237e]'>{new Date().toLocaleDateString('ar-EG')}</p>
                </div>
              </div>

              {/* --- الجدول الأول: المعلومات العامة --- */}
              <h1 className='m-0 text-[#1a237e] text-2xl font-bold leading-tight'>معلومات التفتيش:</h1>
              <table className='w-full border-collapse mt-5' style={{ tableLayout: 'fixed' }}>
                <thead>
                  <tr className='bg-[#1a237e] text-white' style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>البند</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>المعلومات</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'نموذج التفتيش', value: data.templateName },
                    { label: t?.form?.fields?.location || 'Location', value: langValue === 'ar' ? data.locationAr : data.location },
                    { label: t?.form?.fields?.department || 'Department', value: data.departmentName },
                    { label: t?.form?.fields?.inspector || 'Inspector', value: data.inspectorName },
                    { label: t?.form?.fields?.status || 'Status', value: t?.enums?.status?.[data.status] || t?.status?.closed || 'Closed' }
                  ].map((row, index) => (
                    <tr key={index} className='bg-white' style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {row.label}
                      </td>
                      <td className='p-4 border border-[#dee2e6] text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {row.value || '---'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* --- الجدول الثاني: نتائج التفتيش --- */}
              <h1 className='mt-10 text-[#1a237e] text-2xl font-bold leading-tight'>نتائج التفتيش:</h1>
              <table className='w-full border-collapse mt-5' style={{ tableLayout: 'fixed' }}>
                <thead>
                  <tr className='bg-[#1a237e] text-white' style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>النتيجة</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الاختبار</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الحالة</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((result, index) => {
                    const questionData = questions?.find(q => q.id === result.inspectionItemId)

                    return (
                      <tr
                        key={result.id}
                        className='bg-white'
                        style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}
                      >
                        <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                          {index + 1}
                        </td>
                        <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                          {questionData?.textAr}
                        </td>
                        <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                          {result.isCompliant ? 'مطابق' : 'غير مطابق'}
                        </td>
                        <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                          {result.noteAr || 'لا يوجد'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* --- الجدول الثالث: المخالفات والإجراءات التصحيحية --- */}
              <h1 className='mt-10 text-[#1a237e] text-2xl font-bold leading-tight'>مخالفات التفتيش:</h1>
              <table className='w-full border-collapse mt-5' style={{ tableLayout: 'fixed' }}>
                <thead>
                  <tr className='bg-[#1a237e] text-white' style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>المخالفة</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الوصف</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الخطورة</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>التصحيح المطلوب</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الجهة المسند إليها التصحيح</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الموعد المجدول</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>ملاحظات المصحح</th>
                    <th className='p-3 text-right border border-[#2092ec] font-bold'>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {data.findings.map((finding, index) => (
                    <tr
                      key={finding.id}
                      className='bg-white'
                      style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}
                    >
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {index + 1}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.descriptionAr}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.severity}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.correctiveActionAr}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.assignedToUserName
                          ? `الموظف: ${finding.assignedToUserName}`
                          : finding.assignedToDepartmentName
                            ? `قسم: ${finding.assignedToDepartmentName}`
                            : ''}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {new Date(finding.dueDate).toLocaleString('ar-EG', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.completionNoteAr}
                      </td>
                      <td className='p-4 border border-[#dee2e6] font-bold text-[#292929] whitespace-pre-wrap wrap-break-word'>
                        {finding.correctiveStatusNameAr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* --- الفوتر --- */}
              <div className='mt-4 pt-5 text-center text-[12px] text-[#777]'>
                <p className='mb-1 leading-relaxed'>
                  هذا المستند صادر عن نظام إدارة السلامة والصحة المهنية (EHSS Management System)
                </p>
                <p>© {new Date().getFullYear()} جميع الحقوق محفوظة </p>
              </div>
            </div>
          </div>

          {/* --- Tab 2: Execution (المكان الذي ستضع فيه كودك) --- */}
          <TabPanel value='execution' sx={{ p: 0 }}>
            <Card>
              <CardContent>
                {!data.isInspectorSigned && (
                  <OpenDialogOnElementClick
                    element={Button}
                    elementProps={{
                      ...buttonProps(t?.actions?.perform || 'Perform Inspection', 'primary', 'contained'),
                      className: 'h-full min-w-[60px] mx-2'
                    }}
                    dialog={InspectionPerform}
                    dialogProps={{
                      inspectionData: data,
                      localAnswers,
                      setLocalAnswers,
                      onSuccess: handleOperationSuccess // Event emission ONLY
                    }}
                  />
                )}
                {data.isInspectorSigned && (
                  <Inspector inspectionId={data.id} templateId={data.templateId} results={data.results} />
                )}
              </CardContent>
            </Card>
          </TabPanel>

          {/* --- Tab 3: Corrective Actions --- */}
          <TabPanel value='corrective' sx={{ p: 0 }}>
            <Card>
              <CardContent>
                <SafetyManager
                  inspectionId={inspectionId}
                  inspectionData={data}
                  onSuccess={handleOperationSuccess} // Event emission ONLY
                />
              </CardContent>
            </Card>
          </TabPanel>
        </TabContext>
      </Grid>
      {ToastElement}
    </Grid>
  )
}

// --- مكون فرعي لعرض بنود المعلومات بشكل مرتب ---
const InfoItem = ({ icon, label, value }: { icon: any; label: string; value: string }) => (
  <Grid size={{ xs: 12, sm: 6 }}>
    <Stack direction='row' spacing={3} alignItems='center'>
      <Box sx={{ color: 'text.secondary' }}>{icon}</Box>
      <Box>
        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', textTransform: 'uppercase' }}>
          {label}
        </Typography>
        <Typography variant='body1' className='font-medium'>
          {value || 'N/A'}
        </Typography>
      </Box>
    </Stack>
  </Grid>
)

export default InspectionDetails

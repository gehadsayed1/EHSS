'use client'

// React & Next Imports
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'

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
  IconButton,
  Divider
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
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { InspectionChecklistItem, InspectionDataType } from '@/services/operations-safety-services/inspections'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import { getInspectionTemplates, getInspectionTypes } from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'
import type { InspectionTemplateType, InspectionTypesDataType } from '@/services/operations-safety-services/inspections'
import { InspectionDetailProvider, useInspectionDetail } from './InspectionDetailContext'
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
import InspectionDetailContent from './InspectionDetailContent'
import Corrector from './inspection-corrective-actions/Corrector'
import ExecutedInspectionsList from './components/ExecutedInspectionsList'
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
  const isInspector = user?.user?.roles?.includes('Inspector') ?? false
  const { showToast, ToastElement } = useToast()

  const router = useRouter()
  const { lang } = useParams()
  const locale = useLocale()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = locale === 'ar'
  const t = useInspectionTranslations()

  // Lookup data for department and template name resolution
  const [departments, setDepartments] = useState<Department[]>([])
  const [templates, setTemplates] = useState<InspectionTemplateType[]>([])
  const [inspectionTypes, setInspectionTypes] = useState<InspectionTypesDataType[]>([])

  // Template name resolution function using inspection types
  const resolveTemplateName = (templateId: string | null, fallbackName: string | null) => {
    if (!templateId) return fallbackName ?? '—'
    
    // First try to find in templates
    const template = templates.find(t => t.id === templateId)
    if (template) {
      return isAr ? (template.nameAr || template.name) : template.name
    }
    
    // Fallback to inspection types if template not found
    const inspectionType = inspectionTypes.find(type => type.id.toString() === templateId)
    if (inspectionType) {
      return isAr ? (inspectionType.nameAr || inspectionType.name) : inspectionType.name
    }
    
    // Final fallback
    return fallbackName ?? '—'
  }

  // Fetch lookup data once on mount
  useEffect(() => {
    getDepartmentsCached()
      .then(setDepartments)
      .catch(() => {})
    getInspectionTemplates()
      .then(setTemplates)
      .catch(() => {})
    getInspectionTypes()
      .then(response => setInspectionTypes(response.items))
      .catch(() => {})
  }, [])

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
  const [isPerformDialogOpen, setIsPerformDialogOpen] = useState(false)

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

  // Debounced localStorage save to prevent excessive updates
  const debouncedSaveToLocalStorage = useCallback(
    (answers: any[]) => {
      if (inspectionId) {
        localStorage.setItem(`inspection_draft_${inspectionId}`, JSON.stringify(answers))
      }
    },
    [inspectionId]
  )

  useEffect(() => {
    // Use timeout to debounce localStorage saves
    const timeoutId = setTimeout(() => {
      debouncedSaveToLocalStorage(localAnswers)
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [localAnswers, debouncedSaveToLocalStorage])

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

  // --- Handlers ---
  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
  }

  // Event handler for successful operations - refreshes data immediately
  const handleOperationSuccess = () => {
    // Immediately refresh inspection data to show new results
    if (inspectionId) {
      fetchData(inspectionId, true) // true for silent refresh (no loading indicator)
    }
    // Also notify parent container for any additional updates
    onOperationSuccess?.()
  }

  // Memoize inspection data to prevent infinite re-renders
  const inspectionDataForPerform = useMemo(() => {
    if (!data) return null
    
    return {
      id: data.id,
      templateId: data.templateId,
      templateName: data.templateName,
      results: data.results?.map(result => ({
        inspectionItemId: result.inspectionItemId,
        value: result.value,
        isCompliant: result.isCompliant,
        note: result.note || undefined,
        noteAr: result.noteAr || undefined,
        imageUrl: result.imageUrl || undefined,
        isAcceptedLocally: false,
        isSavedInDB: true
      })) || []
    }
  }, [data?.id, data?.templateId, data?.templateName, data?.results])

  // Create a wrapper function that matches the expected signature for context
  const refreshInspection = () => {
    if (inspectionId) {
      fetchData(inspectionId)
    }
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

  const handleRefreshInspection = () => {
    fetchInspectionDetails(inspectionId)
  }

  return (
    <InspectionDetailProvider 
      inspection={data}
      refreshInspection={handleRefreshInspection}
      departments={departments}
      templates={templates}
      inspectionTypes={inspectionTypes}
    >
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
                      <Form size={16} /> {resolveTemplateName(data.templateId, data.templateName)}
                    </Typography>
                  </Box>
                </Stack>

                <Chip
                  label={`${data.statusColor} ${locale === 'ar' && data.statusNameAr ? data.statusNameAr : data.statusName}`}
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
          <Card sx={{ border: '1px solid var(--mui-palette-divider)' }}>
            <CardContent>
              <TabContext value={activeTab}>
                <TabList onChange={handleTabChange} variant='scrollable' scrollButtons='auto'>
                  <Tab
                    icon={<i className='ri-file-info-line' />}
                    iconPosition='start'
                    label={t?.detail?.tabs?.overview || 'Overview'}
                    value='overview'
                  />
                  <Tab
                    icon={<i className='ri-search-eye-line' />}
                    iconPosition='start'
                    label={t?.detail?.tabs?.findings || 'Findings'}
                    value='findings'
                  />
                  {(isAdmin || isSafetyManager || isInspector) && (
                    <Tab
                      icon={<PlayCircle />}
                      iconPosition='start'
                      label={t?.detail?.tabs?.execution || 'Execution'}
                      value='execution'
                    />
                  )}
                  <Tab
                    icon={<i className='ri-attachment-line' />}
                    iconPosition='start'
                    label={t?.detail?.tabs?.attachments || 'Attachments'}
                    value='attachments'
                  />
                  <Tab
                    icon={<i className='ri-history-line' />}
                    iconPosition='start'
                    label={t?.detail?.tabs?.history || 'History'}
                    value='history'
                  />
                </TabList>

                <TabPanel value='overview'>
                  <InspectionDetailContent />
                </TabPanel>

                <TabPanel value='findings'>
                  <SafetyManager inspectionId={inspectionId} inspectionData={data} />
                </TabPanel>

                {(isAdmin || isSafetyManager || isInspector) && (
                  <TabPanel value='execution'>
                    <Box>
                      <Typography variant='h6' fontWeight={600} mb={3}>
                        {t?.detail?.tabs?.execution || 'Inspection Execution'}
                      </Typography>
                      
                      {/* Show executed inspections list for admin, safety manager, and inspector */}
                      {(isAdmin || isSafetyManager || isInspector) && data?.results && data.results.length > 0 && (
                        <Box mb={4}>
                          <ExecutedInspectionsList
                            inspectionId={inspectionId}
                            templateId={data.templateId}
                            results={data.results}
                            inspectionData={data}
                            onInspectionUpdate={handleOperationSuccess}
                          />
                          <Divider sx={{ my: 4 }} />
                        </Box>
                      )}
                      
                      {/* Start new execution section */}
                      <Typography color='text.secondary' mb={4}>
                        {t?.detail?.executionDescription || 'Execute the inspection by answering checklist items and providing evidence.'}
                      </Typography>
                      <Button
                        variant='contained'
                        color='primary'
                        size='large'
                        startIcon={<PlayCircle />}
                        onClick={() => {
                        console.log('Opening InspectionPerform with data:', data)
                        if (!data || !data.id || !data.templateId) {
                          console.error('Invalid inspection data:', data)
                          showToast('Invalid inspection data. Please refresh the page.', 'error')
                          return
                        }
                        setIsPerformDialogOpen(true)
                      }}
                        sx={{ mb: 4 }}
                      >
                        {t?.actions?.perform || 'Start Inspection Execution'}
                      </Button>

                      {/* Inspector component for handling non-compliant items */}
                      {data?.results && data.results.length > 0 && (
                        <Box>
                          <Typography variant='h6' fontWeight={600} mb={3}>
                            {t?.findings?.title || 'Non-Compliant Items Management'}
                          </Typography>
                          <Inspector 
                            inspectionId={inspectionId}
                            templateId={data.templateId}
                            results={data.results}
                          />
                        </Box>
                      )}
                      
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
                  </TabPanel>
                )}

                <TabPanel value='attachments'>
                  <Typography variant='h6' fontWeight={600} mb={3}>
                    {t?.detail?.tabs?.attachments || 'Attachments'}
                  </Typography>
                  <Typography color='text.secondary'>
                    No attachments available yet.
                  </Typography>
                </TabPanel>

                <TabPanel value='history'>
                  <Typography variant='h6' fontWeight={600} mb={3}>
                    {t?.detail?.tabs?.history || 'History'}
                  </Typography>
                  <Typography color='text.secondary'>
                    No history available yet.
                  </Typography>
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {ToastElement}
    </InspectionDetailProvider>
  )
}

export default InspectionDetails

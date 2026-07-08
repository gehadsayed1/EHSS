'use client'

// React & Next Imports
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'

import { useParams, useRouter, useSearchParams } from 'next/navigation'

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
  Divider,
  Avatar,
  useTheme,
  alpha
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
  HatGlasses,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock
} from 'lucide-react'

// Context & Services
import { useSelector } from 'react-redux'

import jsPDF from 'jspdf'

import html2canvas from 'html2canvas'

// Components
import InspectionDetailContent from './InspectionDetailContent'
import InspectionPerform from './InspectionPerform'
import SafetyManager from './inspection-corrective-actions/SafetyManager'
import InspectionHeader from './components/InspectionHeader'
import InspectionExecution from './components/InspectionExecution'
import InspectionResultsFindings from './components/InspectionResultsFindings'
import InspectionTimeline from './components/InspectionTimeline'
import InspectionOverview from './components/InspectionOverview'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type {
  InspectionChecklistItem,
  InspectionDataType,
  InspectionTemplateType,
  InspectionTypesDataType
} from '@/services/operations-safety-services/inspections'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import { getInspectionTemplates, getInspectionTypes } from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'

import { InspectionDetailProvider, useInspectionDetail } from './InspectionDetailContext'
import {
  fetchInspectionDetails,
  fetchInspectionChecklist,
  fetchInspectionTemplateData
} from './services/inspection-details.service'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { createPortal } from 'react-dom'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import InspectionPrintContent from './InspectionPrintContent'
import type { ThemeColor } from '@/@core/types'
import Inspector from './inspection-corrective-actions/Inspector'
import Corrector from './inspection-corrective-actions/Corrector'
import { useAppPermission } from '@/hooks/usePermissions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { selectCurrentUser, userSlice } from '@/redux-store/slices/userSlice'
import type { RootState } from '@/redux-store'
import { useToast } from '../useToast'

const InspectionDetails = ({
  id: inspectionId,
  refreshTrigger,
  onOperationSuccess
}: {
  id: string
  refreshTrigger?: number
  onOperationSuccess?: () => void
}) => {
  const { permissions, hasPermission, hasAnyPermission } = useAppPermission()
  const user = useSelector(selectCurrentUser)
  const userRoles = user?.user?.roles ?? user?.roles ?? []
  const isSafetyManager = userRoles.includes('SafetyManager')
  const isAdmin = userRoles.includes('Admin')
  const isInspector = userRoles.includes('Inspector')
  const { showToast, ToastElement } = useToast()

  const router = useRouter()
  const { lang } = useParams()
  const locale = useLocale()
  const theme = useTheme()
  const langValue = Array.isArray(lang) ? lang[0] : (lang ?? 'en')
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
      return isAr ? template.nameAr || template.name : template.name
    }

    // Fallback to inspection types if template not found
    const inspectionType = inspectionTypes.find(type => type.id.toString() === templateId)

    if (inspectionType) {
      return isAr ? inspectionType.nameAr || inspectionType.name : inspectionType.name
    }

    // Final fallback
    return fallbackName ?? '—'
  }

  // Fetch lookup data once on mount
  useEffect(() => {
    getDepartmentsCached()
      .then(setDepartments)
      .catch((err) => console.error('Failed to load departments:', err))
    getInspectionTemplates()
      .then(setTemplates)
      .catch((err) => console.error('Failed to load templates:', err))
    getInspectionTypes()
      .then(response => setInspectionTypes(response.items))
      .catch((err) => console.error('Failed to load inspection types:', err))
  }, [])

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // --- States ---
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview')
  const [data, setData] = useState<InspectionDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [printReady, setPrintReady] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [questions, setQuestions] = useState<InspectionChecklistItem[] | null>(null)
  const [isPerformDialogOpen, setIsPerformDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // مرجع لتصوير قسم الـ Overview
  const reportRef = useRef<HTMLDivElement>(null)
  const logoSrc = '/images/logos/SSMS_Logo.png'

  // داخل InspectionDetails
  const [localAnswers, setLocalAnswers] = useState<any[]>(() => {
    // محاولة جلب البيانات من localStorage عند البداية (اختياري)
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`inspection_draft_${inspectionId}`)

      return saved ? JSON.parse(saved) : []
    }

    return []
  })

  const [mounted, setMounted] = useState(false)
  const { base64: base64Logo } = useBase64Img()
  const { printRef, isPrinting, handlePrint } = useDetailPrint({
    fileName: () => `inspection-${data?.inspectionNumber || 'details'}-${new Date().toISOString().split('T')[0]}.pdf`
  })
  useEffect(() => { setMounted(true) }, [])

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
      setPrintReady(true)
    } catch (error) {
      console.error(error)

      if (!isSilent) {
        showToast(t?.detail?.loadFailed || 'An error occurred while fetching inspection data', 'error')
      }
    } finally {
      if (!isSilent) setLoading(false)
    }
  }

  // --- Handlers ---
  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
  }

  // Event handler for successful operations — uses API response when available, fallback to silent refresh
  const handleOperationSuccess = (endedInspection?: InspectionDataType) => {
    if (endedInspection) {
      // Instant update using the API response (e.g. inspectionEnd) — no re-fetch needed
      setData(endedInspection)
    } else if (inspectionId) {
      // Fallback: silent refresh (no loading indicator)
      fetchData(inspectionId, true)
    }

    onOperationSuccess?.()
  }

  // Memoize inspection data to prevent infinite re-renders
  const inspectionDataForPerform = useMemo(() => {
    if (!data) return null

    return {
      id: data.id,
      templateId: data.templateId,
      templateName: data.templateName,
      isInspectorSigned: data.isInspectorSigned,
      results:
        data.results?.map(result => ({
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

  const renderPrintableContent = () => {
    return (
      <InspectionPrintContent
        ref={printRef}
        data={data}
        isAr={langValue === 'ar'}
        base64Logo={base64Logo}
      />
    )
  }

  if (loading)
    return (
      <Box className='flex justify-center items-center min-h-[400px]'>
        <CircularProgress />
      </Box>
    )
  if (!data) return <Typography>{t?.detail?.notFound ?? 'No Data Found'}</Typography>

  const handleRefreshInspection = () => {
    fetchData(inspectionId, true)
  }

  return (
    <>
    <InspectionDetailProvider
      inspection={data}
      refreshInspection={handleRefreshInspection}
      updateInspectionData={setData}
      departments={departments}
      templates={templates}
      inspectionTypes={inspectionTypes}
    >
      <Grid container spacing={6}>
        {/* ================= Header Section ================= */}
        <InspectionHeader
          data={data}
          resolveTemplateName={resolveTemplateName}
          actions={
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <DetailPrintButton onClick={handlePrint} loading={isPrinting} disabled={!printReady || !data} label={'Print'} permission={PERMISSIONS.PRINT.ANY} />
              <PermissionGate permission={PERMISSIONS.REPORTS.EXPORT}>
                <Button
                  variant='outlined'
                  startIcon={isExporting ? <CircularProgress size={16} /> : <DownloadCloud size={16} />}
                  onClick={handleExportPDF}
                  disabled={isExporting}
                  sx={{ borderRadius: 1, fontWeight: 600, textTransform: 'none' }}
                >
                  {isExporting ? 'Exporting...' : 'Export PDF'}
                </Button>
              </PermissionGate>
            </Box>
          }
        />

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
                  {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                    <Tab
                      icon={<PlayCircle />}
                      iconPosition='start'
                      label={t?.detail?.tabs?.execution || 'Execution'}
                      value='execution'
                    />
                  )}
                  {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                    <Tab
                      icon={<Settings2 />}
                      iconPosition='start'
                      label={t?.detail?.tabs?.resultsFindings || 'Finding Management'}
                      value='results-findings'
                    />
                  )}
                  {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                    <Tab
                      icon={<i className='ri-check-double-line' />}
                      iconPosition='start'
                      label={t?.detail?.tabs?.findings || 'Findings'}
                      value='findings'
                    />
                  )}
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

                {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                  <TabPanel value='execution'>
                    <InspectionExecution
                      data={data}
                      isAr={isAr}
                      t={t}
                      isPerformDialogOpen={isPerformDialogOpen}
                      setIsPerformDialogOpen={setIsPerformDialogOpen}
                      inspectionDataForPerform={inspectionDataForPerform}
                      localAnswers={localAnswers}
                      setLocalAnswers={setLocalAnswers}
                      handleOperationSuccess={handleOperationSuccess}
                      isAdmin={isAdmin}
                      isSafetyManager={isSafetyManager}
                      isInspector={isInspector}
                      showToast={showToast}
                    />
                  </TabPanel>
                )}

                {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                  <TabPanel value='results-findings'>
                    <InspectionResultsFindings data={data} inspectionId={inspectionId} t={t} />
                  </TabPanel>
                )}

                {(isAdmin || hasPermission(PERMISSIONS.INSPECTIONS.EDIT)) && (
                  <TabPanel value='findings'>
                    <SafetyManager
                      inspectionId={inspectionId}
                      inspectionData={data}
                      onSuccess={() => fetchData(inspectionId, true)}
                    />
                  </TabPanel>
                )}

                <TabPanel value='history'>
                  <InspectionTimeline data={data} isAr={isAr} t={t} />
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {ToastElement}
    </InspectionDetailProvider>
      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default InspectionDetails

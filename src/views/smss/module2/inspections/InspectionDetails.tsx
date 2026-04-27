'use client'

// React & Next Imports
import { useState, useEffect } from 'react'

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
  ArrowRight
} from 'lucide-react'

// Context & Services
import { useSelector } from 'react-redux'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { InspectionDataType } from '@/services/operationsSafetyServices'
import { getInspection } from '@/services/operationsSafetyServices'
import InspectionPerform from './InspectionPerform'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import SafetyManager from './inspection-corrective-actions/SafetyManager'
import type { ThemeColor } from '@/@core/types'
import Inspector from './inspection-corrective-actions/Inspector'
import Corrector from './inspection-corrective-actions/Corrector'
import { useAppPermission } from '@/hooks/usePermissions'
import { selectCurrentUser, userSlice } from '@/redux-store/slices/userSlice'
import type { RootState } from '@/redux-store'

const InspectionDetails = ({ id: inspectionId }: { id: string }) => {
  // const { permissions, hasPermission, hasAnyPermission } = useAppPermission()
  const user = useSelector(selectCurrentUser)
  const isSafetyManager = user?.user?.roles?.includes('SafetyManager') ?? false
  const isAdmin = user?.user?.roles?.includes('Admin') ?? false

  const router = useRouter()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const dictionary = useDictionary()

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // --- States ---
  const [activeTab, setActiveTab] = useState('overview')
  const [data, setData] = useState<InspectionDataType | null>(null)
  const [loading, setLoading] = useState(true)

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
      // ✅ لا تظهر اللودينج الكبير إذا كان التحديث صامتاً (خلفياً)
      if (!isSilent) setLoading(true)

      const res = await getInspection(id)

      setData(res)
    } catch (error) {
      console.error(error)

      // ✅ إظهار رسالة خطأ للمستخدم في حال فشل الجلب
      // alert('حدث خطأ أثناء تحديث بيانات التفتيش')
    } finally {
      if (!isSilent) setLoading(false)
    }
  }

  useEffect(() => {
    if (typeof inspectionId === 'string') fetchData(inspectionId)
  }, [inspectionId])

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
        <Card sx={{ background: 'var(--c1-bg-linear)', border: '1px solid var(--mui-palette-divider)' }}>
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

                <div className='flex items-center justify-center w-14 h-14 bg-[var(--mui-palette-primary-main)] rounded-full shadow-md text-white'>
                  <InspectionPanel className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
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
                label={`${data.statusColor} ${langValue === 'ar' ? data.statusNameAr : data.statusName}`}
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
              <Tab value='overview' label='معلومات التفتيش' icon={<FileText size={18} />} iconPosition='start' />
              <Tab value='execution' label='التنفيذ' icon={<PlayCircle size={18} />} iconPosition='start' />
              <Tab value='corrective' label='الإجراءات التصحيحية' icon={<Settings2 size={18} />} iconPosition='start' />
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
                    {/* <Typography variant='h6' sx={{ mb: 4, fontWeight: 600 }}>
                      Inspection Information
                    </Typography> */}
                    <Grid container spacing={4}>
                      <InfoItem
                        icon={<Form size={20} />}
                        label={dictionary['module_2'].inspections['template-name']}
                        value={data.templateName}
                      />
                      <InfoItem
                        icon={<MapPin size={20} />}
                        label={dictionary['module_2'].inspections['inspection-location']}
                        value={langValue === 'ar' ? data.locationAr : data.location}
                      />
                      <InfoItem
                        icon={<Building2 size={20} />}
                        label={dictionary['module_2'].inspections['inspection-department']}
                        value={data.departmentName}
                      />
                      <InfoItem
                        icon={<User size={20} />}
                        label={dictionary['module_2'].inspections['inspection-inspector']}
                        value={data.inspectorName}
                      />
                      <InfoItem
                        icon={<Calendar size={20} />}
                        label={dictionary['module_2'].inspections['scheduled-date']}
                        value={new Date(data.scheduledDate).toLocaleString('en-EG', {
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
                        label={dictionary['module_2'].inspections['inspection-status']}
                        value={langValue === 'ar' ? data.statusNameAr : data.statusName}
                      />
                      {/* <InfoItem icon={<Clock size={20} />} label='Start Time' value={data.startTime} /> */}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* --- Tab 2: Execution (المكان الذي ستضع فيه كودك) --- */}
          <TabPanel value='execution' sx={{ p: 0 }}>
            <Card>
              <CardContent>
                {!data.isInspectorSigned && (
                  <OpenDialogOnElementClick
                    element={Button}
                    elementProps={{
                      ...buttonProps(dictionary['module_2'].inspections['inspection-perform'], 'primary', 'contained'),
                      className: 'h-full min-w-[60px] mx-2'
                    }}
                    dialog={InspectionPerform}
                    dialogProps={{
                      inspectionData: data,
                      localAnswers,
                      setLocalAnswers,
                      onSuccess: () => fetchData(inspectionId) // إعادة جلب البيانات بعد الإغلاق بنجاح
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
                  onSuccess={id => fetchData(id, true)}
                />
              </CardContent>
            </Card>
          </TabPanel>
        </TabContext>
      </Grid>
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

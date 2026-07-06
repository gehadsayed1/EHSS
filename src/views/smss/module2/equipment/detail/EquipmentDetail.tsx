'use client'

import { useState, useCallback, useMemo } from 'react'

import { useParams, useRouter, useSearchParams } from 'next/navigation'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tab,
  Button,
  Chip,
  Snackbar,
  Alert,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { Wrench } from 'lucide-react'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { EquipmentDetailProvider } from './EquipmentDetailContext'
import AttachmentsPanel from '../components/AttachmentsPanel'
import CreateInspectionForm from '../forms/CreateInspectionForm'
import CreatePPMForm from '../forms/CreatePPMForm'
import CreateCalibrationForm from '../forms/CreateCalibrationForm'
import CompletePPMDialog from './CompletePPMDialog'

import type {
  EquipmentDTO,
  InspectionDTO,
  PPMDTO,
  CalibrationDTO,
  AttachmentDTO,
  ChecklistDTO
} from '@/types/equipment'
import { InspectionResult } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import type { ThemeColor } from '@/@core/types'

import { DetailPageHeader } from '@/components/detail'
import ExportButton from '@/components/shared/ExportButton'
import type { ListExportColumn } from '@/utils/listExcelColumns'

type Props = {
  initialEquipment: EquipmentDTO
  initialInspections: InspectionDTO[]
  initialPpms: PPMDTO[]
  initialCalibrations: CalibrationDTO[]
  initialAttachments: AttachmentDTO[]
  ssrChecklists: ChecklistDTO[]
  ssrUsers?: Array<{ id: string; name: string; nameAr: string }>
}

const EquipmentDetail = ({
  initialEquipment,
  initialInspections,
  initialPpms,
  initialCalibrations,
  initialAttachments,
  ssrChecklists,
  ssrUsers = []
}: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const router = useRouter()
  const t = useEquipmentTranslations()

  const equipmentStatusColorMap: Record<number, ThemeColor> = {
    0: 'success',
    1: 'warning',
    2: 'error'
  }

  const [equipment] = useState<EquipmentDTO>(initialEquipment)
  const [inspections, setInspections] = useState<InspectionDTO[]>(initialInspections)
  const [ppms, setPpms] = useState<PPMDTO[]>(initialPpms)
  const [calibrations, setCalibrations] = useState<CalibrationDTO[]>(initialCalibrations)
  const [attachments, setAttachments] = useState<AttachmentDTO[]>(initialAttachments)
  const searchParams = useSearchParams()
  const initialTab = searchParams.get('tab')
  const validTabs = ['overview', 'inspections', 'ppms', 'calibrations', 'attachments']
  const [activeTab, setActiveTab] = useState(initialTab && validTabs.includes(initialTab) ? initialTab : 'overview')

  const [inspectionFormOpen, setInspectionFormOpen] = useState(false)
  const [ppmFormOpen, setPpmFormOpen] = useState(false)
  const [calibrationFormOpen, setCalibrationFormOpen] = useState(false)
  const [completePpmTarget, setCompletePpmTarget] = useState<PPMDTO | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Derive nextPpmDate — prefer API value, fall back to PPM data if null
  const derivedNextPpmDate = useMemo(() => {
    if (equipment.nextPpmDate) return equipment.nextPpmDate

    if (!ppms || ppms.length === 0) return undefined

    const now = new Date()

    const upcoming = [...ppms]
      .filter(p => !p.isCompleted && new Date(p.scheduledDate) >= now)
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())

    if (upcoming.length > 0) return upcoming[0].scheduledDate

    const completed = [...ppms]
      .filter(p => p.isCompleted && p.nextPpmDate)
      .sort(
        (a, b) =>
          new Date(b.completedDate || b.scheduledDate).getTime() -
          new Date(a.completedDate || a.scheduledDate).getTime()
      )

    if (completed.length > 0) return completed[0].nextPpmDate

    return undefined
  }, [ppms, equipment.nextPpmDate])

  const derivedNextInspectionDate = useMemo(() => {
    if (equipment.nextInspectionDate) return equipment.nextInspectionDate

    return undefined
  }, [equipment.nextInspectionDate])

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const refreshEquipment = useCallback(() => {
    router.refresh()
  }, [router])

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    
return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getInspectionResultLabel = (result: InspectionResult) => {
    switch (result) {
      case InspectionResult.PASS:
        return t?.inspections?.result?.pass ?? 'Pass'
      case InspectionResult.FAIL:
        return t?.inspections?.result?.fail ?? 'Fail'
      case InspectionResult.NOT_APPLICABLE:
        return t?.inspections?.result?.notApplicable ?? 'N/A'
      default:
        return String(result)
    }
  }

  const getInspectionResultColor = (result: InspectionResult) => {
    switch (result) {
      case InspectionResult.PASS:
        return 'success'
      case InspectionResult.FAIL:
        return 'error'
      default:
        return 'default'
    }
  }

  const fetchEquipmentExport = async () => {
    const rows: any[] = []

    rows.push({
      _section: 'Overview',
      equipmentNumber: equipment.equipmentNumber,
      name: isAr ? equipment.nameAr : equipment.name,
      equipmentTypeName: isAr ? equipment.equipmentTypeNameAr || equipment.equipmentTypeName : equipment.equipmentTypeName,
      departmentName: equipment.departmentName,
      location: isAr ? equipment.locationAr || equipment.location : equipment.location,
      statusName: equipment.statusName,
      inServiceDate: equipment.inServiceDate
    })

    inspections.forEach((insp: any) => {
      rows.push({
        _section: 'Inspections',
        inspectionNumber: insp.inspectionNumber,
        checklistName: insp.checklistName,
        inspectorName: insp.inspectorName,
        inspectionDate: insp.inspectionDate,
        passCount: insp.passCount,
        failCount: insp.failCount
      })
    })

    ppms.forEach((ppm: any) => {
      rows.push({
        _section: 'PPMs',
        ppmNumber: ppm.ppmNumber,
        typeName: ppm.typeName ?? String(ppm.type),
        scheduledDate: ppm.scheduledDate,
        completedDate: ppm.completedDate,
        performedByName: ppm.performedByName,
        status: ppm.isCompleted ? 'Completed' : 'Pending'
      })
    })

    calibrations.forEach((cal: any) => {
      rows.push({
        _section: 'Calibrations',
        calibrationNumber: cal.calibrationNumber,
        calibrationDate: cal.calibrationDate,
        nextCalibrationDate: cal.nextCalibrationDate,
        performedBy: cal.performedBy,
        certificateNumber: cal.certificateNumber
      })
    })

    attachments.forEach((att: any) => {
      rows.push({
        _section: 'Attachments',
        fileName: att.fileName,
        fileType: att.fileType,
        uploadedBy: att.uploadedByName,
        uploadedAt: att.uploadedAt
      })
    })

    return rows
  }

  const equipmentExportDetailColumns: ListExportColumn<any>[] = [
    { key: '_section', label: 'Section', width: 16 },
    { key: 'equipmentNumber', label: 'Equipment #', width: 18 },
    { key: 'name', label: 'Name', width: 22 },
    { key: 'equipmentTypeName', label: 'Type', width: 18 },
    { key: 'departmentName', label: 'Department', width: 18 },
    { key: 'location', label: 'Location', width: 20 },
    { key: 'statusName', label: 'Status', width: 14 },
    { key: 'inServiceDate', label: 'In-Service Date', width: 18, format: 'date' as const },
    { key: 'inspectionNumber', label: 'Insp. #', width: 16 },
    { key: 'checklistName', label: 'Checklist', width: 20 },
    { key: 'inspectorName', label: 'Inspector', width: 20 },
    { key: 'inspectionDate', label: 'Insp. Date', width: 16, format: 'date' as const },
    { key: 'passCount', label: 'Pass', width: 10 },
    { key: 'failCount', label: 'Fail', width: 10 },
    { key: 'ppmNumber', label: 'PPM #', width: 16 },
    { key: 'typeName', label: 'PPM Type', width: 16 },
    { key: 'scheduledDate', label: 'Scheduled', width: 16, format: 'date' as const },
    { key: 'completedDate', label: 'Completed', width: 16, format: 'date' as const },
    { key: 'performedByName', label: 'Performed By', width: 20 },
    { key: 'status', label: 'PPM Status', width: 14 },
    { key: 'calibrationNumber', label: 'Cal. #', width: 16 },
    { key: 'calibrationDate', label: 'Cal. Date', width: 16, format: 'date' as const },
    { key: 'nextCalibrationDate', label: 'Next Cal.', width: 16, format: 'date' as const },
    { key: 'performedBy', label: 'Performed By', width: 20 },
    { key: 'certificateNumber', label: 'Certificate', width: 20 },
    { key: 'fileName', label: 'File Name', width: 22 },
    { key: 'fileType', label: 'File Type', width: 14 },
    { key: 'uploadedBy', label: 'Uploaded By', width: 20 },
    { key: 'uploadedAt', label: 'Uploaded At', width: 18, format: 'date' as const }
  ]

  return (
    <EquipmentDetailProvider
      equipment={equipment}
      inspections={inspections}
      ppms={ppms}
      calibrations={calibrations}
      attachments={attachments}
      refreshEquipment={refreshEquipment}
    >
      <Grid container spacing={3}>
        {/* Header */}
        <Grid size={{ xs: 12 }}>
          <DetailPageHeader
            title={equipment.equipmentNumber}
            status={{ label: equipment.statusName ?? '', color: equipmentStatusColorMap[equipment.status] ?? 'primary' }}
            subtitle={isAr ? equipment.nameAr : equipment.name}
            icon={<Wrench size={24} style={{ color: 'white' }} />}
            actions={
              <Stack direction='row' spacing={2} alignItems='center'>
                <ExportButton
                  fetcher={fetchEquipmentExport}
                  columns={equipmentExportDetailColumns}
                  filename={`Equipment_${equipment.equipmentNumber || equipment.id}`}
                  sheetName='Equipment'
                  title='Equipment Detail Report'
                  langValue={langValue}
                />
              </Stack>
            }
          />
        </Grid>

        {/* Tabs */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <TabContext value={activeTab}>
                <TabList onChange={(_, v) => setActiveTab(v)} variant='scrollable' scrollButtons='auto'>
                  <Tab
                    icon={<i className='ri-file-info-line' />}
                    iconPosition='start'
                    label={t?.detail?.tabs?.overview ?? 'Overview'}
                    value='overview'
                  />
                  <Tab
                    icon={<i className='ri-file-search-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t?.detail?.tabs?.inspections ?? 'Inspections'}
                        <Chip
                          size='small'
                          label={inspections.length}
                          sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700 }}
                        />
                      </Box>
                    }
                    value='inspections'
                  />
                  <Tab
                    icon={<i className='ri-settings-3-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t?.detail?.tabs?.ppms ?? 'PPMs'}
                        <Chip
                          size='small'
                          label={ppms.length}
                          sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700 }}
                        />
                      </Box>
                    }
                    value='ppms'
                  />
                  <Tab
                    icon={<i className='ri-scales-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t?.detail?.tabs?.calibrations ?? 'Calibrations'}
                        <Chip
                          size='small'
                          label={calibrations.length}
                          sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700 }}
                        />
                      </Box>
                    }
                    value='calibrations'
                  />
                  <Tab
                    icon={<i className='ri-attachment-2' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t?.detail?.tabs?.attachments ?? 'Attachments'}
                        <Chip
                          size='small'
                          label={attachments.length}
                          sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700 }}
                        />
                      </Box>
                    }
                    value='attachments'
                  />
                </TabList>

                {/* Overview Tab */}
                <TabPanel value='overview' sx={{ px: 0 }}>
                  <Grid container spacing={2.5}>
                    {[
                      {
                        label: t?.detail?.overview?.fields?.equipmentNumber ?? 'Equipment Number',
                        value: equipment.equipmentNumber,
                        mono: true
                      },
                      {
                        label: t?.detail?.overview?.fields?.type ?? 'Type',
                        value: isAr
                          ? (equipment.equipmentTypeNameAr ?? equipment.equipmentTypeName)
                          : equipment.equipmentTypeName
                      },
                      {
                        label: t?.detail?.overview?.fields?.department ?? 'Department',
                        value: equipment.departmentName
                      },
                      {
                        label: t?.detail?.overview?.fields?.location ?? 'Location',
                        value: isAr ? equipment.locationAr || equipment.location : equipment.location
                      },
                      {
                        label: t?.detail?.overview?.fields?.manufacturer ?? 'Manufacturer',
                        value: equipment.manufacturer
                      },
                      { label: t?.detail?.overview?.fields?.model ?? 'Model', value: equipment.model },
                      {
                        label: t?.detail?.overview?.fields?.serialNumber ?? 'Serial Number',
                        value: equipment.serialNumber,
                        mono: true
                      },
                      {
                        label: t?.detail?.overview?.fields?.inServiceDate ?? 'In-Service Date',
                        value: formatDate(equipment.inServiceDate)
                      },
                      {
                        label: t?.detail?.overview?.fields?.nextPpm ?? 'Next PPM',
                        value: formatDate(derivedNextPpmDate)
                      },
                      {
                        label: t?.detail?.overview?.fields?.nextCalibration ?? 'Next Calibration',
                        value: formatDate(equipment.nextCalibrationDate)
                      },
                      {
                        label: t?.detail?.overview?.fields?.nextInspection ?? 'Next Inspection',
                        value: formatDate(derivedNextInspectionDate)
                      }
                    ].map(item => (
                      <Grid key={item.label} size={{ xs: 12, sm: 6, md: 4 }}>
                        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            fontWeight={600}
                            sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
                          >
                            {item.label}
                          </Typography>
                          <Typography
                            variant='body2'
                            fontWeight={600}
                            sx={{ mt: 0.5, ...(item.mono && { fontFamily: 'monospace' }) }}
                          >
                            {item.value ?? '—'}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                    {equipment.notes && (
                      <Grid size={{ xs: 12 }}>
                        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            fontWeight={600}
                            sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
                          >
                            {t?.detail?.overview?.fields?.notes ?? 'Notes'}
                          </Typography>
                          <Typography variant='body2' sx={{ mt: 0.5 }}>
                            {isAr ? equipment.notesAr || equipment.notes : equipment.notes}
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </TabPanel>

                {/* Inspections Tab */}
                <TabPanel value='inspections' sx={{ px: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <PermissionGate permission={PERMISSIONS.EQUIPMENT.INSPECT}>
                      <Button
                        variant='contained'
                        size='small'
                        startIcon={<i className='ri-add-line' />}
                        onClick={() => setInspectionFormOpen(true)}
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
                      >
                        {t?.inspections?.list?.addNew ?? 'New Inspection'}
                      </Button>
                    </PermissionGate>
                  </Box>
                  {inspections.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: 'center',
                        py: 6,
                        border: '1px dashed',
                        borderColor: 'divider',
                        borderRadius: '10px'
                      }}
                    >
                      <i className='ri-file-search-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.inspections?.list?.noItems ?? 'No inspections yet'}
                      </Typography>
                    </Box>
                  ) : (
                    <Card
                      elevation={0}
                      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
                    >
                      <TableContainer component={Paper} elevation={0}>
                        <Table size='small'>
                          <TableHead>
                            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                              {[
                                t?.inspections?.list?.columns?.inspectionNumber ?? 'Number',
                                t?.inspections?.list?.columns?.checklist ?? 'Checklist',
                                t?.inspections?.list?.columns?.inspector ?? 'Inspector',
                                t?.inspections?.list?.columns?.date ?? 'Date',
                                t?.inspections?.list?.columns?.result ?? 'Result'
                              ].map(col => (
                                <TableCell
                                  key={col}
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: '0.72rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.7,
                                    color: 'text.secondary',
                                    py: 1.25,
                                    px: 2
                                  }}
                                >
                                  {col}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {inspections.map(insp => {
                              const passCount = insp.passCount
                              const failCount = insp.failCount
                              const overallResult = failCount > 0 ? InspectionResult.FAIL : InspectionResult.PASS

                              
return (
                                <TableRow key={insp.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                                  <TableCell sx={{ py: 1.5, px: 2 }}>
                                    <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                                      {insp.inspectionNumber}
                                    </Typography>
                                  </TableCell>
                                  <TableCell sx={{ py: 1.5, px: 2 }}>
                                    <Typography variant='body2'>{insp.checklistName ?? '—'}</Typography>
                                  </TableCell>
                                  <TableCell sx={{ py: 1.5, px: 2 }}>
                                    <Typography variant='body2'>{insp.inspectorName ?? '—'}</Typography>
                                  </TableCell>
                                  <TableCell sx={{ py: 1.5, px: 2 }}>
                                    <Typography variant='caption' color='text.secondary'>
                                      {formatDate(insp.inspectionDate)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell sx={{ py: 1.5, px: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Chip
                                        size='small'
                                        label={getInspectionResultLabel(overallResult)}
                                        color={
                                          getInspectionResultColor(overallResult) as 'success' | 'error' | 'default'
                                        }
                                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                                      />
                                      <Typography variant='caption' color='text.secondary'>
                                        {passCount}P / {failCount}F
                                      </Typography>
                                    </Box>
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Card>
                  )}
                </TabPanel>

                {/* PPMs Tab */}
                <TabPanel value='ppms' sx={{ px: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <PermissionGate permission={PERMISSIONS.EQUIPMENT.PPM_MANAGE}>
                      <Button
                        variant='contained'
                        size='small'
                        startIcon={<i className='ri-add-line' />}
                        onClick={() => setPpmFormOpen(true)}
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
                      >
                        {t?.ppms?.list?.addNew ?? 'New PPM'}
                      </Button>
                    </PermissionGate>
                  </Box>
                  {ppms.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: 'center',
                        py: 6,
                        border: '1px dashed',
                        borderColor: 'divider',
                        borderRadius: '10px'
                      }}
                    >
                      <i className='ri-settings-3-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.ppms?.list?.noItems ?? 'No PPMs yet'}
                      </Typography>
                    </Box>
                  ) : (
                    <Card
                      elevation={0}
                      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
                    >
                      <TableContainer component={Paper} elevation={0}>
                        <Table size='small'>
                          <TableHead>
                            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                              {[
                                t?.ppms?.list?.columns?.ppmNumber ?? 'Number',
                                t?.ppms?.list?.columns?.type ?? 'Type',
                                t?.ppms?.list?.columns?.scheduledDate ?? 'Scheduled',
                                t?.ppms?.list?.columns?.completedDate ?? 'Completed',
                                t?.ppms?.list?.columns?.performedBy ?? 'Performed By',
                                t?.ppms?.list?.columns?.status ?? 'Status',
                                t?.common?.actions ?? 'Actions'
                              ].map(col => (
                                <TableCell
                                  key={col}
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: '0.72rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.7,
                                    color: 'text.secondary',
                                    py: 1.25,
                                    px: 2
                                  }}
                                >
                                  {col}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {ppms.map(ppm => (
                              <TableRow key={ppm.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                                    {ppm.ppmNumber}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='body2'>{ppm.typeName ?? String(ppm.type)}</Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' color='text.secondary'>
                                    {formatDate(ppm.scheduledDate)}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' color='text.secondary'>
                                    {formatDate(ppm.completedDate)}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='body2'>{ppm.performedByName ?? '—'}</Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Chip
                                    size='small'
                                    label={
                                      ppm.isCompleted
                                        ? (t?.common?.completed ?? 'Completed')
                                        : (t?.common?.pending ?? 'Pending')
                                    }
                                    color={ppm.isCompleted ? 'success' : 'warning'}
                                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                                  />
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  {!ppm.isCompleted ? (
                                    <PermissionGate permission={PERMISSIONS.EQUIPMENT.PPM_MANAGE}>
                                      <Button
                                        size='small'
                                        variant='outlined'
                                        color='success'
                                        onClick={() => setCompletePpmTarget(ppm)}
                                        sx={{
                                          borderRadius: '8px',
                                          textTransform: 'none',
                                          fontSize: '0.75rem',
                                          fontWeight: 600
                                        }}
                                      >
                                        {t?.ppms?.complete?.button ?? 'Complete'}
                                      </Button>
                                    </PermissionGate>
                                  ) : (
                                    <Typography variant='body2' color='text.disabled' sx={{ ml: 1 }}>
                                      <i className='ri-check-double-line' style={{ fontSize: '1.2rem' }} />
                                    </Typography>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Card>
                  )}
                </TabPanel>

                {/* Calibrations Tab */}
                <TabPanel value='calibrations' sx={{ px: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <PermissionGate permission={PERMISSIONS.EQUIPMENT.CALIBRATION_MANAGE}>
                      <Button
                        variant='contained'
                        size='small'
                        startIcon={<i className='ri-add-line' />}
                        onClick={() => setCalibrationFormOpen(true)}
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
                      >
                        {t?.calibrations?.list?.addNew ?? 'New Calibration'}
                      </Button>
                    </PermissionGate>
                  </Box>
                  {calibrations.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: 'center',
                        py: 6,
                        border: '1px dashed',
                        borderColor: 'divider',
                        borderRadius: '10px'
                      }}
                    >
                      <i className='ri-scales-line' style={{ fontSize: 40, opacity: 0.2 }} />
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                        {t?.calibrations?.list?.noItems ?? 'No calibrations yet'}
                      </Typography>
                    </Box>
                  ) : (
                    <Card
                      elevation={0}
                      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
                    >
                      <TableContainer component={Paper} elevation={0}>
                        <Table size='small'>
                          <TableHead>
                            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                              {[
                                t?.calibrations?.list?.columns?.calibrationNumber ?? 'Number',
                                t?.calibrations?.list?.columns?.date ?? 'Date',
                                t?.calibrations?.list?.columns?.nextDate ?? 'Next Date',
                                t?.calibrations?.list?.columns?.performedBy ?? 'Performed By',
                                t?.calibrations?.list?.columns?.certificate ?? 'Certificate'
                              ].map(col => (
                                <TableCell
                                  key={col}
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: '0.72rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.7,
                                    color: 'text.secondary',
                                    py: 1.25,
                                    px: 2
                                  }}
                                >
                                  {col}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {calibrations.map(cal => (
                              <TableRow key={cal.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                                    {cal.calibrationNumber}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' color='text.secondary'>
                                    {formatDate(cal.calibrationDate)}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography
                                    variant='caption'
                                    fontWeight={600}
                                    color={
                                      cal.nextCalibrationDate && new Date(cal.nextCalibrationDate) < new Date()
                                        ? 'error.main'
                                        : 'text.secondary'
                                    }
                                  >
                                    {formatDate(cal.nextCalibrationDate)}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='body2'>{cal.performedBy}</Typography>
                                </TableCell>
                                <TableCell sx={{ py: 1.5, px: 2 }}>
                                  <Typography variant='caption' color='text.secondary'>
                                    {cal.certificateNumber ?? '—'}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Card>
                  )}
                </TabPanel>

                {/* Attachments Tab */}
                <TabPanel value='attachments' sx={{ px: 0 }}>
                  <AttachmentsPanel
                  equipmentId={equipment.id}
                  initialAttachments={attachments}
                  onAttachmentsChange={setAttachments}
                />
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Inspection Form */}
      <CreateInspectionForm
        open={inspectionFormOpen}
        onClose={() => setInspectionFormOpen(false)}
        onSuccess={newInspection => {
          setInspectionFormOpen(false)
          setInspections(prev => [newInspection, ...prev])
          showSnackbar(isAr ? 'تم إنشاء الفحص بنجاح' : 'Inspection created successfully', 'success')
          router.refresh()
        }}
        preselectedEquipment={equipment}
        ssrChecklists={ssrChecklists}
        ssrInspectors={ssrUsers}
      />

      {/* PPM Form */}
      <CreatePPMForm
        open={ppmFormOpen}
        onClose={() => setPpmFormOpen(false)}
        onSuccess={newPpm => {
          setPpmFormOpen(false)
          setPpms(prev => [newPpm, ...prev])
          showSnackbar(isAr ? 'تم إنشاء الصيانة الوقائية بنجاح' : 'PPM created successfully', 'success')
          router.refresh()
        }}
        preselectedEquipment={equipment}
        ssrUsers={ssrUsers}
      />

      {/* Calibration Form */}
      <CreateCalibrationForm
        open={calibrationFormOpen}
        onClose={() => setCalibrationFormOpen(false)}
        onSuccess={newCal => {
          setCalibrationFormOpen(false)
          setCalibrations(prev => [newCal, ...prev])
          showSnackbar(isAr ? 'تم إنشاء المعايرة بنجاح' : 'Calibration created successfully', 'success')
          router.refresh()
        }}
        preselectedEquipment={equipment}
      />

      {/* Complete PPM Dialog */}
      {completePpmTarget && (
        <CompletePPMDialog
          open={!!completePpmTarget}
          ppm={completePpmTarget}
          equipmentId={equipment.id}
          onClose={() => setCompletePpmTarget(null)}
          onSuccess={updatedPpm => {
            setPpms(prev => prev.map(p => (p.id === updatedPpm.id ? updatedPpm : p)))
            setCompletePpmTarget(null)
            showSnackbar(isAr ? 'تم إكمال الصيانة بنجاح' : 'PPM completed successfully', 'success')
          }}
        />
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </EquipmentDetailProvider>
  )
}

export default EquipmentDetail

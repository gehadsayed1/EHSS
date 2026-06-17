'use client'

import React, { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import { createPortal } from 'react-dom'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Chip,
  Avatar,
  Divider
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'

interface EmployeeViewDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  employeeData: Employee | null
}

const EmployeeViewDialog = ({ open, setOpen, employeeData }: EmployeeViewDialogProps) => {
  function onClose() {
    setOpen(false)
  }

  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()

  const [mounted, setMounted] = useState(false)
  const [healthRecord, setHealthRecord] = useState<any>(null)
  const [certifications, setCertifications] = useState<any[]>([])
  const [trainings, setTrainings] = useState<any[]>([])
  const [violations, setViolations] = useState<any[]>([])
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (open && employeeData?.id) {
      fetchHealthRecord()
      fetchEmployeeRecords()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, employeeData?.id])

  const fetchHealthRecord = async () => {
    if (!employeeData?.id) return

    try {
      const res = await employeesService.getEmployeeHealth(employeeData.id)

      setHealthRecord(res || {})
    } catch {
      setHealthRecord({})
    }
  }

  const fetchEmployeeRecords = async () => {
    if (!employeeData?.id) return

    try {
      const [certs, trains, viols] = await Promise.all([
        employeesService.getEmployeeCertifications(employeeData.id, { PageSize: 100 }),
        employeesService.getEmployeeTrainings(employeeData.id, { PageSize: 100 }),
        employeesService.getEmployeeViolations(employeeData.id, { PageSize: 100 })
      ])

      setCertifications(certs?.items || certs?.data || [])
      setTrainings(trains?.items || trains?.data || [])
      setViolations(viols?.items || viols?.data || [])
    } catch {
      // silent
    }
  }

  const handlePrint = async () => {
    if (!employeeData) return
    const fileName = `employee-${employeeData.employeeNumber || employeeData.id}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const InfoRow = ({ label, value, isPrint = false }: { label: string; value: React.ReactNode; isPrint?: boolean }) => (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
        {value || '--'}
      </Typography>
    </Grid>
  )

  const HealthQuestion = ({
    checked,
    label,
    details,
    detailsLabel
  }: {
    checked: boolean
    label: string
    details?: string
    detailsLabel?: string
  }) => (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: details ? 1 : 0 }}>
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: '2px',
            bgcolor: checked ? '#1976d2' : '#e0e0e0',
            flexShrink: 0
          }}
        />
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
      </Box>
      {details && (
        <Typography variant='body2' color='text.secondary' sx={{ ml: 3.5 }}>
          {detailsLabel && <strong>{detailsLabel}: </strong>}
          {details}
        </Typography>
      )}
    </Box>
  )

  const RecordCard = ({
    title,
    items,
    color,
    icon,
    renderItem
  }: {
    title: string
    items: any[]
    color: string
    icon: string
    renderItem: (item: any, idx: number) => React.ReactNode
  }) => (
    <Box
      sx={{
        p: 2.5,
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: '#fafafa'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}15`,
            color: color
          }}
        >
          <i className={`${icon} text-lg`} />
        </Box>
        <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Chip label={items.length} size='small' sx={{ fontWeight: 600, ml: 'auto' }} />
      </Box>
      {items.length === 0 ? (
        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', textAlign: 'center', py: 2 }}>
          {isRtl ? 'لا يوجد' : 'None'}
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {items.map((item, idx) => renderItem(item, idx))}
        </Box>
      )}
    </Box>
  )

  const DetailContent = ({ isPrint = false }) => {
    if (!employeeData) return null

    return (
      <Box sx={{ width: '100%' }}>
        {/* Header with Avatar */}
        <Box
          sx={{
            p: 3,
            mb: 4,
            bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              mb: 3,
              flexWrap: 'wrap'
            }}
          >
            <Box
              sx={{
                borderRadius: '50%',
                border: '5px solid',
                borderColor: 'background.paper',
                bgcolor: 'background.paper',
                p: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Avatar
                src={employeeData.profilePictureUrl || '/images/avatars/1.png'}
                alt={employeeData.fullName}
                sx={{ width: 120, height: 120 }}
              >
                {employeeData.fullName?.charAt(0)}
              </Avatar>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
              <Typography variant='h5' sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary' }}>
                {employeeData.fullName}
              </Typography>

              <Chip
                label={
                  employeeData.employmentStatus === 'active'
                    ? isRtl
                      ? 'نشط'
                      : 'Active'
                    : isRtl
                      ? 'غير نشط'
                      : 'Inactive'
                }
                color={employeeData.employmentStatus === 'active' ? 'success' : 'default'}
                size='small'
                sx={{ fontWeight: 600, maxWidth: '160px' }}
              />

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 180 }}>
                  <i className='ri-briefcase-line text-textSecondary' style={{ fontSize: 18 }} />
                  <Typography variant='body2' color='textSecondary' sx={{ fontWeight: 600 }}>
                    {locale === 'ar' ? employeeData.jobTitleAr || employeeData.jobTitle : employeeData.jobTitle}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 180 }}>
                  <i className='ri-map-pin-2-line text-textSecondary' style={{ fontSize: 18 }} />
                  <Typography variant='body2' color='textSecondary' sx={{ fontWeight: 600 }}>
                    {locale === 'ar' ? employeeData.siteNameAr || employeeData.siteName : employeeData.siteName}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 180 }}>
                  <i className='ri-building-line text-textSecondary' style={{ fontSize: 18 }} />
                  <Typography variant='body2' color='textSecondary' sx={{ fontWeight: 600 }}>
                    {locale === 'ar'
                      ? employeeData.departmentNameAr || employeeData.departmentName
                      : employeeData.departmentName}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 140 }}>
                  <i
                    className={
                      (employeeData.gender === 'female' ? 'ri-women-line' : 'ri-men-line') + ' text-textSecondary'
                    }
                    style={{ fontSize: 18 }}
                  />
                  <Typography variant='body2' color='textSecondary' sx={{ fontWeight: 600 }}>
                    {employeeData.gender === 'male'
                      ? isRtl
                        ? 'ذكر'
                        : 'Male'
                      : employeeData.gender === 'female'
                        ? isRtl
                          ? 'أنثى'
                          : 'Female'
                        : '--'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 180 }}>
                  <Typography variant='body2' color='textSecondary' sx={{ fontWeight: 600 }}>
                    {isRtl ? 'رقم الموظف' : 'Employee Number'}:
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 800 }}>
                    {employeeData.employeeNumber || '--'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Basic Info */}
        <Box
          sx={{
            p: 3,
            mb: 4,
            bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px'
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
            {isRtl ? 'المعلومات الأساسية' : 'Basic Information'}
          </Typography>

          <Grid container spacing={3}>
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الاسم (عربي)' : 'Full Name (AR)'}
              value={employeeData.fullNameAr}
            />
            <InfoRow isPrint={isPrint} label={isRtl ? 'البريد الإلكتروني' : 'Email'} value={employeeData.email} />
            <InfoRow isPrint={isPrint} label={isRtl ? 'رقم الهاتف' : 'Phone Number'} value={employeeData.phoneNumber} />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الإدارة' : 'Department'}
              value={locale === 'ar' ? employeeData.departmentNameAr : employeeData.departmentName}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الموقع' : 'Site'}
              value={locale === 'ar' ? employeeData.siteNameAr : employeeData.siteName}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'المسمى الوظيفي' : 'Job Title'}
              value={locale === 'ar' && employeeData.jobTitleAr ? employeeData.jobTitleAr : employeeData.jobTitle}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الجنس' : 'Gender'}
              value={
                employeeData.gender === 'male'
                  ? isRtl
                    ? 'ذكر'
                    : 'Male'
                  : employeeData.gender === 'female'
                    ? isRtl
                      ? 'أنثى'
                      : 'Female'
                    : '--'
              }
            />
            <InfoRow isPrint={isPrint} label={isRtl ? 'الجنسية' : 'Nationality'} value={employeeData.nationality} />
            <InfoRow isPrint={isPrint} label={isRtl ? 'رقم الهوية' : 'National ID'} value={employeeData.nationalId} />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'رقم الجواز' : 'Passport Number'}
              value={employeeData.passportNumber}
            />
            <InfoRow isPrint={isPrint} label={isRtl ? 'فصيلة الدم' : 'Blood Type'} value={employeeData.bloodType} />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الحالة الاجتماعية' : 'Marital Status'}
              value={employeeData.maritalStatus}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'تاريخ الميلاد' : 'Birth Date'}
              value={
                employeeData.birthDate
                  ? new Date(employeeData.birthDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
                  : '--'
              }
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'تاريخ التعيين' : 'Hire Date'}
              value={
                employeeData.hireDate
                  ? new Date(employeeData.hireDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
                  : '--'
              }
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'موظف سلامة' : 'Safety Employee'}
              value={employeeData.isSafetyEmployee ? (isRtl ? 'نعم' : 'Yes') : isRtl ? 'لا' : 'No'}
            />
          </Grid>
        </Box>

        {/* Health Record */}
        <Box
          sx={{
            p: 3,
            mb: 4,
            bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px'
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
            {isRtl ? 'السجل الصحي' : 'Health Record'}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.hasChronicDiseases || false}
                label={isRtl ? 'أمراض مزمنة' : 'Chronic Diseases'}
                details={healthRecord?.chronicDiseases}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.takesRegularMedication || false}
                label={isRtl ? 'يتناول أدوية منتظمة' : 'Regular Medication'}
                details={healthRecord?.medications}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.hasPreviousSurgeries || false}
                label={isRtl ? 'عمليات سابقة' : 'Previous Surgeries'}
                details={healthRecord?.surgeries}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.hasAllergies || false}
                label={isRtl ? 'حساسية' : 'Allergies'}
                details={healthRecord?.allergies}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.hasDisabilities || false}
                label={isRtl ? 'إعاقات' : 'Disabilities'}
                details={healthRecord?.disabilities}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <HealthQuestion
                checked={healthRecord?.hasPreviousWorkInjuries || false}
                label={isRtl ? 'إصابات عمل سابقة' : 'Previous Work Injuries'}
                details={healthRecord?.workInjuries}
                detailsLabel={isRtl ? 'التفاصيل' : 'Details'}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'نتيجة تحليل المخدرات' : 'Drug Test Result'}
              value={healthRecord?.drugTestResult || '--'}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'تاريخ التحليل' : 'Drug Test Date'}
              value={
                healthRecord?.drugTestDate
                  ? new Date(healthRecord.drugTestDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
                  : '--'
              }
            />
          </Grid>

          {healthRecord?.additionalNotes && (
            <Box sx={{ mt: 3 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'ملاحظات إضافية' : 'Additional Notes'}
              </Typography>
              <Typography variant='body1' sx={{ color: isPrint ? '#000000' : 'text.primary' }}>
                {healthRecord.additionalNotes}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Records: Certifications, Trainings, Violations */}
        <Box
          sx={{
            p: 3,
            bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px'
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 800, mb: 3, color: isPrint ? '#1976d2' : 'primary.main' }}>
            {isRtl ? 'السجلات' : 'Records'}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 4 }}>
              <RecordCard
                title={isRtl ? 'الشهادات' : 'Certifications'}
                items={certifications}
                color='rgb(var(--mui-palette-primary-mainChannel))'
                icon='ri-award-line'
                renderItem={(item, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      py: 1,
                      px: 1.5,
                      bgcolor: '#fff',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <i className='ri-verified-badge-line text-primary' />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant='caption' sx={{ fontWeight: 600, display: 'block' }}>
                        {locale === 'ar' && item.certificationTypeAr
                          ? item.certificationTypeAr
                          : item.certificationType}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {item.issuingAuthority || ''}
                      </Typography>
                    </Box>
                  </Box>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <RecordCard
                title={isRtl ? 'الدورات التدريبية' : 'Trainings'}
                items={trainings}
                color='rgb(var(--mui-palette-success-mainChannel))'
                icon='ri-graduation-cap-line'
                renderItem={(item, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      py: 1,
                      px: 1.5,
                      bgcolor: '#fff',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <i className='ri-graduation-cap-line text-success' />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant='caption' sx={{ fontWeight: 600, display: 'block' }}>
                        {locale === 'ar' && item.trainingNameAr
                          ? item.trainingNameAr
                          : item.trainingName || item.trainingName}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {item.trainingProvider || ''}
                      </Typography>
                    </Box>
                  </Box>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <RecordCard
                title={isRtl ? 'المخالفات' : 'Violations'}
                items={violations}
                color='rgb(var(--mui-palette-error-mainChannel))'
                icon='ri-error-warning-line'
                renderItem={(item, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      py: 1,
                      px: 1.5,
                      bgcolor: '#fff',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <i className='ri-error-warning-line text-error' />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant='caption' sx={{ fontWeight: 600, display: 'block' }}>
                        {locale === 'ar' && item.violationTypeAr ? item.violationTypeAr : item.violationType}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {item.violationDate
                          ? new Date(item.violationDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
                          : ''}
                      </Typography>
                    </Box>
                  </Box>
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </Box>
    )
  }

  const renderPrintableContent = () => {
    if (!employeeData) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير الموظف: ${employeeData.fullName}` : `Employee Report: ${employeeData.fullName}`}
      >
        <DetailContent isPrint={true} />
      </GlobalPrintWithHeader>
    )
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='lg'
        fullWidth
        dir={isRtl ? 'rtl' : 'ltr'}
        PaperProps={{ sx: { minHeight: '500px' } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 700,
            fontSize: '18px',
            px: 3,
            pt: 2.5
          }}
        >
          <span>{isRtl ? 'تفاصيل الموظف' : 'Employee Details'}</span>
          {employeeData && (
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.VIEW}>
              <Button
                variant='contained'
                color='primary'
                size='small'
                onClick={handlePrint}
                startIcon={<i className='ri-printer-line' />}
              >
                {dictionary.shared?.Print || 'Print'}
              </Button>
            </PermissionGate>
          )}
        </DialogTitle>

        <DialogContent dividers sx={{ maxHeight: '600px', overflow: 'auto', p: 3 }}>
          {!employeeData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
              <Typography color='textSecondary'>
                {isRtl ? 'فشل تحميل بيانات الموظف' : 'Failed to load employee data'}
              </Typography>
            </Box>
          ) : (
            <DetailContent />
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, px: 3 }}>
          <Button variant='outlined' color='secondary' onClick={onClose}>
            {dictionary.shared?.Cancel || 'Cancel'}
          </Button>
        </DialogActions>
      </Dialog>

      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default EmployeeViewDialog

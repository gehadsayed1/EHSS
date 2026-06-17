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
  CircularProgress,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { safetyRolesService, employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'

// Types
import type { SafetyRole, AssignedEmployee } from '@/types/smss/companyDataModule/safetyStructureTypes'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface SafetyRoleViewProps {
  open: boolean

  setOpen: (open: boolean) => void
  roleId: number | null
  autoPrint?: boolean
}

const SafetyRoleView = ({ open, setOpen, roleId, autoPrint = false }: SafetyRoleViewProps) => {
  function onClose() {
    setOpen(false)
  }

  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()

  const [role, setRole] = useState<SafetyRole | null>(null)
  const [employees, setEmployees] = useState<AssignedEmployee[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (open && roleId) {
      fetchRoleDetails()
    }
  }, [open, roleId])

  useEffect(() => {
    if (open && role && autoPrint && !loading) {
      handlePrint().then(() => {
        onClose()
      })
    }
  }, [open, role, loading, autoPrint])

  const fetchRoleDetails = async () => {
    if (!roleId) return
    setLoading(true)

    try {
      const [roleRes, employeesRes] = await Promise.all([
        safetyRolesService.getRoleById(roleId),
        employeeSafetyService.getRoleEmployees(roleId)
      ])

      setRole(roleRes.data)
      setEmployees((employeesRes.data as AssignedEmployee[]) || [])
    } catch (error) {
      console.error('Error fetching role details:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = async () => {
    if (!role) return
    const fileName = `role-details-${role.id}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const DetailContent = ({ isPrint = false }) => {
    if (!role) return null

    return (
      <Box sx={{ width: '100%' }}>
        {/* معلومات الدور الأساسية */}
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
            {isRtl ? 'بيانات الدور الأساسية' : 'Role Specifications'}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'اسم الدور (إنجليزي)' : 'Role Name (EN)'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {role.name}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'اسم الدور (عربي)' : 'Role Name (AR)'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {role.nameAr}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'ترتيب العرض' : 'Display Order'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {role.displayOrder}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'عدد الأعضاء' : 'Members Count'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {employees.length}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الحالة' : 'Status'}
              </Typography>
              {isPrint ? (
                <Typography variant='body1' sx={{ fontWeight: 700, color: role.isActive ? '#2e7d32' : '#d32f2f' }}>
                  {role.isActive ? (isRtl ? 'نشط' : 'Active') : isRtl ? 'غير نشط' : 'Inactive'}
                </Typography>
              ) : (
                <Chip
                  label={
                    role.isActive
                      ? dictionary['module_1']?.safetyRoles?.statusActive || 'Active'
                      : dictionary['module_1']?.safetyRoles?.statusInactive || 'Inactive'
                  }
                  color={role.isActive ? 'success' : 'default'}
                  size='small'
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Grid>
          </Grid>
        </Box>

        {/* الموظفين المعينين بالدور */}
        <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
          {isRtl ? 'أعضاء هيئة السلامة المعينين' : 'Assigned Safety Members'}
        </Typography>

        <TableContainer
          component={Box}
          sx={{
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        >
          <Table size='small'>
            <TableHead sx={{ bgcolor: isPrint ? '#f4f6f9' : 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'اسم الموظف' : 'Employee Name'}
                </TableCell>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'نوع التكليف' : 'Assignment Type'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.length > 0 ? (
                employees.map((emp, index) => (
                  <TableRow key={emp.employeeId} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ py: 1, color: isPrint ? '#000000' : 'text.secondary' }}>{index + 1}</TableCell>
                    <TableCell sx={{ py: 1, fontWeight: 600, color: isPrint ? '#000000' : 'text.primary' }}>
                      {emp.employeeName}
                    </TableCell>
                    <TableCell sx={{ py: 1 }}>
                      {isPrint ? (
                        <Typography
                          variant='body2'
                          sx={{ fontWeight: emp.isPrimary ? 700 : 400, color: emp.isPrimary ? '#1976d2' : '#333' }}
                        >
                          {emp.isPrimary ? (isRtl ? 'أساسي' : 'Primary') : isRtl ? 'إضافي' : 'Additional'}
                        </Typography>
                      ) : (
                        <Chip
                          label={emp.isPrimary ? (isRtl ? 'أساسي' : 'Primary') : isRtl ? 'إضافي' : 'Additional'}
                          color={emp.isPrimary ? 'primary' : 'default'}
                          variant={emp.isPrimary ? 'filled' : 'outlined'}
                          size='small'
                          sx={{ fontWeight: 600 }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align='center' sx={{ py: 4, color: 'text.secondary', fontStyle: 'italic' }}>
                    {isRtl ? 'لا يوجد موظفين معينين لهذا الدور حالياً' : 'No employees currently assigned to this role'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    )
  }

  const renderPrintableContent = () => {
    if (!role) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير تفاصيل دور: ${role.nameAr}` : `Report Details of Role: ${role.name}`}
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
        PaperProps={{ sx: { minHeight: '400px' } }}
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
          <span>{isRtl ? 'تفاصيل دور السلامة' : 'Safety Role Details'}</span>
          {role && (
            <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.VIEW}>
              <Button
                variant='contained'
                color='primary'
                size='small'
                onClick={handlePrint}
                startIcon={<i className='ri-printer-line' />}
                disabled={loading}
              >
                {dictionary.shared?.Print || 'Print'}
              </Button>
            </PermissionGate>
          )}
        </DialogTitle>

        <DialogContent dividers sx={{ maxHeight: '500px', overflow: 'auto', p: 3 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
              <CircularProgress />
            </Box>
          ) : !role ? (
            <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
              {isRtl ? 'فشل تحميل تفاصيل الدور' : 'Failed to load role details'}
            </Typography>
          ) : (
            <DetailContent isPrint={false} />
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

export default SafetyRoleView

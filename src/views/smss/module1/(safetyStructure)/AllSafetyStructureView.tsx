'use client'

// Next
import React, { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

// React DOM
import { createPortal } from 'react-dom'

// MUI
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Collapse,
  IconButton,
  CircularProgress,
  Paper,
  Divider
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { safetyRolesService, employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'

// Types
import type { SafetyRole, AssignedEmployee } from '@/types/smss/companyDataModule/safetyStructureTypes'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface RoleWithEmployees {
  role: SafetyRole
  employees: AssignedEmployee[]
}

const AllSafetyStructureView = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()
  const { base64: base64Logo } = useBase64Img()

  const [rolesWithEmployees, setRolesWithEmployees] = useState<RoleWithEmployees[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (open) {
      fetchRolesWithEmployees()
    }
  }, [open])

  useEffect(() => {
    setMounted(true)
  }, [])

  const fetchRolesWithEmployees = async () => {
    setLoading(true)

    try {
      const rolesRes = await safetyRolesService.getRoles()
      const roles = rolesRes.data
      const rolesData: RoleWithEmployees[] = []

      for (const role of roles) {
        try {
          const employeesRes = await employeeSafetyService.getRoleEmployees(role.id!)

          rolesData.push({
            role,
            employees: (employeesRes.data as AssignedEmployee[]) || []
          })
        } catch (error) {
          console.error(`Error fetching employees for role ${role.id}:`, error)
          rolesData.push({ role, employees: [] })
        }
      }

      setRolesWithEmployees(rolesData)
    } catch (error) {
      console.error('Error fetching roles:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = async () => {
    const fileName = `safety-structure-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const TreeStructure = ({ isPrint = false }) => (
    <Box
      sx={{
        position: 'relative',

        paddingInlineStart: 3,
        paddingInlineEnd: 0,

        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: 0,
          insetInlineStart: '12px',
          insetInlineEnd: 'auto',
          width: '2px',
          backgroundColor: isPrint ? '#1976d2' : '#1976d2',
          opacity: isPrint ? 0.8 : 0.4
        }
      }}
    >
      {rolesWithEmployees.map(item => {
        const hasEmployees = item.employees.length > 0

        return (
          <Box
            key={item.role.id}
            className={isPrint ? 'prevent-split' : ''}
            sx={{
              position: 'relative',
              mb: 3,
              p: '0 16px',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: '20px',
                insetInlineStart: '0px',
                insetInlineEnd: 'auto',
                width: '16px',
                height: '2px',
                backgroundColor: isPrint ? '#1976d2' : '#1976d2',
                opacity: isPrint ? 0.8 : 0.4
              }
            }}
          >
            <Box
              sx={{
                p: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: isPrint ? '#f4f6f9' : '#f0f4f8',
                border: `${isPrint ? '2px' : '1px'} solid`,
                borderColor: isPrint ? '#1976d2' : 'primary.light',
                borderRadius: '4px',
                minWidth: '250px',
                width: 'fit-content'
              }}
            >
              <i className='ri-shield-check-line' style={{ fontSize: '18px', color: '#1976d2' }} />
              <Box>
                <Typography variant='subtitle2' sx={{ fontWeight: 800, color: isPrint ? '#000000' : '#333' }}>
                  {isRtl ? item.role.nameAr : item.role.name}
                </Typography>
                <Typography variant='caption' sx={{ display: 'block', color: isPrint ? '#444444' : 'text.secondary' }}>
                  {item.employees.length} {isRtl ? 'أعضاء' : 'Members'}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                position: 'relative',
                paddingInlineStart: 4,
                paddingInlineEnd: 0,
                mt: 1,

                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  bottom: '16px',
                  insetInlineStart: '-16px',
                  insetInlineEnd: 'auto',
                  width: '40px',
                  borderInlineStart: '1.5px dashed',
                  borderInlineEnd: 'none',
                  borderColor: isPrint ? '#1976d2' : 'secondary.main',
                  opacity: isPrint ? 0.8 : 0.6
                }
              }}
            >
              {hasEmployees ? (
                item.employees.map(emp => (
                  <Box
                    key={emp.employeeId}
                    sx={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      py: 0.8,

                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: '18px',
                        insetInlineStart: isRtl ? '-30px' : '-16px',
                        insetInlineEnd: 'auto',
                        width: '40px',
                        height: '1.5px',
                        borderTop: '1.5px dashed',
                        borderColor: isPrint ? '#1976d2' : 'secondary.main',
                        opacity: isPrint ? 0.8 : 0.6
                      }
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        bgcolor: isPrint ? (emp.isPrimary ? '#f0f7ff' : '#ffffff') : emp.isPrimary ? '#e3f2fd' : '#fff',
                        border: '1px solid',
                        borderColor: isPrint
                          ? emp.isPrimary
                            ? '#1976d2'
                            : '#888888'
                          : emp.isPrimary
                            ? '#90caf9'
                            : '#e0e0e0',
                        borderWidth: isPrint ? '1.5px' : '1px',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '4px',
                        fontSize: '12px',
                        marginInlineStart: isRtl ? '16px' : '30px'
                      }}
                    >
                      <i className='ri-user-line' style={{ fontSize: '13px', color: '#555' }} />
                      <span style={{ fontWeight: emp.isPrimary ? 700 : 400, color: isPrint ? '#000000' : 'inherit' }}>
                        {emp.employeeName}
                      </span>
                      {emp.isPrimary && (
                        <Box
                          component='span'
                          sx={{
                            fontSize: '10px',
                            bgcolor: isPrint ? '#1976d2' : 'primary.main',
                            color: '#fff',
                            px: 0.8,
                            py: 0.1,
                            borderRadius: '3px',
                            marginInlineStart: 1,
                            marginInlineEnd: 0
                          }}
                        >
                          {isRtl ? 'أساسي' : 'Primary'}
                        </Box>
                      )}
                    </Box>
                  </Box>
                ))
              ) : (
                <Box
                  sx={{
                    position: 'relative',
                    py: 0.5,
                    color: isPrint ? '#555555' : '#999',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    paddingInlineStart: isRtl ? '16px' : '30px',
                    paddingInlineEnd: 0,
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: '14px',
                      insetInlineStart: isRtl ? '-30px' : '-16px',
                      insetInlineEnd: 'auto',
                      width: '40px',
                      height: '1.5px',
                      borderTop: '1.5px dashed',
                      borderColor: isPrint ? '#1976d2' : '#ccc',
                      opacity: isPrint ? 0.8 : 1
                    }
                  }}
                >
                  {isRtl ? 'لا يوجد موظفين معينين' : 'No employees assigned'}
                </Box>
              )}
            </Box>
          </Box>
        )
      })}
    </Box>
  )

  const renderPrintableContent = () => (
    <GlobalPrintWithHeader
      ref={printRef}
      isRtl={isRtl}
      title={isRtl ? 'هيكل السلامة التنظيمي' : 'Safety Organizational Structure'}
    >
      <TreeStructure isPrint={true} />
    </GlobalPrintWithHeader>
  )

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='md'
        fullWidth
        dir={isRtl ? 'rtl' : 'ltr'}
        PaperProps={{ sx: { minHeight: '600px' } }}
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
          <span>{isRtl ? 'هيكل السلامة ' : 'Safety Structure '}</span>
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
        </DialogTitle>

        <DialogContent dividers sx={{ maxHeight: '650px', overflow: 'auto', p: 4 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
              <CircularProgress />
            </Box>
          ) : rolesWithEmployees.length === 0 ? (
            <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
              {isRtl ? 'لا توجد أدوار' : 'No Roles Found'}
            </Typography>
          ) : (
            <TreeStructure isPrint={false} />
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

export default AllSafetyStructureView

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import InputLabel from '@mui/material/InputLabel'
import CardContent from '@mui/material/CardContent'
import FormControl from '@mui/material/FormControl'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

import { useTheme } from '@mui/material/styles'

import type { FindingType, UserType, DepartmentType } from '@/services/operationsSafetyServices'
import {
  findingDepartmentAssigning,
  findingUserAssigning,
  getDepartments,
  getInspectionFindings,
  getUsers
} from '@/services/operationsSafetyServices'

const Inspector = ({ inspectionId }: { inspectionId: string }) => {
  const theme = useTheme()

  const [findings, setFindings] = useState<FindingType[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [departments, setDepartments] = useState<DepartmentType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // State لإدارة المدخلات لكل كرت بشكل ديناميكي باستخدام ID الملاحظة كمفتاح
  const [assignmentData, setAssignmentData] = useState<{
    [key: string]: { type: 'User' | 'Department'; selectedId: string }
  }>({})

  // جلب البيانات الأولية
  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      const findingsRes = await getInspectionFindings(inspectionId)

      const filtered = findingsRes.filter((f: FindingType) => !f.assignedToUserId && !f.assignedToDepartmentId)

      setFindings(filtered)

      if (filtered.length > 0 && users.length === 0 && departments.length === 0) {
        const usersRes = await getUsers()
        const departmentsRes = await getDepartments()

        setUsers(usersRes)
        setDepartments(departmentsRes)
      }

      // تهيئة حالة الإسناد لكل ملاحظة
      const initialStates: any = {}

      filtered.forEach((f: FindingType) => {
        initialStates[f.id] = { type: 'User', selectedId: '' }
      })

      setAssignmentData(initialStates)
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleStateChange = (findingId: string, field: 'type' | 'selectedId', value: string) => {
    setAssignmentData(prev => ({
      ...prev,
      [findingId]: {
        ...prev[findingId],
        [field]: value,
        ...(field === 'type' ? { selectedId: '' } : {}) // تصفير المختار عند تغيير النوع
      }
    }))
  }

  const handleAssign = async (findingId: string) => {
    const { type, selectedId } = assignmentData[findingId]

    if (!selectedId) return

    try {
      type === 'User'
        ? await findingUserAssigning(findingId, selectedId)
        : await findingDepartmentAssigning(findingId, selectedId)

      loadData()
    } catch (error) {
      console.error('Assignment Error:', error)
    }
  }

  if (loading) {
    return (
      <Box sx={{ p: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CircularProgress sx={{ mb: 4 }} />
        <Typography>جاري جلب المخالفات غير المسندة ...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 8 }}>
        <Typography variant='h5' color='primary' sx={{ fontWeight: 600 }}>
          إدارة إسناد المخالفات
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          قم بتعيين مخالفات التفتيش الموجودة للموظفين أو الأقسام المعنية لمتابعة التصحيح.
        </Typography>
      </Box>

      {findings.length === 0 ? (
        <Card sx={{ p: 10, textAlign: 'center', border: theme => `1px dashed ${theme.palette.divider}` }}>
          <Typography color='text.secondary'>لا توجد مخالفات غير مسندة حالياً.</Typography>
        </Card>
      ) : (
        <Grid container spacing={6}>
          {findings.map(finding => {
            const currentAssign = assignmentData[finding.id] || { type: 'User', selectedId: '' }

            return (
              <Grid size={{ xs: 12 }} key={finding.id}>
                <Card
                  sx={{
                    position: 'relative',
                    borderRight: `6px solid ${theme.palette.info.main}`,
                    boxShadow: theme.shadows[6],
                    '&:hover': { boxShadow: theme.shadows[8] }
                  }}
                >
                  <CardContent>
                    {/* معلومات الملاحظة */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                      <Box>
                        <Typography variant='h6' sx={{ mb: 1 }}>
                          {finding.descriptionAr}
                        </Typography>
                        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                          <strong>الإجراء:</strong> {finding.correctiveActionAr}
                        </Typography>
                      </Box>
                      <Chip
                        label={finding.severity}
                        color={
                          finding.severity === 'عالي' ? 'error' : finding.severity === 'متوسط' ? 'warning' : 'success'
                        }
                        size='small'
                      />
                    </Box>

                    <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

                    {/* خيارات الإسناد */}
                    <Grid container spacing={4} alignItems='center'>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <FormControl fullWidth size='small'>
                          <InputLabel>إسناد إلى</InputLabel>
                          <Select
                            label='إسناد إلى'
                            value={currentAssign.type}
                            onChange={e => handleStateChange(finding.id, 'type', e.target.value)}
                          >
                            <MenuItem value='User'>موظف محدد</MenuItem>
                            <MenuItem value='Department'>قسم كامل</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth size='small'>
                          <InputLabel>{currentAssign.type === 'User' ? 'اختر الموظف' : 'اختر القسم'}</InputLabel>
                          <Select
                            label={currentAssign.type === 'User' ? 'اختر الموظف' : 'اختر القسم'}
                            value={currentAssign.selectedId}
                            onChange={e => handleStateChange(finding.id, 'selectedId', e.target.value)}
                          >
                            {currentAssign.type === 'User'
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
                        </FormControl>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 3 }}>
                        <Button
                          fullWidth
                          variant='contained'
                          disabled={!currentAssign.selectedId}
                          onClick={() => handleAssign(finding.id)}
                        >
                          تأكيد الإسناد
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}
    </Box>
  )
}

export default Inspector

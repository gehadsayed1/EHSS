'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import {
  Card,
  Typography,
  CardContent,
  Button,
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormHelperText,
  Grid
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, User, Users, Calendar, ClipboardCheck } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FindingType } from '@/services/operationsSafetyServices'
import {
  getInspectionCorrectorFindings,
  findingCorrectApprove // نستخدم دالة الاعتماد كدالة إكمال مع التوقيع
} from '@/services/operationsSafetyServices'

const Corrector = ({ inspectionId }: { inspectionId: string }) => {
  const theme = useTheme()
  const [findings, setFindings] = useState<FindingType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // حالات التحكم في النافذة المنبثقة
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedFinding, setSelectedFinding] = useState<FindingType | null>(null)

  // حالات الإدخال والتحقق
  const [signature, setSignature] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      const findingsRes = await getInspectionCorrectorFindings()

      // الفلترة: الحالة 1 أو 2 + ضمان وجود إسناد (UserId أو DepartmentId)
      const filtered = findingsRes.filter(
        (f: FindingType) =>
          (f.correctiveStatus === 1 || f.correctiveStatus === 2) && (f.assignedToUserId || f.assignedToDepartmentId)
      )

      setFindings(filtered)
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleOpenDialog = (finding: FindingType) => {
    setSelectedFinding(finding)
    setSignature(null)
    setError('')
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    if (submitting) return
    setDialogOpen(false)
    setSelectedFinding(null)
  }

  const handleConfirmCompletion = async () => {
    if (!selectedFinding) return

    if (!signature) {
      setError('التوقيع مطلوب لإتمام عملية الإكمال')

      return
    }

    setSubmitting(true)

    try {
      // إرسال الـ signature و findingId للـ API
      await findingCorrectApprove(selectedFinding.id, signature)

      await loadData()
      handleCloseDialog()
    } catch (err) {
      console.error('Action Error:', err)
      alert('فشلت العملية، يرجى المحاولة مرة أخرى')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ p: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CircularProgress size={50} />
        <Typography sx={{ mt: 2 }}>جاري جلب المخالفات...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 6 }}>
        <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
          إكمال معالجة المخالفات
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          قم بمراجعة المخالفات المسندة إليك وتوقيع إقرار الإكمال.
        </Typography>
      </Box>

      {findings.length === 0 ? (
        <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color='text.secondary'>لا توجد مخالفات بانتظار الإكمال حالياً.</Typography>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {findings.map(finding => (
            <Grid size={{ xs: 12 }} key={finding.id}>
              <Card
                sx={{
                  borderRight: `6px solid ${theme.palette.info.main}`,
                  boxShadow: theme.shadows[6],
                  '&:hover': { boxShadow: theme.shadows[8] }
                }}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 3
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 1 }}>
                        {finding.descriptionAr}
                      </Typography>
                      <Typography variant='body2' sx={{ mb: 2, color: 'text.secondary' }}>
                        <strong>الإجراء المطلوب:</strong> {finding.correctiveActionAr}
                      </Typography>

                      {/* <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {finding.assignedToUserName ? <User size={14} /> : <Users size={14} />}
                          <Typography variant='caption' sx={{ fontWeight: 600 }}>
                            {finding.assignedToUserName || finding.assignedToDepartmentName}
                          </Typography>
                        </Box>
                        {finding.completedAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Calendar size={14} />
                            <Typography variant='caption'>
                              {new Date(finding.completedAt).toLocaleDateString('ar-EG')}
                            </Typography>
                          </Box>
                        )}
                      </Box> */}
                    </Box>

                    <Box sx={{ minWidth: '140px' }}>
                      <Button
                        variant='contained'
                        color='success'
                        fullWidth
                        startIcon={<CheckCircle size={18} />}
                        onClick={() => handleOpenDialog(finding)}
                      >
                        إكمال
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* نافذة التوقيع والتأكيد */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 'bold', bgcolor: alpha(theme.palette.success.main, 0.05) }}>
          تأكيد إكمال المهمة
        </DialogTitle>

        <DialogContent dividers sx={{ py: 4 }}>
          <Box textAlign='center'>
            <Typography variant='body2' sx={{ mb: 3, fontWeight: 500 }}>
              يرجى وضع التوقيع أدناه من أجل إكمال معالجة هذه المخالفة:
            </Typography>

            <SignaturePadField
              value={signature}
              onChange={val => {
                setSignature(val)
                setError('')
              }}
            />

            {error && (
              <FormHelperText error sx={{ textAlign: 'center', mt: 1, fontSize: '0.9rem' }}>
                {error}
              </FormHelperText>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1, marginTop: 3 }}>
          <Button onClick={handleCloseDialog} color='inherit' disabled={submitting}>
            إلغاء
          </Button>
          <Button
            onClick={handleConfirmCompletion}
            variant='contained'
            color='success'
            disabled={submitting}
            sx={{ minWidth: 120 }}
          >
            {submitting ? <CircularProgress size={24} color='inherit' /> : 'تأكيد الإكمال'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Corrector

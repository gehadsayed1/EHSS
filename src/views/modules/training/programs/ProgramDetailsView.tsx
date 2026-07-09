'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { createPortal } from 'react-dom'

import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Chip,
  IconButton,
  Divider,
  Button,
  CircularProgress,
  Paper
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import { getProgramById, toggleProgramStatus } from '@/services/training/programs'
import type { TrainingProgram } from '@/types/training'
import ProgramPrintContent from './ProgramPrintContent'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface ProgramDetailsViewProps {
  programId?: string
  programData?: TrainingProgram
  onClose?: () => void
  onStatusChange?: () => void
}

const ProgramDetailsView = ({ programId, programData, onClose, onStatusChange }: ProgramDetailsViewProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.programs || {}
  const shared = (dictionary as any)?.shared || {}

  const [program, setProgram] = useState<TrainingProgram | null>(programData || null)
  const [loading, setLoading] = useState(!programData && !!programId)
  const [toggling, setToggling] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [printReady, setPrintReady] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const { printRef, isPrinting, handlePrint } = useDetailPrint({
    fileName: () => `training-program-${program?.programNumber || programId || 'program'}-${new Date().toISOString().split('T')[0]}.pdf`
  })

  const fetchProgram = async () => {
    if (!programId && !program?.id) return

    try {
      setLoading(true)
      const data = await getProgramById(programId || program!.id)

      setProgram(data)
      setPrintReady(true)
    } catch (error) {
      console.error(error)
      toast.error(shared.loadFailed || 'Failed to load program details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (programId && !programData) {
      fetchProgram()
    }
  }, [programId])

  const handleToggleStatus = async () => {
    if (!program) return

    try {
      setToggling(true)
      const targetIsActive = program.status !== 0

      await toggleProgramStatus(program.id, targetIsActive)
      toast.success(shared.success || 'Status updated successfully')
      if (onStatusChange) onStatusChange()
      await fetchProgram()
    } catch (error) {
      console.error(error)
      toast.error(shared.error || 'Failed to update status')
    } finally {
      setToggling(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <CircularProgress size={40} />
      </Box>
    )
  }

  if (!program) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <Typography color='error' fontWeight={600}>
          {shared.notFound || 'Program not found'}
        </Typography>
      </Box>
    )
  }

  const name =
    (locale === 'ar' ? program.nameAr : program.name)?.trim() ||
    program.programNumber ||
    '—'
  const objective = locale === 'ar' ? program.objectiveAr : program.objective

  let statusColor: any = 'default'

  if (program.status === 0) statusColor = 'success'
  else if (program.status === 1) statusColor = 'warning'
  else if (program.status === 2) statusColor = 'error'

  return (
    <Box sx={{ width: '100%', p: { xs: 1, sm: 2 } }}>
      {/* Header Area */}
      <Box sx={{ 
        width: '100%',
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' }, 
        mb: 5, 
        gap: 3 
      }}>
        <Box>
          <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            {name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              label={program.programNumber}
              size='small'
              variant='tonal'
              color='secondary'
              sx={{ fontWeight: 600, borderRadius: '4px' }}
            />
            <Chip
              label={program.statusName}
              color={statusColor}
              variant='tonal'
              size='small'
              sx={{ fontWeight: 700 }}
            />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <DetailPrintButton
            onClick={handlePrint}
            loading={isPrinting}
            disabled={!printReady || !program}
            label={locale === 'ar' ? 'طباعة' : 'Print'}
            permission={PERMISSIONS.PRINT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.EDIT}>
            <Button
              variant='contained'
              color={program.status === 0 ? 'error' : 'success'}
              onClick={handleToggleStatus}
              disabled={toggling}
              startIcon={toggling ? <CircularProgress size={16} color='inherit' /> : <i className='ri-shut-down-line' />}
              sx={{
                borderRadius: '10px',
                px: 4,
                fontWeight: 700,
                whiteSpace: 'nowrap'
              }}
            >
              {program.status === 0 ? (locale === 'ar' ? 'تعطيل' : 'Deactivate') : (locale === 'ar' ? 'تفعيل' : 'Activate')}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* Primary Info Cards */}
      <Grid container spacing={3} sx={{ mb: 5, width: '100%', ml: 0 }}>
        {[
          { label: t.category, value: program.categoryName, icon: 'ri-apps-2-line', color: 'primary' },
          { label: t.deliveryType, value: program.deliveryTypeName, icon: 'ri-slideshow-view', color: 'secondary' },
          { label: t.duration, value: `${program.durationHours} ${locale === 'ar' ? 'ساعة' : 'Hrs'}`, icon: 'ri-timer-2-line', color: 'info' },
          { label: locale === 'ar' ? 'الإدارة' : 'Dept', value: program.targetDepartmentName || (locale === 'ar' ? 'الكل' : 'All'), icon: 'ri-community-line', color: 'warning' }
        ].map((stat, i) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
            <Paper variant='outlined' sx={{
              p: 2.5,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              height: '100%',
              borderColor: 'divider',
              bgcolor: 'action.hover'
            }}>
              <Box sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.paper',
                color: `${stat.color}.main`,
                border: '1px solid',
                borderColor: 'divider',
                fontSize: '1.1rem'
              }}>
                <i className={stat.icon} />
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1 }}>
                  {stat.label}
                </Typography>
                <Typography variant='body2' fontWeight={700}>
                  {stat.value}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ width: '100%', ml: 0 }}>
        {/* Left Column: Assessment */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant='outlined' sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
            <Typography variant='subtitle2' fontWeight={800} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ color: 'primary.main', display: 'flex' }}><i className='ri-checkbox-circle-line' /></Box>
              {locale === 'ar' ? 'متطلبات التقييم' : 'Assessment Metrics'}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='body2' color='text.secondary'>{t.hasPreTest}</Typography>
                <i className={program.hasPreTest ? 'ri-checkbox-circle-fill text-success' : 'ri-close-circle-line text-muted'} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='body2' color='text.secondary'>{t.hasPostTest}</Typography>
                <i className={program.hasPostTest ? 'ri-checkbox-circle-fill text-success' : 'ri-close-circle-line text-muted'} />
              </Box>

              <Box sx={{
                mt: 1, p: 2, borderRadius: '8px',
                bgcolor: 'primary.tonal',
                textAlign: 'center',
                border: '1px solid',
                borderColor: 'primary.main'
              }}>
                <Typography variant='caption' color='primary.main' sx={{ fontWeight: 700, display: 'block' }}>
                  {t.passingScore || 'Passing Threshold'}
                </Typography>
                <Typography variant='h5' fontWeight={900} color='primary.main'>
                  {program.passingScore}%
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between' }}>
               <Box>
                  <Typography variant='caption' color='text.disabled' sx={{ display: 'block' }}>{locale === 'ar' ? 'بواسطة' : 'Author'}</Typography>
                  <Typography variant='caption' fontWeight={600}>{program.createdByName}</Typography>
               </Box>
               <Box sx={{ textAlign: 'right' }}>
                  <Typography variant='caption' color='text.disabled' sx={{ display: 'block' }}>{locale === 'ar' ? 'التاريخ' : 'Created'}</Typography>
                  <Typography variant='caption' fontWeight={600}>
                    <ClientDate date={program.createdAt} locale={locale as string} />
                  </Typography>
               </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Right Column: Provider & Content */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
            <Paper variant='outlined' sx={{
              p: 3,
              borderRadius: '12px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              border: '1px solid',
              borderColor: 'primary.main'
            }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '50%',
                bgcolor: 'primary.main', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <i className='ri-user-star-line' />
              </Box>
              <Box>
                <Typography variant='caption' fontWeight={700} color='primary.main' sx={{ textTransform: 'uppercase', display: 'block' }}>
                  {locale === 'ar' ? 'المزود / المدرب' : 'Provider / Trainer'}
                </Typography>
                <Typography variant='subtitle2' fontWeight={800}>
                  {program.providerName || (locale === 'ar' ? 'غير محدد' : 'Not specified')}
                </Typography>
              </Box>
            </Paper>

            <Paper variant='outlined' sx={{ p: 3, borderRadius: '12px', flexGrow: 1 }}>
              <Typography variant='subtitle2' fontWeight={800} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ color: 'primary.main', display: 'flex' }}><i className='ri-focus-3-line' /></Box>
                {t.objective}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {objective}
              </Typography>
            </Paper>
          </Box>
        </Grid>
      </Grid>

      {/* Action Footer */}
      {onClose && (
        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button onClick={onClose} variant='outlined' color='secondary' size='small' sx={{ fontWeight: 700 }}>
            {locale === 'ar' ? 'إغلاق' : 'Close'}
          </Button>
        </Box>
      )}

      {/* Hidden Print Content */}
      {mounted && createPortal(
        <ProgramPrintContent
          ref={printRef}
          program={program}
          isAr={locale === 'ar'}
        />,
        document.body
      )}
    </Box>
  )
}

const ClientDate = ({ date, locale }: { date: string, locale: string }) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  return <>{new Date(date).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}</>
}

export default ProgramDetailsView

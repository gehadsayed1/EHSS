'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Card, CardHeader, CardContent, Typography, CircularProgress, Grid, LinearProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getLibraryStatistics, getCategoriesTree } from '@/services/documentLibraryService'
import type { LibraryStatistics, DocumentCategory } from '@/types/smss/documentLibraryTypes'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildDocumentLibraryStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

interface StatCardProps {
  icon: string
  iconColor: string
  label: string
  value: string | number
}

const StatCard = ({ icon, iconColor, label, value }: StatCardProps) => (
  <Card variant='outlined' sx={{ height: '100%' }}>
    <CardContent>
      <div className='flex items-center gap-3'>
        <div
          className='flex items-center justify-center w-12 h-12 rounded-lg shrink-0'
          style={{ background: `var(--mui-palette-${iconColor}-lightOpacity)` }}
        >
          <i className={`${icon} text-2xl`} style={{ color: `var(--mui-palette-${iconColor}-main)` }} />
        </div>
        <div>
          <Typography variant='h5' className='font-bold'>
            {value}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {label}
          </Typography>
        </div>
      </div>
    </CardContent>
  </Card>
)

const FileTypeBar = ({
  label,
  count,
  total,
  color
}: {
  label: string
  count: number
  total: number
  color: string
}) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <div className='flex flex-col gap-1'>
      <div className='flex justify-between'>
        <Typography variant='body2'>{label}</Typography>
        <Typography variant='body2' className='font-medium'>
          {count} ({pct}%)
        </Typography>
      </div>
      <LinearProgress variant='determinate' value={pct} color={color as any} sx={{ height: 6, borderRadius: 3 }} />
    </div>
  )
}

// Flatten nested categories tree into a flat id→nameAr map (defined outside to avoid hook dependency issues)
const flattenCategories = (cats: DocumentCategory[], map: Record<string, string> = {}): Record<string, string> => {
  for (const cat of cats) {
    map[cat.id] = cat.nameAr
    if (cat.subCategories?.length) flattenCategories(cat.subCategories, map)
  }

  return map
}

const LibraryDashboard = () => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { hasPermission } = useAppPermission()

  const [stats, setStats] = useState<LibraryStatistics | null>(null)
  const [categoryArMap, setCategoryArMap] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildDocumentLibraryStatisticsExcelSheets(stats), [stats])

  const loadStats = useCallback(async () => {
    setLoading(true)

    try {
      const [data, cats] = await Promise.all([getLibraryStatistics(), getCategoriesTree()])

      setStats(data)
      setCategoryArMap(flattenCategories(cats))
    } catch {
      // errors handled silently on dashboard
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  if (!hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.UPLOAD)) {
    return (
      <div className='flex flex-col items-center justify-center py-20 gap-3'>
        <i className='ri-lock-line text-5xl text-textSecondary' />
        <Typography color='text.secondary'>
          {dl?.accessDenied}
        </Typography>
      </div>
    )
  }

  if (loading) {
    return (
      <div className='flex justify-center py-20'>
        <CircularProgress />
      </div>
    )
  }

  if (!stats) {
    return (
      <div className='flex justify-center py-20'>
        <Typography color='text.secondary'>{dl?.fetchError || 'تعذر تحميل الإحصائيات'}</Typography>
      </div>
    )
  }

  return (
    <DashboardPrintButton ref={printRef}>
      <DashboardToolbar
        title='Document Library'
        printRef={printRef}
        excelSheets={excelSheets}
        filename='document-library-statistics'
      />
      <Grid container spacing={4}>
      {/* Top Stats */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          icon='ri-folder-2-line'
          iconColor='primary'
          label={dl?.totalCategories || 'إجمالي التصنيفات'}
          value={stats.totalCategories}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          icon='ri-file-list-3-line'
          iconColor='success'
          label={dl?.totalDocuments || 'إجمالي الملفات'}
          value={stats.totalDocuments}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          icon='ri-hard-drive-2-line'
          iconColor='warning'
          label={dl?.totalStorage || 'حجم التخزين'}
          value={stats.totalStorageSizeFormatted}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          icon='ri-eye-line'
          iconColor='info'
          label={dl?.totalUsages || 'إجمالي الاستخدامات'}
          value={stats.totalUsages}
        />
      </Grid>

      {/* File Types Breakdown */}
      <Grid size={{ xs: 12, md: 5 }}>
        <Card sx={{ height: '100%' }}>
          <CardHeader title={dl?.fileTypeBreakdown || 'توزيع أنواع الملفات'} />
          <CardContent className='flex flex-col gap-4'>
            <FileTypeBar label='PDF' count={stats.pdfCount} total={stats.totalDocuments} color='error' />
            <FileTypeBar label='Word' count={stats.wordCount} total={stats.totalDocuments} color='primary' />
            <FileTypeBar label='Excel' count={stats.excelCount} total={stats.totalDocuments} color='success' />
            <FileTypeBar
              label={dl?.images || 'صور'}
              count={stats.imagesCount}
              total={stats.totalDocuments}
              color='warning'
            />
            <FileTypeBar
              label={dl?.videos || 'فيديو'}
              count={stats.videosCount}
              total={stats.totalDocuments}
              color='secondary'
            />
            <FileTypeBar
              label={dl?.other || 'أخرى'}
              count={stats.otherCount}
              total={stats.totalDocuments}
              color='inherit'
            />
          </CardContent>
        </Card>
      </Grid>

      {/* Most Used Documents */}
      <Grid size={{ xs: 12, md: 7 }}>
        <Card sx={{ height: '100%' }}>
          <CardHeader title={dl?.mostUsedDocuments || 'أكثر الملفات استخداماً'} />
          <CardContent>
            {stats.mostUsedDocuments.length === 0 ? (
              <Typography color='text.secondary'>{dl?.noData || 'لا يوجد بيانات'}</Typography>
            ) : (
              <div className='flex flex-col gap-3'>
                {stats.mostUsedDocuments.map((doc, idx) => (
                  <div key={doc.id} className='flex items-center gap-3'>
                    <div
                      className='flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm shrink-0'
                      style={{
                        background: `var(--mui-palette-${idx === 0 ? 'warning' : idx === 1 ? 'secondary' : 'info'}-lightOpacity)`,
                        color: `var(--mui-palette-${idx === 0 ? 'warning' : idx === 1 ? 'secondary' : 'info'}-main)`
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <Typography variant='body2' className='font-medium truncate'>
                        {isAr ? doc.fileNameAr || doc.fileName : doc.fileName}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' className='truncate'>
                        {isAr ? doc.categoryNameAr || doc.categoryName : doc.categoryName}
                      </Typography>
                    </div>
                    <div className='text-end shrink-0'>
                      <Typography variant='body2' className='font-bold' color='primary'>
                        {doc.usageCount}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {dl?.uses || 'استخدام'}
                      </Typography>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Category Stats */}
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardHeader title={dl?.categoryStats || 'إحصائيات التصنيفات'} />
          <CardContent>
            {stats.categoryStats.length === 0 ? (
              <Typography color='text.secondary'>{dl?.noData || 'لا يوجد بيانات'}</Typography>
            ) : (
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead>
                    <tr className='border-b'>
                      <th className='text-start py-3 px-2 font-medium text-textSecondary'>
                        {dl?.categoryName || 'التصنيف'}
                      </th>
                      <th className='text-start py-3 px-2 font-medium text-textSecondary'>
                        {dl?.documentCount || 'عدد الملفات'}
                      </th>
                      <th className='text-start py-3 px-2 font-medium text-textSecondary'>
                        {dl?.totalSize || 'الحجم الكلي'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.categoryStats.map(cat => (
                      <tr
                        key={cat.categoryId}
                        className='border-b last:border-0 hover:bg-[var(--mui-palette-action-hover)]'
                      >
                        <td className='py-3 px-2'>
                          <div className='flex items-center gap-2'>
                            <i className='ri-folder-2-line text-warning' />
                            <Typography variant='body2'>
                              {isAr ? (cat.categoryNameAr || categoryArMap[cat.categoryId] || cat.categoryName) : cat.categoryName}
                            </Typography>
                          </div>
                        </td>
                        <td className='py-3 px-2'>
                          <Typography variant='body2' className='font-medium'>
                            {cat.documentCount}
                          </Typography>
                        </td>
                        <td className='py-3 px-2'>
                          <Typography variant='body2' color='text.secondary'>
                            {(cat.totalSize / 1024 / 1024).toFixed(2)} MB
                          </Typography>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
    </DashboardPrintButton>
  )
}

export default LibraryDashboard

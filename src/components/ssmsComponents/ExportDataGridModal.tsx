'use client'

import React, { useRef, useState, useEffect } from 'react'

import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Divider,
  Button,
  Stack,
  Grid
} from '@mui/material'
import { X, Download } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdfWithFileName } from './ExportTableModal'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

interface ExportDataGridModalProps {
  open: boolean
  setOpen: (val: boolean) => void
  data?: any[]
  dataFn?: () => Promise<any>
  renderItem: (item: any) => React.ReactNode
  title: string
  isRtl: boolean
  logoSrc?: string
  headerInfo?: () => React.ReactNode
}

export const ExportDataGridModal = ({
  open,
  setOpen,
  data,
  dataFn,
  renderItem,
  title,
  isRtl,
  logoSrc,
  headerInfo
}: ExportDataGridModalProps) => {
  const dictionary = useDictionary()
  const reportRef = useRef<HTMLDivElement>(null)
  const { base64: companyLogo } = useBase64Img()
  const resolvedLogoSrc = logoSrc || companyLogo || '/images/logos/SSMS_Logo.png'
  const [fullData, setFullData] = useState<any[]>(data || [])
  const [isLoading, setIsLoading] = useState(false)

  // دالة الطباعة
  const handleExport = async () => {
    const fileName = `${title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(reportRef.current, fileName)
  }

  const fetchFn = async () => {
    if (dataFn) {
      try {
        setIsLoading(true)
        const res = await dataFn()
        const finalData = res?.data?.items || res?.items || res || []

        setFullData(finalData)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    if (open) {
      if (dataFn) fetchFn()
      else if (data) setFullData(data)
    }
  }, [open, dataFn, data])

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
      open={open}
      onClose={() => setOpen(false)}
      maxWidth='lg'
      fullWidth
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 4 }}>
        <Typography variant='h5' sx={{ fontWeight: 700 }}>
          {isRtl ? 'معاينة التصدير' : 'Export Preview'}
        </Typography>
        <IconButton onClick={() => setOpen(false)}>
          <X />
        </IconButton>
      </Box>

      <DialogContent dividers sx={{ p: 4, bgcolor: 'action.hover' }}>
        {isLoading ? (
          <Box sx={{ py: 10, textAlign: 'center' }}>Loading...</Box>
        ) : (
          <Box
            ref={reportRef}
            dir={isRtl ? 'rtl' : 'ltr'}
            sx={{
              p: '20mm',
              bgcolor: '#ffffff',
              width: '210mm',
              minHeight: '297mm',
              margin: '0 auto',
              color: '#000',
              boxShadow: '0 0 10px rgba(0,0,0,0.1)',
              '& *': { fontFamily: "'Cairo', sans-serif !important" }
            }}
          >
            {/* --- Report Header --- */}
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Stack direction='row' alignItems='center' spacing={2}>
                  <img src={resolvedLogoSrc} alt='Logo' style={{ height: 125 }} />
                  <Divider orientation='vertical' flexItem sx={{ borderRightWidth: 2, borderColor: '#32475c' }} />
                  <Box>
                    <Typography variant='h6' sx={{ fontWeight: 900, color: '#32475c' }}>
                      EHSS
                    </Typography>
                    <Typography variant='caption' color='textSecondary'>
                      {isRtl ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                    </Typography>
                  </Box>
                </Stack>
                <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
                  <Typography variant='subtitle1' sx={{ fontWeight: 800 }}>
                    {title}
                  </Typography>
                  <Typography variant='caption' display='block'>
                    {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}
                  </Typography>
                  <Box>{headerInfo ? headerInfo() : '__'}</Box>
                </Box>
              </Box>
              <Divider sx={{ borderBottomWidth: 2, borderColor: '#32475c', mb: 4 }} />
            </Box>

            <Grid container spacing={2}>
              {fullData.length > 0 ? (
                fullData.map((item, index) => (
                  <Grid size={{ xs: 12 }} key={index}>
                    <Box
                      sx={{
                        p: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '4px',
                        breakInside: 'avoid',
                        height: '100%'
                      }}
                    >
                      {renderItem(item)}
                    </Box>
                  </Grid>
                ))
              ) : (
                <Grid size={{ xs: 12 }}>
                  <Typography align='center'>{isRtl ? 'لا توجد بيانات' : 'No Data'}</Typography>
                </Grid>
              )}
            </Grid>

            {/* --- Footer --- */}
            <Box sx={{ mt: 5, pt: 2, borderTop: '1px solid #eee' }}>
              <Typography variant='caption' color='textDisabled'>
                {isRtl ? 'تم التصدير بواسطة EHSS' : 'Exported by EHSS'} | {new Date().toLocaleString()}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={() => setOpen(false)}>{dictionary.shared.Cancel}</Button>
        <Button onClick={handleExport} variant='contained' startIcon={<Download />}>
          {isRtl ? 'تصدير PDF' : 'Export PDF'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

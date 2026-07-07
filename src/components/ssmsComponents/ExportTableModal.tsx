'use client'

import React, { useRef, useMemo, useEffect, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton
} from '@mui/material'
import { X, Download } from 'lucide-react'
import type { AxiosResponse } from 'axios'

import { useSelector } from 'react-redux'

import { useDictionary } from '@/contexts/DictionaryContext'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import { selectCompanyLogoUrl } from '@/redux-store/slices/companySlice'

export const exportToPdfWithFileName = async (element: HTMLElement | null, fileName: string) => {
  if (!element) return

  try {
    const html2canvas = (await import('html2canvas')).default
    const { jsPDF } = await import('jspdf')

    const canvasOptions = {
      scale: 2,
      useCORS: true,
      logging: false,
      allowTaint: true,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      letterRendering: false,
      onclone: (clonedDoc: Document) => {
        const root = clonedDoc.getElementById('pdf-root')

        if (root) {
          root.style.letterSpacing = 'normal'
          root.style.textRendering = 'optimizeLegibility'

          const allText = root.querySelectorAll(
            'p, span, h1, h2, h3, h4, h5, h6, td, th, div'
          ) as NodeListOf<HTMLElement>

          allText.forEach(el => {
            el.style.letterSpacing = '0px'
            el.style.wordSpacing = 'normal'
            el.style.fontFeatureSettings = '"kern" 0'
          })
        }
      }
    } as any

    const headerElement = element.querySelector('[data-pdf-header]') as HTMLElement | null
    const contentElement = element.querySelector('[data-pdf-content]') as HTMLElement | null

    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
      compress: true
    })

    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()

    if (headerElement && contentElement) {
      const headerCanvas = await html2canvas(headerElement, canvasOptions)
      const contentCanvas = await html2canvas(contentElement, canvasOptions)

      const imgHeaderData = headerCanvas.toDataURL('image/jpeg', 0.85)

      const headerHeight = (headerCanvas.height * pdfWidth) / headerCanvas.width
      const contentPageHeight = pdfHeight - headerHeight
      const scale = pdfWidth / contentCanvas.width
      const contentPageHeightPx = contentPageHeight / scale

      let offsetPx = 0
      let pageIndex = 0

      while (offsetPx < contentCanvas.height) {
        if (pageIndex > 0) {
          pdf.addPage()
        }

        pdf.addImage(imgHeaderData, 'PNG', 0, 0, pdfWidth, headerHeight)

        const sliceHeightPx = Math.min(Math.ceil(contentPageHeightPx), contentCanvas.height - offsetPx)
        const sliceCanvas = document.createElement('canvas')

        sliceCanvas.width = contentCanvas.width
        sliceCanvas.height = sliceHeightPx

        const sliceContext = sliceCanvas.getContext('2d')

        if (sliceContext) {
          sliceContext.drawImage(
            contentCanvas,
            0,
            offsetPx,
            contentCanvas.width,
            sliceHeightPx,
            0,
            0,
            contentCanvas.width,
            sliceHeightPx
          )
        }

        const sliceImgData = sliceCanvas.toDataURL('image/jpeg', 0.85)
        const sliceHeightMm = (sliceHeightPx * pdfWidth) / sliceCanvas.width

        pdf.addImage(sliceImgData, 'PNG', 0, headerHeight, pdfWidth, sliceHeightMm)

        offsetPx += sliceHeightPx
        pageIndex += 1
      }

      pdf.save(fileName)

      return
    }

    const canvas = await html2canvas(element, canvasOptions)
    const imgData = canvas.toDataURL('image/jpeg', 0.85)
    const imgWidth = pdfWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST')
    heightLeft -= pdfHeight

    while (heightLeft > 2) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST')
      heightLeft -= pdfHeight
    }

    pdf.save(fileName)
  } catch (error) {
    console.error('Failed to export PDF:', error)
  }
}

// --- المكون الرئيسي ---
type ExporTableModalProps = {
  open: boolean
  setOpen: (open: boolean) => void
  dataFn?: () => Promise<AxiosResponse<any>>
  data: any[]
  columns: any[]
  title: string
  dictionary: any
  isRtl: boolean
  logoSrc?: string
}

const ExporTableModal = ({
  open,
  setOpen,
  data,
  dataFn,
  columns,
  title,
  isRtl,
  logoSrc = '/images/logos/SSMS_Logo.png'
}: ExporTableModalProps) => {
  //

  const { base64: base64Logo } = useBase64Img()

  const dictionary = useDictionary()
  const reportRef = useRef<HTMLDivElement>(null)
  const [fullData, setFullData] = useState<any[]>(data || [])
  const [isLoading, setIsLoading] = useState(false)

  const handleExport = async () => {
    const fileName = `${title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(reportRef.current, fileName)
  }

  const rowsPerPage = 25
  const totalPages = Math.max(1, Math.ceil(fullData.length / rowsPerPage))

  const fetchFn = async () => {
    if (dataFn) {
      try {
        setIsLoading(true)
        const dataFetched = await dataFn()

        console.log(dataFetched)
        const rawData = dataFetched?.data || dataFetched

        const finalData = rawData?.items || []

        //const finalData = Array.isArray(dataFetched) ? dataFetched.items : dataFetched?.data.items || []

        console.log(dataFetched)
        setFullData(finalData)
      } catch (error) {
        console.error('Error fetching full data:', error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    if (open && dataFn) {
      fetchFn()
    } else if (open && data) {
      setFullData(data)
    }
  }, [open, dataFn, data])

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
      open={open}
      onClose={() => setOpen(false)}
      maxWidth='lg'
      fullWidth
      scroll='paper'
    >
      {/* Header المودال */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 4 }}>
        <Typography variant='h5' sx={{ fontWeight: 700 }}>
          {isRtl ? 'معاينة الطباعة' : 'Print Preview'}
        </Typography>
        <IconButton onClick={() => setOpen(false)}>
          <X />
        </IconButton>
      </Box>

      <DialogContent dividers sx={{ p: 4 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '3px solid',
                borderColor: 'primary.main',
                borderTopColor: 'transparent',
                animation: 'spin 0.8s linear infinite',
                '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
              }}
            />
            <Typography variant='body2' color='text.secondary'>
              {dictionary['shared'].Loading}
            </Typography>
          </Box>
        ) : (
          <Box
            ref={reportRef}
            id='pdf-root'
            dir={isRtl ? 'rtl' : 'ltr'}
            sx={{
              p: 8,
              bgcolor: '#ffffff',
              minHeight: '297mm', // A4 Height
              width: '210mm', // A4 Width
              color: '#000000',
              fontFamily: 'Arial, sans-serif !important',
              borderRadius: 0,
              position: 'relative',
              margin: '0 auto',
              '& *': {
                borderRadius: '0 !important',
                letterSpacing: '0 !important',
                wordSpacing: 'normal !important',
                textRendering: 'optimizeLegibility !important',
                fontFamily: "'Cairo', sans-serif"

                //fontFamily: 'Arial, sans-serif !important'
              }
            }}
          >
            <style>
              {`
                #pdf-root * {
                    border-radius: 0 !important;
                    letter-spacing: 0 !important;
                    text-rendering: optimizeLegibility !important;
                    font-variant-ligatures: common-ligatures !important;
                }`}
            </style>
            {/* --- Report Header --- */}
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <img src={base64Logo} alt='Logo' style={{ height: 125, width: 'auto' }} />
                    <Box
                      sx={{
                        height: 45,
                        borderRight: isRtl ? 'none' : '2px solid #e0e0e0',
                        borderLeft: isRtl ? '2px solid #e0e0e0' : 'none',
                        mx: 1
                      }}
                    />
                  </Box>

                  <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
                    <Typography
                      variant='subtitle1'
                      sx={{
                        fontWeight: 800,
                        color: 'primary.main',
                        fontFamily: "'Cairo', sans-serif",
                        lineHeight: 1.2
                      }}
                    >
                      {title}
                    </Typography>
                    <Typography variant='caption' sx={{ display: 'block', color: '#666', mt: 0.5 }}>
                      {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isRtl ? 'row-reverse' : 'row' }}
                >
                  <img
                    src='/images/logos/SSMS_Logo.png'
                    alt='System Main Logo'
                    style={{ height: 50, width: 'auto', objectFit: 'contain' }}
                  />
                  <Box
                    sx={{
                      height: 45,
                      borderRight: isRtl ? 'none' : '2px solid #e0e0e0',
                      borderLeft: isRtl ? '2px solid #e0e0e0' : 'none',
                      mx: 1
                    }}
                  />
                  <Box>
                    <Typography variant='h6' sx={{ fontWeight: 900, color: '#32475c', lineHeight: 1 }}>
                      EHSS
                    </Typography>
                    <Typography variant='caption' sx={{ color: '#666', fontWeight: 600 }}>
                      {isRtl ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Divider sx={{ borderBottomWidth: 2, borderColor: '#32475c', mb: 4 }} />
            </Box>

            {/* --- Table Section --- */}
            <TableContainer component={Box} sx={{ mb: 4 }}>
              <Table size='small' sx={{ border: '1px solid #e0e0e0' }}>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    {columns.map((col, index) => (
                      <TableCell
                        key={index}
                        sx={{
                          fontWeight: 800,
                          border: '1px solid #e0e0e0',
                          color: '#32475c',
                          py: 1.5
                        }}
                      >
                        {typeof col.header === 'function' ? col.header() : col.header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fullData.length > 0 ? (
                    fullData.map((row, rowIndex) => (
                      <TableRow key={rowIndex}>
                        {columns.map((col, colIndex) => (
                          <TableCell
                            key={colIndex}
                            sx={{
                              border: '1px solid #e0e0e0',
                              color: '#0d131a !important',
                              py: 1,
                              '& *': {
                                color: '#000000 !important'
                              }
                            }}
                          >
                            {col.cell
                              ? col.cell({ getValue: () => row[col.accessorKey || col.id], row: { original: row } })
                              : row[col.accessorKey]}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} align='center'>
                        {isRtl ? 'لا توجد بيانات' : 'No Data Available'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* --- Footer Section --- */}
            <Box sx={{ mt: 'auto', pt: 4 }}>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='caption' sx={{ color: '#999' }}>
                  {isRtl ? 'تم إنشاؤه بواسطة نظام EHSS في: ' : 'Generated by EHSS System on: '}
                  {new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
                </Typography>
                <Typography variant='caption' sx={{ fontWeight: 600, color: '#32475c' }}>
                  {isRtl ? `صفحة 1 من ${totalPages}` : `Page 1 of ${totalPages}`}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>

      {/* أزرار التحكم */}
      <DialogActions sx={{ paddingTop: '8px !important' }}>
        <Button onClick={() => setOpen(false)} color='inherit' sx={{ fontWeight: 600 }}>
          {dictionary.shared.Cancel || 'Cancel'}
        </Button>
        <Button
          onClick={handleExport}
          variant='contained'
          startIcon={<Download />}

          //sx={{ fontWeight: 600, bgcolor: '#32475c', '&:hover': { bgcolor: '#263544' } }}
        >
          {dictionary.shared?.Print || 'Export PDF'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ExporTableModal

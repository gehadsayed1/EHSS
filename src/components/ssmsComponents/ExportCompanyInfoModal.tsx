'use client'

import React, { useRef } from 'react'

import { Dialog, DialogContent, DialogActions, Button, Box, Typography, Divider, IconButton } from '@mui/material'
import { X, Download, BriefcaseBusiness, Phone, Map, Users, Globe, Mail, MapPin, Building2 } from 'lucide-react'

import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import type { Company } from '@/types/smss/companyDataModule/companyInfoTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

type ExportCompanyInfoModalProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data: Company | null
  isRtl?: boolean
  logoSrc?: string | null
  title?: string
}

const ExportCompanyInfoModal = ({
  open,
  setOpen,
  data,
  isRtl = false,
  logoSrc,
  title = 'Company Info'
}: ExportCompanyInfoModalProps) => {
  const reportRef = useRef<HTMLDivElement | null>(null)
  const dictionary = useDictionary()
  const { base64: base64Logo } = useBase64Img(logoSrc || undefined)

  const handleExport = async () => {
    const fileName = `${(title || 'company-info').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(reportRef.current, fileName)
  }

  const company = data

  const renderInfoItem = (icon: React.ReactNode, label: string, value: string | number) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2,
        p: 2,
        borderRadius: '8px',
        bgcolor: '#f9f9f9',
        border: '1px solid #eaeaea'
      }}
    >
      <Box sx={{ color: 'primary.main', mt: 0.3, display: 'flex', alignItems: 'center' }}>{icon}</Box>
      <Box>
        <Typography variant='caption' sx={{ display: 'block', color: '#777', fontWeight: 600, mb: 1 }}>
          {label}
        </Typography>
        <Typography variant='body2' sx={{ fontWeight: 500, fontSize: '16px', color: '#222', wordBreak: 'break-word' }}>
          {value || '-'}
        </Typography>
      </Box>
    </Box>
  )

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='md' fullWidth scroll='paper'>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <IconButton onClick={() => setOpen(false)}>
          <X />
        </IconButton>
      </Box>

      <DialogContent dividers sx={{ p: 3, bgcolor: '#f0f2f5' }}>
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
          {/* الهيدر */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            {/* الجانب الأيسر: اللوجو والاسم */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <img
                src={base64Logo}
                alt='Company Logo'
                crossOrigin='anonymous'
                style={{ height: 60, width: 'auto', objectFit: 'contain' }}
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
                <Typography variant='h6' sx={{ fontWeight: 900, fontFamily: "'Cairo', sans-serif", lineHeight: 1.2 }}>
                  {company?.name || ''}
                </Typography>
                <Typography
                  variant='caption'
                  sx={{ color: '#666', display: 'block', fontFamily: "'Cairo', sans-serif", mt: 0.5 }}
                >
                  {company?.nameAr || ''}
                </Typography>
              </Box>
            </Box>

            {/* الجانب الأيمن: التايتل واللوجو الأساسي وبينهما فاصل */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isRtl ? 'row-reverse' : 'row' }}>
              <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
                <Typography
                  variant='subtitle1'
                  sx={{ fontWeight: 800, color: 'primary.main', fontFamily: "'Cairo', sans-serif", lineHeight: 1.2 }}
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

              {/* الخط الفاصل بين التايتل واللوجو الأساسي */}
              <Box
                sx={{
                  height: 45,
                  borderRight: isRtl ? 'none' : '2px solid #e0e0e0',
                  borderLeft: isRtl ? '2px solid #e0e0e0' : 'none',
                  mx: 1
                }}
              />

              {/* اللوجو الأساسي للسيستم */}
              <img
                src='/images/logos/SSMS_Logo.png'
                alt='System Main Logo'
                style={{ height: 50, width: 'auto', objectFit: 'contain' }}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 4, borderBottomWidth: 2 }} />

          {/* شبكة البيانات بعد التعديل والمساحات */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr ', gap: 3 }}>
            {renderInfoItem(
              <BriefcaseBusiness size={20} />,
              dictionary?.['module_1']?.companyInfo?.companyName ?? 'Company Name',
              company?.name || '-'
            )}
            {renderInfoItem(
              <Building2 size={20} />,
              dictionary?.['module_1']?.companyInfo?.companyNameAr ?? 'Company Name (Ar)',
              company?.nameAr || '-'
            )}
            {renderInfoItem(
              <MapPin size={20} />,
              dictionary?.['module_1']?.companyInfo?.companyAddress ?? 'Address',
              company?.address || '-'
            )}
            {renderInfoItem(
              <MapPin size={20} />,
              dictionary?.['module_1']?.companyInfo?.companyAddressAr ?? 'Address (Ar)',
              company?.addressAr || '-'
            )}
            {renderInfoItem(
              <Phone size={20} />,
              dictionary?.['module_1']?.companyInfo?.phoneNumber ?? 'Phone',
              company?.phoneNumber || '-'
            )}
            {renderInfoItem(<Mail size={20} />, dictionary?.['module_1']?.companyInfo?.email ?? 'Email', company?.email || '-')}
            {renderInfoItem(<Globe size={20} />, dictionary?.['module_1']?.companyInfo?.website ?? 'Website', company?.website || '-')}
            {renderInfoItem(
              <BriefcaseBusiness size={20} />,
              dictionary?.['module_1']?.companyInfo?.industrialLicense ?? 'Industrial License',
              company?.industrialLicense || '-'
            )}
            {renderInfoItem(
              <Users size={20} />,
              dictionary?.['module_1']?.companyInfo?.employeeCount ?? 'Employees',
              company?.totalEmployees ?? '-'
            )}

            <Box sx={{ gridColumn: '1 / -1' }}>
              {renderInfoItem(
                <Map size={20} />,
                dictionary?.['module_1']?.companyInfo?.mapLocation ?? 'Map Location',
                company?.mapLocation || '-'
              )}
            </Box>
          </Box>

          {/* الفوتر */}
          <Box sx={{ mt: 'auto', pt: 5 }}>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant='caption' sx={{ color: '#999', fontFamily: "'Cairo', sans-serif" }}>
                {isRtl ? 'تم إنشاؤه بواسطة نظام EHSS في: ' : 'Generated by EHSS System on: '}
                {new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
              </Typography>
              <Typography variant='caption' sx={{ fontWeight: 600 }}>
                {isRtl ? `صفحة 1` : `Page 1`}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={() => setOpen(false)} color='inherit'>
          {dictionary.shared.Cancel}
        </Button>
        <Button variant='contained' startIcon={<Download />} onClick={handleExport}>
          {dictionary.shared?.Print || 'Export PDF'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ExportCompanyInfoModal

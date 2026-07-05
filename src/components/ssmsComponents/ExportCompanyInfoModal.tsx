'use client'

import React, { useRef } from 'react'

import { Dialog, DialogContent, DialogActions, Button, Box, Typography, Divider, IconButton } from '@mui/material'
import { X, Download, BriefcaseBusiness, Phone, Map, Users, Globe, Mail, MapPin, Building2 } from 'lucide-react'

import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import type { Company } from '@/types/smss/companyDataModule/companyInfoTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

const NAVY = '#1B2A4A'
const MUTED = '#5A6C7D'
const BORDER = '#D0D5DD'
const BG_LIGHT = '#F8F9FA'
const BG_TABLE = '#F0F2F5'

type ExportCompanyInfoModalProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data: Company | null
  isRtl?: boolean
  logoSrc?: string | null
  title?: string
}

const infoFields = (dictionary: any, company: Company | null) => [
  { icon: <BriefcaseBusiness size={18} />, label: dictionary?.['module_1']?.companyInfo?.companyName ?? 'Company Name', value: company?.name },
  { icon: <Building2 size={18} />, label: dictionary?.['module_1']?.companyInfo?.companyNameAr ?? 'Company Name (Ar)', value: company?.nameAr },
  { icon: <MapPin size={18} />, label: dictionary?.['module_1']?.companyInfo?.companyAddress ?? 'Address', value: company?.address },
  { icon: <MapPin size={18} />, label: dictionary?.['module_1']?.companyInfo?.companyAddressAr ?? 'Address (Ar)', value: company?.addressAr },
  { icon: <Phone size={18} />, label: dictionary?.['module_1']?.companyInfo?.phoneNumber ?? 'Phone', value: company?.phoneNumber },
  { icon: <Mail size={18} />, label: dictionary?.['module_1']?.companyInfo?.email ?? 'Email', value: company?.email },
  { icon: <Globe size={18} />, label: dictionary?.['module_1']?.companyInfo?.website ?? 'Website', value: company?.website },
  { icon: <BriefcaseBusiness size={18} />, label: dictionary?.['module_1']?.companyInfo?.industrialLicense ?? 'Industrial License', value: company?.industrialLicense },
  { icon: <Users size={18} />, label: dictionary?.['module_1']?.companyInfo?.employeeCount ?? 'Employees', value: company?.totalEmployees }
]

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
  const company = data

  const handleExport = async () => {
    const fileName = `${(title || 'company-info').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`
    await exportToPdfWithFileName(reportRef.current, fileName)
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='md' fullWidth scroll='paper'>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>{title}</Typography>
        <IconButton onClick={() => setOpen(false)}><X /></IconButton>
      </Box>

      <DialogContent dividers sx={{ p: 3, bgcolor: '#f0f2f5' }}>
        <Box
          ref={reportRef}
          id='pdf-root'
          dir={isRtl ? 'rtl' : 'ltr'}
          sx={{
            p: 8,
            bgcolor: '#ffffff',
            minHeight: '297mm',
            width: '210mm',
            color: NAVY,
            borderRadius: 0,
            position: 'relative',
            margin: '0 auto',
            '& *': {
              borderRadius: '0 !important',
              letterSpacing: '0 !important',
              wordSpacing: 'normal !important',
              textRendering: 'optimizeLegibility !important',
              fontFamily: "'Cairo', sans-serif",
              boxSizing: 'border-box'
            }
          }}
        >
          <style>
            {`
              @page { margin: 20mm 15mm; size: A4; }
              #pdf-root * { border-radius: 0 !important; letter-spacing: 0 !important; text-rendering: optimizeLegibility !important; font-variant-ligatures: common-ligatures !important; box-sizing: border-box; }
              @media print { body { background: #fff; margin: 0; padding: 0; } }
            `}
          </style>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 48, width: 'auto' }} />}
              <Box sx={{ width: '1px', height: 42, bgcolor: BORDER, mx: 1.5 }} />
              <Box>
                <Typography sx={{ fontWeight: 900, color: NAVY, fontFamily: "'Cairo', sans-serif", lineHeight: 1.2, fontSize: '16px' }}>
                  {company?.name || ''}
                </Typography>
                <Typography sx={{ color: MUTED, display: 'block', fontFamily: "'Cairo', sans-serif", mt: 0.3, fontSize: '11px' }}>
                  {company?.nameAr || ''}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isRtl ? 'row' : 'row-reverse' }}>
              <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
                <Typography sx={{ fontWeight: 800, color: NAVY, fontFamily: "'Cairo', sans-serif", lineHeight: 1.2, fontSize: '14px' }}>
                  {title}
                </Typography>
                <Typography sx={{ color: MUTED, mt: 0.3, fontSize: '10px' }}>
                  {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
              </Box>
              <Box sx={{ width: '1px', height: 42, bgcolor: BORDER, mx: 1.5 }} />
              <img src='/images/logos/SSMS_Logo.png' alt='System Logo' style={{ height: 125, width: 'auto' }} />
            </Box>
          </Box>

          <Box sx={{ mx: 0, mb: 4 }}>
            <Box sx={{ height: '3px', bgcolor: NAVY, mb: 0.5 }} />
            <Box sx={{ height: '1px', bgcolor: BORDER }} />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {infoFields(dictionary, company).map((field, idx) => (
              <Box key={idx} sx={{ p: 1.5, bgcolor: BG_LIGHT, border: `1px solid ${BORDER}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Box sx={{ color: NAVY, display: 'flex' }}>{field.icon}</Box>
                  <Typography sx={{ fontSize: '9px', color: MUTED, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {field.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 600, fontSize: '14px', color: NAVY, wordBreak: 'break-word', pl: '26px' }}>
                  {field.value || '-'}
                </Typography>
              </Box>
            ))}
            {company?.mapLocation && (
              <Box sx={{ gridColumn: '1 / -1', p: 1.5, bgcolor: BG_LIGHT, border: `1px solid ${BORDER}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Box sx={{ color: NAVY, display: 'flex' }}><Map size={18} /></Box>
                  <Typography sx={{ fontSize: '9px', color: MUTED, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {dictionary?.['module_1']?.companyInfo?.mapLocation ?? 'Map Location'}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 600, fontSize: '14px', color: NAVY, wordBreak: 'break-word', pl: '26px' }}>
                  {company?.mapLocation}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ mt: 6 }}>
            <Divider sx={{ mb: 2, borderColor: BORDER }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontSize: '9px', color: MUTED }}>
                {isRtl ? 'تم إنشاؤه بواسطة نظام EHSS في: ' : 'Generated by EHSS System on: '}
                {new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
              </Typography>
              <Typography sx={{ fontSize: '9px', fontWeight: 600, color: NAVY }}>
                {isRtl ? 'صفحة 1' : 'Page 1'}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={() => setOpen(false)} color='inherit'>{dictionary.shared.Cancel}</Button>
        <Button variant='contained' startIcon={<Download />} onClick={handleExport}>
          {dictionary.shared?.Print || 'Export PDF'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ExportCompanyInfoModal

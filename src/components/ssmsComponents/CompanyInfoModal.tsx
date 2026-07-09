'use client'

import {
  Box,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  Typography,
  Grid,
  Button,
  Avatar,
  IconButton,
  Divider
} from '@mui/material'
import {
  X,
  Building2,
  FileText,
  Receipt,
  FileBadge,
  MapPin,
  Globe,
  Mail,
  Map,
  Users,
  Phone,
  Hash,
  Briefcase
} from 'lucide-react'

import { useRef, useState, useEffect } from 'react'

import { createPortal } from 'react-dom'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'

const API_BASE = process.env.NEXT_PUBLIC_DATABASE_URL || ''

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  data: CompanyInfo | null
  lang: string
}

const InfoItem = ({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string | React.ReactNode
}) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5, flexShrink: 0 }}>{icon}</Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.25 }}>
          {label}
        </Typography>
        <Typography variant='body2' color='text.primary' component='div' sx={{ wordBreak: 'break-word' }}>
          {value ?? '-'}
        </Typography>
      </Box>
    </Box>
  </Grid>
)

export default function CompanyInfoModal({ open, setOpen, data, lang }: Props) {
  const dictionary = useDictionary()
  const isAr = lang === 'ar'
  const ci = dictionary?.module_1?.companyInfo ?? {}

  const company = data

  const name = isAr
    ? company?.nameAr || company?.name || ''
    : company?.name || company?.nameAr || ''

  const activity = isAr
    ? company?.activityNameAr || company?.activityName || ''
    : company?.activityName || company?.activityNameAr || ''

  const address = isAr
    ? company?.addressAr || company?.address || ''
    : company?.address || company?.addressAr || ''

  const city = isAr
    ? company?.cityNameAr || company?.cityName || ''
    : company?.cityName || company?.cityNameAr || ''

  const region = isAr
    ? company?.regionNameAr || company?.regionName || ''
    : company?.regionName || company?.regionNameAr || ''

  const logoUrl = company?.logoUrl
    ? `${API_BASE}${company.logoUrl}`
    : company?.logo || null

  const employees = company?.totalEmployees ?? company?.employeeCount

  const { base64: base64Logo } = useBase64Img()
  const printRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [isPrinting, setIsPrinting] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePrint = async () => {
    if (!printRef.current || isPrinting) return
    setIsPrinting(true)
    try {
      const fileName = `company-info-${new Date().toISOString().split('T')[0]}.pdf`
      await exportToPdfWithFileName(printRef.current, fileName)
    } catch (error) {
      console.error('Print failed:', error)
    } finally {
      setIsPrinting(false)
    }
  }

  const renderPrintableContent = () => (
    <Box
      ref={printRef}
      id='pdf-root'
      dir={isAr ? 'rtl' : 'ltr'}
      sx={{
        position: 'fixed',
        left: '-10000px',
        top: 0,
        width: '210mm',
        minHeight: '297mm',
        bgcolor: '#ffffff',
        color: '#1B2A4A',
        p: 8,
        zIndex: -1,
        overflow: 'visible',
        '& *': {
          borderRadius: '0 !important',
          letterSpacing: '0 !important',
          wordSpacing: 'normal !important',
          textRendering: 'optimizeLegibility !important',
          fontFamily: "'Cairo', sans-serif !important"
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
        }
      `}
      </style>

      <Box data-pdf-header>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, px: 6, pt: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 45, width: 'auto' }} />}
            <Box sx={{ width: '1px', height: 40, bgcolor: '#D0D5DD', mx: 1 }} />
            <Box sx={{ textAlign: isAr ? 'right' : 'left' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 800, color: '#1B2A4A', fontSize: '14px' }}>
                {ci?.companyInformation ?? 'Company Information'}
              </Typography>
              <Typography variant='caption' sx={{ color: '#666', fontSize: '10px', display: 'block', mt: 0.3 }}>
                {new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isAr ? 'row' : 'row-reverse' }}>
            <Box sx={{ textAlign: isAr ? 'left' : 'right' }}>
              <Typography variant='h6' sx={{ fontWeight: 900, color: '#1B2A4A', fontSize: '15px', lineHeight: 1 }}>EHSS</Typography>
              <Typography variant='caption' sx={{ color: '#666', fontWeight: 600, fontSize: '9px' }}>
                {isAr ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
              </Typography>
            </Box>
            <Box sx={{ width: '1px', height: 40, bgcolor: '#D0D5DD', mx: 1 }} />
            <img src='/images/logos/SSMS_Logo.png' alt='Logo' style={{ height: 40, width: 'auto', objectFit: 'contain' }} />
          </Box>
        </Box>
        <Divider sx={{ mb: 3, borderBottomWidth: 2 }} />
      </Box>

      <Box data-pdf-content sx={{ px: 6 }}>
        {/* Section 1: Company Information */}
        <Typography sx={{ fontSize: '14px', fontWeight: 700, mb: 2, color: '#1B2A4A', borderBottom: '2px solid #1B2A4A', pb: 1 }}>
          {ci?.companyInformation ?? 'Company Information'}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 4 }}>
          {[
            { label: ci?.companyName ?? 'Name', value: name },
            { label: ci?.companyActivity ?? 'Activity', value: activity },
            { label: ci?.commercialRegister ?? 'Commercial Register', value: company?.commercialRegister },
            { label: ci?.taxNumber ?? 'Tax Number', value: company?.taxNumber },
            { label: ci?.industrialLicense ?? 'Industrial License', value: company?.industrialLicense }
          ].map((item, i) => (
            <Box key={i} sx={{ flex: '1 1 30%', minWidth: 150, p: 1.5, bgcolor: '#F8F9FA', border: '1px solid #E8ECF0' }}>
              <Typography sx={{ fontSize: '9px', color: '#5A6C7D', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                {item.label}
              </Typography>
              <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#1B2A4A' }}>
                {item.value || '-'}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Section 2: Address */}
        <Typography sx={{ fontSize: '14px', fontWeight: 700, mb: 2, color: '#1B2A4A', borderBottom: '2px solid #1B2A4A', pb: 1 }}>
          {ci?.companyAddress ?? 'Company Address'}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 4 }}>
          {[
            { label: ci?.companyAddress ?? 'Address', value: address },
            { label: ci?.city ?? 'City', value: city },
            { label: ci?.region ?? 'Region', value: region },
            { label: ci?.postalCode ?? 'Postal Code', value: company?.postalCode },
            { label: ci?.mapLocation ?? 'Map Location', value: company?.mapLocation }
          ].map((item, i) => (
            <Box key={i} sx={{ flex: '1 1 30%', minWidth: 150, p: 1.5, bgcolor: '#F8F9FA', border: '1px solid #E8ECF0' }}>
              <Typography sx={{ fontSize: '9px', color: '#5A6C7D', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                {item.label}
              </Typography>
              <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#1B2A4A' }}>
                {item.value || '-'}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Section 3: Contact */}
        <Typography sx={{ fontSize: '14px', fontWeight: 700, mb: 2, color: '#1B2A4A', borderBottom: '2px solid #1B2A4A', pb: 1 }}>
          {ci?.companyContactInfo ?? 'Contact Information'}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          {[
            { label: ci?.phoneNumber ?? 'Phone', value: company?.phoneNumber || company?.phone },
            { label: ci?.email ?? 'Email', value: company?.email },
            { label: ci?.website ?? 'Website', value: company?.website },
            { label: ci?.employeeCount ?? 'Employees', value: employees != null ? String(employees) : '-' }
          ].map((item, i) => (
            <Box key={i} sx={{ flex: '1 1 30%', minWidth: 150, p: 1.5, bgcolor: '#F8F9FA', border: '1px solid #E8ECF0' }}>
              <Typography sx={{ fontSize: '9px', color: '#5A6C7D', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                {item.label}
              </Typography>
              <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#1B2A4A' }}>
                {item.value || '-'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )

  return (
    <>
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='md' fullWidth scroll='paper'>
      <DialogTitle sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={logoUrl ?? undefined}
            alt={name}
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2,
              bgcolor: 'action.hover',
              '& img': { objectFit: 'cover' }
            }}
          >
            <Building2 size={24} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='h6' fontWeight={700} lineHeight={1.2}>
              {name || (ci?.companyName ?? 'Company Name')}
            </Typography>
            {activity && (
              <Typography variant='caption' color='text.secondary'>
                {activity}
              </Typography>
            )}
          </Box>
          <IconButton onClick={() => setOpen(false)} size='small' sx={{ flexShrink: 0 }}>
            <X size={20} />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent dividers sx={{ py: 3, px: 3 }}>
        {/* ── Section 1: Company Information ── */}
        <Typography variant='subtitle1' fontWeight={600} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Building2 size={20} />
          {ci?.companyInformation ?? 'Company Information'}
        </Typography>

        <Box sx={{ px: 1, py: 2, bgcolor: 'background.paper', borderRadius: 2, mb: 3 }}>
          <Grid container spacing={3}>
            <InfoItem
              icon={<Briefcase size={18} />}
              label={ci?.companyActivity ?? 'Activity'}
              value={activity || '-'}
            />
            <InfoItem
              icon={<FileText size={18} />}
              label={ci?.commercialRegister ?? 'Commercial Register'}
              value={company?.commercialRegister}
            />
            <InfoItem
              icon={<Receipt size={18} />}
              label={ci?.taxNumber ?? 'Tax Number'}
              value={company?.taxNumber}
            />
            <InfoItem
              icon={<FileBadge size={18} />}
              label={ci?.industrialLicense ?? 'Industrial License'}
              value={company?.industrialLicense}
            />
          </Grid>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* ── Section 2: Address ── */}
        <Typography variant='subtitle1' fontWeight={600} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <MapPin size={20} />
          {ci?.companyAddress ?? 'Company Address'}
        </Typography>

        <Box sx={{ px: 1, py: 2, bgcolor: 'background.paper', borderRadius: 2, mb: 3 }}>
          <Grid container spacing={3}>
            <InfoItem
              icon={<MapPin size={18} />}
              label={ci?.companyAddress ?? 'Address'}
              value={address || '-'}
            />
            {!isAr && company?.addressAr && (
              <InfoItem
                icon={<MapPin size={18} />}
                label={ci?.companyAddressAr ?? 'Address (Arabic)'}
                value={company.addressAr}
              />
            )}
            <InfoItem
              icon={<Globe size={18} />}
              label={ci?.city ?? 'City'}
              value={city || '-'}
            />
            <InfoItem
              icon={<Globe size={18} />}
              label={ci?.region ?? 'Region'}
              value={region || '-'}
            />
            <InfoItem
              icon={<Hash size={18} />}
              label={ci?.postalCode ?? 'Postal Code'}
              value={company?.postalCode}
            />
            <InfoItem
              icon={<Map size={18} />}
              label={ci?.mapLocation ?? 'Map Location'}
              value={company?.mapLocation}
            />
          </Grid>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* ── Section 3: Contact ── */}
        <Typography variant='subtitle1' fontWeight={600} sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Mail size={20} />
          {ci?.companyContactInfo ?? 'Contact Information'}
        </Typography>

        <Box sx={{ px: 1, py: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
          <Grid container spacing={3}>
            <InfoItem
              icon={<Phone size={18} />}
              label={ci?.phoneNumber ?? 'Phone'}
              value={company?.phoneNumber || company?.phone}
            />
            <InfoItem
              icon={<Mail size={18} />}
              label={ci?.email ?? 'Email'}
              value={company?.email}
            />
            <InfoItem
              icon={<Globe size={18} />}
              label={ci?.website ?? 'Website'}
              value={company?.website}
            />
            <InfoItem
              icon={<Users size={18} />}
              label={ci?.employeeCount ?? 'Employees'}
              value={employees != null ? String(employees) : '-'}
            />
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <DetailPrintButton
          onClick={handlePrint}
          loading={isPrinting}
          disabled={!company}
          label={dictionary?.shared?.Print ?? 'Print'}
          permission={PERMISSIONS.PRINT.ANY}
        />
        <Button onClick={() => setOpen(false)} color='inherit'>
          {dictionary?.shared?.Close ?? 'Close'}
        </Button>
      </DialogActions>
    </Dialog>

      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

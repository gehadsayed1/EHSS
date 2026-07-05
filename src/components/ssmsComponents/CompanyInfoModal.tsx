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

import { useDictionary } from '@/contexts/DictionaryContext'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import ExportButton from '@/components/shared/ExportButton'
import type { ListExportColumn } from '@/utils/listExcelColumns'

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

  const companyExportColumns: ListExportColumn<CompanyInfo>[] = [
    { key: 'name', label: ci?.companyName ?? 'Company Name', width: 22 },
    { key: 'nameAr', label: ci?.companyNameAr ?? 'Company Name (AR)', width: 22 },
    { key: 'activityName', label: ci?.companyActivity ?? 'Activity', width: 22 },
    { key: 'commercialRegister', label: ci?.commercialRegister ?? 'Commercial Register', width: 18 },
    { key: 'taxNumber', label: ci?.taxNumber ?? 'Tax Number', width: 16 },
    { key: 'industrialLicense', label: ci?.industrialLicense ?? 'Industrial License', width: 18 },
    { key: 'address', label: ci?.companyAddress ?? 'Address', width: 25 },
    { key: 'cityName', label: ci?.city ?? 'City', width: 16 },
    { key: 'regionName', label: ci?.region ?? 'Region', width: 16 },
    { key: 'postalCode', label: ci?.postalCode ?? 'Postal Code', width: 14 },
    { key: 'phone', label: ci?.phoneNumber ?? 'Phone', width: 18 },
    { key: 'email', label: ci?.email ?? 'Email', width: 22 },
    { key: 'website', label: ci?.website ?? 'Website', width: 22 },
    { key: (row) => String(row.totalEmployees ?? row.employeeCount ?? '-'), label: ci?.employeeCount ?? 'Employees', width: 14 }
  ]

  return (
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
        <ExportButton
          fetcher={async () => (company ? [company] : [])}
          columns={companyExportColumns}
          filename='company-info'
          sheetName='Company Info'
          title={name || 'Company Information'}
          rtl={isAr}
        />
        <Button onClick={() => setOpen(false)} color='inherit'>
          {dictionary?.shared?.Close ?? 'Close'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

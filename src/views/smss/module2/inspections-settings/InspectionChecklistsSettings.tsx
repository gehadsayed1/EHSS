'use client'

import { useParams, useRouter } from 'next/navigation'

import { Box, Button, Typography } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

import InspectionChecklistsListTable from './InspectionChecklistsListTable'

export default function InspectionChecklistsSettings() {
  const router = useRouter()
  const params = useParams()
  const lang = (Array.isArray(params?.lang) ? params.lang[0] : params?.lang) || 'en'
  const dictionary = useDictionary()

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant='h5' fontWeight={700} color='text.primary'>
          {dictionary?.['module_2']?.settings?.['inspection-checklists']?.['inspection-checklists-title'] || 'Checklists'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant='outlined'
            color='secondary'
            startIcon={<span className='ri-file-list-3-line' style={{ fontSize: 16 }} />}
            onClick={() => router.push(`/${lang}/inspection-templates`)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
          >
            {dictionary?.['navigation']?.module2_services?.['inspection-templates'] || 'Templates'}
          </Button>
          <Button
            variant='outlined'
            color='secondary'
            startIcon={<span className='ri-list-check-2' style={{ fontSize: 16 }} />}
            onClick={() => router.push(`/${lang}/inspection-types`)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
          >
            {dictionary?.['module_2']?.settings?.['inspection-types']?.['inspection-types-title'] || 'Types'}
          </Button>
        </Box>
      </Box>
      <InspectionChecklistsListTable />
    </Box>
  )
}

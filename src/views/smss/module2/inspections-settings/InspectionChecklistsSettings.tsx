'use client'

import { useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Box, Button, Typography } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import InspectionChecklistsListTable from './InspectionChecklistsListTable'
import type { InspectionChecklistsTableHandle } from './InspectionChecklistsListTable'
import ExportButton from '@/components/shared/ExportButton'
import { inspChecklistExportColumns } from '@/utils/exportColumns'
import { getInspectionChecklists } from '@/services/operations-safety-services/inspections'

export default function InspectionChecklistsSettings() {
  const router = useRouter()
  const params = useParams()
  const lang = (Array.isArray(params?.lang) ? params.lang[0] : params?.lang) || 'en'
  const dictionary = useDictionary()
  const tableRef = useRef<InspectionChecklistsTableHandle>(null)

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700} color='text.primary'>
            {dictionary?.['module_2']?.settings?.['inspection-checklists']?.['inspection-checklists-title'] || 'Checklists'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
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
          <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => tableRef.current?.openAddForm()}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '12px',
                height: 40,
                px: 2.5,
                background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
                '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)' }
              }}
            >
              {dictionary['module_2'].settings['inspection-checklists']['add-new-inspection-checklist']}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getInspectionChecklists({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={inspChecklistExportColumns}
            filename="Inspection_Checklists"
            sheetName="Checklists"
            title="Inspection Checklists"
            langValue={lang}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>
      <InspectionChecklistsListTable ref={tableRef} />
    </Box>
  )
}

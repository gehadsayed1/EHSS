import React from 'react'

import { fetchAuditTemplates } from '@/server/queries/auditQueries'
import AuditTemplatesListTable from '@/views/smss/module2/audits/AuditTemplatesListTable'

interface PageProps {
  searchParams: Promise<{
    Page?: string
    PageSize?: string
    SearchTerm?: string
  }>
}

const AuditTemplatesPage = async ({ searchParams }: PageProps) => {
  const resolvedSearchParams = await searchParams
  const page = resolvedSearchParams.Page ? parseInt(resolvedSearchParams.Page) - 1 : 0
  const pageSize = resolvedSearchParams.PageSize ? parseInt(resolvedSearchParams.PageSize) : 10

  const initialData = await fetchAuditTemplates({
    Page: page,
    PageSize: pageSize,
    SearchTerm: resolvedSearchParams.SearchTerm || ''
  })

  return (
    <div className='p-6'>
      <AuditTemplatesListTable initialData={initialData} />
    </div>
  )
}

export default AuditTemplatesPage

import React from 'react'

import { fetchAuditTemplates } from '@/server/queries/auditQueries'
import AuditTemplatesListTable from '@/views/smss/module2/audits/AuditTemplatesListTable'

interface PageProps {
  searchParams: {
    Page?: string
    PageSize?: string
    SearchTerm?: string
  }
}

const AuditTemplatesPage = async ({ searchParams }: PageProps) => {
  const page = searchParams.Page ? parseInt(searchParams.Page) - 1 : 0
  const pageSize = searchParams.PageSize ? parseInt(searchParams.PageSize) : 10

  const initialData = await fetchAuditTemplates({
    Page: page,
    PageSize: pageSize,
    SearchTerm: searchParams.SearchTerm || ''
  })

  return (
    <div className='p-6'>
      <AuditTemplatesListTable initialData={initialData} />
    </div>
  )
}

export default AuditTemplatesPage

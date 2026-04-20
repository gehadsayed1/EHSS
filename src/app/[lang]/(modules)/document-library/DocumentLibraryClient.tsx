'use client'

import dynamic from 'next/dynamic'

const DocumentLibrary = dynamic(() => import('@/views/smss/documentLibrary/DocumentLibrary'), { ssr: false })

const DocumentLibraryClient = ({ canManage }: { canManage?: boolean }) => {
  return <DocumentLibrary canManage={canManage} />
}

export default DocumentLibraryClient

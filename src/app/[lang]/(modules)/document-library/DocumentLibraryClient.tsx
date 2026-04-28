'use client'

import dynamic from 'next/dynamic'

const DocumentLibrary = dynamic(() => import('@/views/smss/documentLibrary/DocumentLibrary'), { ssr: false })

const DocumentLibraryClient = () => {
  return <DocumentLibrary />
}

export default DocumentLibraryClient

'use client'

import React from 'react'
import { useParams } from 'next/navigation'

const AuditDetailsPage = () => {
  const { id } = useParams()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Audit Details: {id}
      </h1>
      <p className="text-gray-600">
        Audit execution and findings management will be implemented here.
      </p>
    </div>
  )
}

export default AuditDetailsPage

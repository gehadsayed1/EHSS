'use client'

import React from 'react'

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AuditDetails from '@/views/smss/module2/audits/AuditDetails'

const AuditDetailsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.AUDITS.VIEW}>
      <AuditDetails />
    </RouteGuard>
  )
}

export default AuditDetailsPage

'use client'

import React from 'react'

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AuditDetails from '@/views/smss/module2/audits/AuditDetails'

const AuditDetailsPage = () => {
  return (
    <RouteGuard permission={[PERMISSIONS.AUDITS.VIEW, PERMISSIONS.AUDITS.CREATE, PERMISSIONS.AUDITS.EDIT, PERMISSIONS.AUDITS.APPROVE, PERMISSIONS.AUDITS.CLOSE]}>
      <AuditDetails />
    </RouteGuard>
  )
}

export default AuditDetailsPage

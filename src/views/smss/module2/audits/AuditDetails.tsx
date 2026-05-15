'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Box, Typography, Container, CircularProgress, Alert } from '@mui/material'
import { getAuditById, getAuditFindingsPaged } from '@/services/operations-safety-services/audits'
import type { AuditDataType, AuditFinding } from '@/services/operations-safety-services/audits/types'
import { AuditDetailProvider } from './AuditDetailContext'
import AuditDetailsHeader from './components/AuditDetailsHeader'
import AuditDetailsContent from './components/AuditDetailsContent'

const AuditDetails = () => {
  const { id, lang } = useParams()
  const isAr = lang === 'ar'
  
  const [audit, setAudit] = useState<AuditDataType | null>(null)
  const [findings, setFindings] = useState<AuditFinding[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAuditData = useCallback(async () => {
    if (!id) return
    
    setLoading(true)
    setError(null)
    
    try {
      const auditData = await getAuditById(id as string)
      setAudit(auditData)
      
      // Fetch findings for this audit
      // The API might expect auditId in params
      const findingsData = await getAuditFindingsPaged({ auditId: id, PageSize: 100 })
      setFindings(findingsData.items as any)
    } catch (err: any) {
      console.error('Error fetching audit details:', err)
      setError(isAr ? 'حدث خطأ أثناء تحميل بيانات المراجعة' : 'Error loading audit data')
    } finally {
      setLoading(false)
    }
  }, [id, isAr])

  useEffect(() => {
    fetchAuditData()
  }, [fetchAuditData])

  if (loading && !audit) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={48} thickness={4} />
      </Box>
    )
  }

  if (error && !audit) {
    return (
      <Container maxWidth='lg' sx={{ mt: 10 }}>
        <Alert severity='error' variant='filled' sx={{ borderRadius: '12px' }}>
          {error}
        </Alert>
      </Container>
    )
  }

  if (!audit) return null

  return (
    <AuditDetailProvider
      audit={audit}
      findings={findings}
      loading={loading}
      error={error}
      refreshAudit={fetchAuditData}
      refreshFindings={fetchAuditData} // In this case they are fetched together
    >
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <AuditDetailsHeader audit={audit} langValue={lang as string} />
        <AuditDetailsContent />
      </Box>
    </AuditDetailProvider>
  )
}

export default AuditDetails

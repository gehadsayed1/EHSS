'use client'

import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams } from 'next/navigation'
import { Box, CircularProgress, Alert, Container } from '@mui/material'
import {
  getAuditById,
  getAuditFindingsMerged,
  getAuditTemplateById
} from '@/services/operations-safety-services/audits'
import {
  extractTemplateFindingsFromAudit,
  mergeTemplateFindingLists
} from '@/services/operations-safety-services/audits/normalizeAuditFindings'
import type { AuditDataType, AuditFinding, TemplateFindingItemModel } from '@/services/operations-safety-services/audits/types'
import { AuditDetailProvider } from './AuditDetailContext'
import AuditDetailsHeader from './components/AuditDetailsHeader'
import AuditDetailsContent from './components/AuditDetailsContent'

async function resolveTemplateFindings(auditData: AuditDataType): Promise<TemplateFindingItemModel[]> {
  const fromAudit = extractTemplateFindingsFromAudit(auditData.findings)

  if (fromAudit.length) return fromAudit

  if (!auditData.templateId) return []

  try {
    const template = await getAuditTemplateById(auditData.templateId)
    return template.findings || []
  } catch {
    return []
  }
}

const AuditDetails = () => {
  const { id, lang } = useParams()
  const isAr = lang === 'ar'

  const [audit, setAudit] = useState<AuditDataType | null>(null)
  const [findings, setFindings] = useState<AuditFinding[]>([])
  const [templateFindings, setTemplateFindings] = useState<TemplateFindingItemModel[]>([])
  const [loading, setLoading] = useState(true)
  const [findingsLoading, setFindingsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadFindings = useCallback(async () => {
    if (!id || !audit) return

    setFindingsLoading(true)

    try {
      const templates = mergeTemplateFindingLists(
        templateFindings,
        extractTemplateFindingsFromAudit(audit.findings)
      )
      const merged = await getAuditFindingsMerged(id as string, templates)
      setFindings(merged)
    } catch (err) {
      console.error('Error fetching audit findings:', err)
    } finally {
      setFindingsLoading(false)
    }
  }, [id, audit, templateFindings])

  const fetchAuditData = useCallback(async () => {
    if (!id) return

    setLoading(true)
    setError(null)

    try {
      const auditData = await getAuditById(id as string)
      const templates = await resolveTemplateFindings(auditData)

      setAudit(auditData)
      setTemplateFindings(templates)

      const merged = await getAuditFindingsMerged(id as string, templates)
      setFindings(merged)
    } catch (err) {
      console.error('Error fetching audit details:', err)
      setError(isAr ? 'حدث خطأ أثناء تحميل بيانات المراجعة' : 'Error loading audit data')
    } finally {
      setLoading(false)
    }
  }, [id, isAr])

  useEffect(() => {
    fetchAuditData()
  }, [fetchAuditData])

  const templateFindingsForAdd = useMemo(
    () => mergeTemplateFindingLists(templateFindings, extractTemplateFindingsFromAudit(audit?.findings)),
    [templateFindings, audit?.findings]
  )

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
      templateFindings={templateFindingsForAdd}
      loading={loading || findingsLoading}
      error={error}
      refreshAudit={fetchAuditData}
      refreshFindings={() => loadFindings()}
    >
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <AuditDetailsHeader audit={audit} langValue={lang as string} />
        <AuditDetailsContent />
      </Box>
    </AuditDetailProvider>
  )
}

export default AuditDetails

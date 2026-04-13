import { useState, useCallback, useEffect, useRef } from 'react'

import type { SafetyPolicy, SafetyPolicyParams } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

const DEFAULT_META = {
  totalCount: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0
}

const MOCK_SAFETY_POLICIES: SafetyPolicy[] = [
  {
    policyNumber: 'POL-SAF-2026-001',
    version: '1.0.0',
    effectiveDate: '2026-01-01T08:00:00Z',
    reviewDate: '2027-01-01T08:00:00Z',
    ownerDepartmentId: 'إدارة السلامة والصحة المهنية',
    introductionAr: 'سياسة السلامة العامة تهدف إلى حماية جميع العاملين والزوار داخل المنشأة.',
    introduction: 'General safety policy aimed at protecting all employees and visitors.',
    visionAr: 'بيئة عمل خالية من الحوادث والإصابات.',
    vision: 'Accident and injury-free work environment.',
    objectivesAr: 'تقليل معدل الحوادث بنسبة 50% خلال العام الأول.',
    objectives: 'Reduce accident rate by 50% during the first year.',
    valuesAr: 'الشفافية، الوقاية، المسؤولية الجماعية.',
    values: 'Transparency, Prevention, Collective Responsibility.',
    managementCommitmentsAr: 'تلتزم الإدارة العليا بتوفير كافة الموارد اللازمة لتطبيق معايير السلامة.',
    approvals: [],
    pdfUrl: 'https://example.com/policies/saf-001.pdf'
  },
  {
    policyNumber: 'POL-SAF-2026-002',
    version: '2.1.0',
    effectiveDate: '2026-02-15T10:00:00Z',
    reviewDate: '2026-08-15T10:00:00Z',
    ownerDepartmentId: 'إدارة العمليات',
    introductionAr: 'سياسة التعامل مع المواد الخطرة وإجراءات التخزين الآمن.',
    introduction: 'Hazardous materials handling and safe storage procedures.',
    visionAr: 'صفر حوادث تسرب كيميائي.',
    vision: 'Zero chemical spill incidents.',
    objectivesAr: 'تدريب 100% من الموظفين الميدانيين على خطط الطوارئ.',
    objectives: 'Train 100% of field employees on emergency plans.',
    valuesAr: 'الدقة، الانضباط، الاستجابة السريعة.',
    values: 'Precision, Discipline, Rapid Response.',
    managementCommitmentsAr: 'توفير أدوات الوقاية الشخصية (PPE) بأعلى جودة.',
    approvals: [],
    pdfUrl: 'https://example.com/policies/saf-002.pdf'
  },
  {
    policyNumber: 'POL-SAF-2026-003',
    version: '1.2.0',
    effectiveDate: '2026-03-20T09:00:00Z',
    reviewDate: '2027-03-20T09:00:00Z',
    ownerDepartmentId: 'قسم الموارد البشرية',
    introductionAr: 'سياسة السلامة المكتبية وتصميم بيئة العمل المريحة.',
    introduction: 'Office safety and ergonomic workplace design policy.',
    visionAr: 'تعزيز رفاهية الموظفين وتقليل الإجهاد البدني.',
    vision: 'Enhancing employee wellbeing and reducing physical strain.',
    objectivesAr: 'تجهيز المكاتب بمعايير هندسية تمنع إصابات الظهر والرقبة.',
    objectives: 'Equipping offices with standards that prevent back and neck injuries.',
    valuesAr: 'الراحة، الصحة المستدامة.',
    values: 'Comfort, Sustainable Health.',
    managementCommitmentsAr: 'إجراء فحوصات دورية لبيئة العمل المكتبية.',
    approvals: [],
    pdfUrl: 'https://example.com/policies/saf-003.pdf'
  }
]

export const useSafetyPolicy = (initialParams: SafetyPolicyParams) => {
  const [data, setData] = useState<SafetyPolicy[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useState<SafetyPolicyParams>(initialParams)
  const [meta, setMeta] = useState(DEFAULT_META)

  const abortRef = useRef<AbortController | null>(null)

  const fetchPolicies = useCallback(async (fetchParams: SafetyPolicyParams) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const response = await safetyPolicyService.getPagedPolicies(fetchParams)

      const { data: items, totalCount, page, pageSize, totalPages } = response.data

      setData(items || [])
      setMeta({
        totalCount: totalCount || 0,
        page: page || fetchParams.Page || 1,
        pageSize: pageSize || fetchParams.PageSize || 10,
        totalPages: totalPages || 0
      })

      if (!items) {
        setData(MOCK_SAFETY_POLICIES)
        setMeta({ totalCount: 3, page: 1, pageSize: 10, totalPages: 1 })
      }
    } catch (err: any) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setError(err.message || 'Failed to fetch safety policies')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPolicies(params)

    return () => {
      abortRef.current?.abort()
    }
  }, [params, fetchPolicies])

  const updateParams = useCallback((updates: Partial<SafetyPolicyParams>) => {
    setParams(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    data,
    loading,
    error,
    meta,
    params,
    updateParams,
    refetch: () => fetchPolicies(params)
  }
}

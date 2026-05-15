import React, { useMemo } from 'react'

import {
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
  CheckCircle
} from 'lucide-react'

import type { InspectionDataType } from '@/services/operations-safety-services/inspections'
import ActivityTimeline, { type TimelineEvent } from '@/components/workflow/ActivityTimeline'

interface InspectionTimelineProps {
  data: InspectionDataType
  isAr: boolean
  t: any
}

const InspectionTimeline: React.FC<InspectionTimelineProps> = ({
  data,
  isAr,
  t
}) => {
  const events = useMemo<TimelineEvent[]>(() => [
    {
      key: 'created',
      icon: FileText,
      color: 'primary',
      title: t?.detail?.timeline?.created || 'Inspection Created',
      timestamp: data?.createdAt,
      condition: !!data?.createdAt,
      content: {
        description: isAr
          ? `تم إنشاء التفتيش ${data?.inspectionNumber || 'N/A'} بواسطة ${data?.inspectorName || 'N/A'}`
          : `Inspection ${data?.inspectionNumber || 'N/A'} created by ${data?.inspectorName || 'N/A'}`,
        user: {
          name: data?.inspectorName || 'Inspector',
          role: t?.detail?.timeline?.inspector || 'Inspector',
          avatar: data?.inspectorName?.charAt(0) || 'I'
        }
      }
    },
    {
      key: 'started',
      icon: PlayCircle,
      color: 'success',
      title: t?.detail?.timeline?.executionStarted || 'Execution Started',
      timestamp: data?.startTime,
      condition: !!data?.startTime,
      content: {
        description: isAr
          ? 'تم بدء تنفيذ التفتيش وجمع البيانات'
          : 'Inspection execution started and data collection began',
        stats: {
          icon: Activity,
          value: data?.results?.length || 0,
          label: t?.detail?.execution?.itemsInspected || 'items inspected'
        }
      }
    },
    {
      key: 'completed',
      icon: CheckCircle2,
      color: 'info',
      title: t?.detail?.timeline?.executionCompleted || 'Execution Completed',
      timestamp: data?.endTime,
      condition: !!data?.endTime,
      content: {
        description: isAr
          ? 'تم اكتمال تنفيذ التفتيش بنجاح'
          : 'Inspection execution completed successfully',
        stats: {
          icon: CheckCircle,
          value: `${data?.results?.filter(r => r.isCompliant === true).length || 0} / ${data?.results?.filter(r => r.isCompliant === false).length || 0}`,
          label: `${t?.detail?.execution?.compliant || 'Compliant'} / ${t?.detail?.execution?.nonCompliant || 'Non-Compliant'}`
        }
      }
    },
    {
      key: 'findings',
      icon: AlertTriangle,
      color: 'warning',
      title: t?.detail?.timeline?.findingsIdentified || 'Findings Identified',
      timestamp: data?.findings?.[0]?.createdAt,
      condition: !!(data?.findings && data.findings.length > 0),
      content: {
        description: isAr
          ? `تم اكتشاف ${data.findings.length} مخالفة تتطلب إجراءات تصحيحية`
          : `${data.findings.length} findings identified requiring corrective actions`,
        stats: {
          icon: AlertTriangle,
          value: `${data.findings.filter(f => f.correctiveStatusName === 'Open').length || 0} / ${data.findings.filter(f => f.correctiveStatusName === 'Closed').length || 0}`,
          label: `${t?.detail?.timeline?.open || 'Open'} / ${t?.detail?.timeline?.closed || 'Closed'}`
        }
      }
    }
  ], [data, isAr, t])

  return (
    <ActivityTimeline
      events={events}
      title={t?.detail?.timeline?.title || 'Inspection Timeline'}
      description={t?.detail?.timeline?.description || 'Track all actions performed on this inspection with dates and signatures.'}
      emptyTitle={t?.detail?.timeline?.noActivity || 'No activity yet'}
      emptyDescription={t?.detail?.timeline?.noActivityDescription || 'Inspection activity timeline will appear here'}
      isAr={isAr}
    />
  )
}

export default InspectionTimeline

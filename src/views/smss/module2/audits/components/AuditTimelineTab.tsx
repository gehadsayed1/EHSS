'use client'

import React, { useMemo } from 'react'
import { useParams } from 'next/navigation'
import { FileText, PlayCircle, CheckCircle2, ShieldCheck, User } from 'lucide-react'
import ActivityTimeline, { type TimelineEvent } from '@/components/workflow/ActivityTimeline'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useAuditDetail } from '../AuditDetailContext'
import { isAuditStatus } from '../utils/auditStatus'

const AuditTimelineTab = () => {
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { audit } = useAuditDetail()
  const t = useAuditTranslations()
  const rf = (t as { runtimeFindings?: Record<string, string> })?.runtimeFindings || {}

  const events = useMemo<TimelineEvent[]>(() => {
    if (!audit) return []

    const timeline: TimelineEvent[] = [
      {
        key: 'created',
        icon: FileText,
        color: 'primary',
        title: isAr ? 'تم إنشاء المراجعة' : 'Audit Created',
        timestamp: audit.createdAt,
        condition: !!audit.createdAt,
        content: {
          description: isAr 
            ? `تم إنشاء المراجعة ${audit.auditNumber} في النظام.`
            : `Audit ${audit.auditNumber} was created in the system.`,
          user: {
            name: isAr ? 'النظام' : 'System',
            role: isAr ? 'تلقائي' : 'Automated'
          }
        }
      }
    ]

    if (isAuditStatus(audit.status, audit.statusName, 'in progress', 'completed', 'closed', 'signed')) {
      timeline.push({
        key: 'started',
        icon: PlayCircle,
        color: 'warning',
        title: isAr ? 'بدء المراجعة' : 'Audit Started',
        timestamp: audit.auditDate, // Assuming start date is auditDate if in progress
        condition: true,
        content: {
          description: isAr 
            ? 'بدأ الفريق في تنفيذ المراجعة الميدانية.'
            : 'The team started the on-site audit execution.',
          stats: {
            icon: User,
            value: audit.auditors?.length || 0,
            label: isAr ? 'مراجعين مشاركين' : 'auditors involved'
          }
        }
      })
    }

    if (isAuditStatus(audit.status, audit.statusName, 'completed', 'closed', 'signed')) {
      timeline.push({
        key: 'completed',
        icon: CheckCircle2,
        color: 'success',
        title: isAr ? 'اكتمال المراجعة' : 'Audit Completed',
        timestamp: audit.auditDate, // Placeholder for actual completion date
        condition: true,
        content: {
          description: isAr 
            ? 'تم الانتهاء من جميع بنود المراجعة وإعداد التقرير النهائي.'
            : 'All audit items have been completed and the final report prepared.',
          stats: {
            icon: ShieldCheck,
            value: audit.findings?.length || 0,
            label: rf.timelineRecorded || (isAr ? 'ملاحظات تنفيذ مسجّلة' : 'runtime findings recorded')
          }
        }
      })
    }

    // Sort events by timestamp descending (newest first)
    return timeline.sort((a, b) => {
      const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0
      const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0
      return dateB - dateA
    })
  }, [audit, isAr])

  return (
    <ActivityTimeline
      events={events}
      title={isAr ? 'سجل النشاط' : 'Activity Timeline'}
      description={isAr ? 'تتبع جميع الإجراءات التي تمت على هذه المراجعة' : 'Track all actions performed on this audit'}
      isAr={isAr}
    />
  )
}

export default AuditTimelineTab

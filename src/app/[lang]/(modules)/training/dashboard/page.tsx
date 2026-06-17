// Component Imports
import { redirect } from 'next/navigation'

import TrainingDashboard from '@/views/apps/training/dashboard'

// Data Imports
import { getTrainingStatistics, type TrainingStatisticsUI } from '@/services/trainingService'

// Util Imports
import { getDictionary } from '@/utils/getDictionary'
import { i18n } from '@/configs/i18n'

// Type Imports
import type { Locale } from '@/configs/i18n'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const TrainingDashboardPage = async (props: { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  await checkPagePermission(PERMISSIONS.TRAINING_PROGRAMS.VIEW)
  
  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale
  
  try {
    // Fetch data and dictionary
    const [statistics, dictionary] = await Promise.all([
      getTrainingStatistics(),
      getDictionary(lang)
    ])

    // Transform API data to match UI component structure
    const transformedData: TrainingStatisticsUI = {
      totalPrograms: statistics.totalPrograms,
      activePrograms: statistics.activePrograms,
      totalSessions: statistics.totalSessions,
      attendanceRate: statistics.attendanceRate,
      totalCertificates: statistics.totalCertificates,
      expiringCertificates: statistics.expiringCertificates,
      sessionsStatus: {
        completed: statistics.completedSessions,
        inProgress: statistics.inProgressSessions,
        scheduled: statistics.plannedSessions,
        cancelled: 0
      },
      programsByCategory: Object.entries(statistics.programsByCategory || {}).map(([category, count]) => ({
        category,
        count
      })),
      certificatesByProgram: Object.entries(statistics.certificatesByProgram || {}).map(([programName, count]) => ({
        programName,
        count
      })),
      attendance: {
        present: statistics.presentCount,
        absent: statistics.absentCount
      },
      ratings: {
        trainerRating: statistics.averageTrainerRating,
        contentRating: statistics.averageContentRating,
        satisfaction: statistics.averageSatisfaction
      }
    }

    return <TrainingDashboard statistics={transformedData} dictionary={dictionary} />
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      redirect(`/${lang}/unauthorized`)
    }
    
    console.error('Training dashboard error:', error)
    throw error
  }
}

export default TrainingDashboardPage

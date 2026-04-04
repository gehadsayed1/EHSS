// Component Imports
import TrainingDashboard from '@views/apps/training/dashboard'
import { redirect } from 'next/navigation'

// Data Imports
import { getTrainingStatistics, type TrainingStatisticsUI } from '@/services/trainingService'

// Util Imports
import { getDictionary } from '@/utils/getDictionary'
import { i18n } from '@/configs/i18n'

// Type Imports
import type { Locale } from '@/configs/i18n'
import type { ChildrenType } from '@/@core/types'

const TrainingDashboardApp = async (props: ChildrenType & { params: Promise<{ lang: string }> }) => {
  const params = await props.params
  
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
        cancelled: 0 // API doesn't provide cancelled count
      },
      programsByCategory: Object.entries(statistics.programsByCategory).map(([category, count]) => ({
        category,
        count
      })),
      certificatesByProgram: Object.entries(statistics.certificatesByProgram).map(([programName, count]) => ({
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
    // If unauthorized, redirect to unauthorized page
    if (error.message === 'UNAUTHORIZED') {
      redirect(`/${lang}/unauthorized`)
    }
    
    // For other errors, you could redirect to an error page or show a message
    console.error('Training dashboard error:', error)
    throw error
  }
}

export default TrainingDashboardApp

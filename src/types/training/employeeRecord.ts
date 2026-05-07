import type { TrainingCertificate } from '@/services/training/certificates'
import type { TrainingAttendance } from '@/types/training/attendance'

/** GET /Training/employees/{id}/record */
export interface EmployeeTrainingRecord {
  employeeId: string
  employeeName?: string
  totalTrainingHours?: number
  totalCertificates?: number
  certificates?: TrainingCertificate[]
  attendances?: TrainingAttendance[]
  /** Category name → count */
  trainingByCategory?: Record<string, number>
}

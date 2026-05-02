export interface TrainingEvaluation {
  id: string
  sessionId: string
  trainerPerformance?: string
  contentQuality?: string
  overallSatisfaction?: string
  notes?: string
}

export interface CreateEvaluationRequest {
  sessionId: string
  trainerPerformance: string
  contentQuality: string
  overallSatisfaction: string
  notes?: string
}

export interface BaseEventContract {
  onSuccess?: () => void
  onError?: (error: Error) => void
}

export interface PermitFormEvents extends BaseEventContract {
  onSuccess?: () => void
}

export interface WorkerAcknowledgeEvents extends BaseEventContract {
  onSuccess?: () => void
}

export interface WorkerCompleteEvents extends BaseEventContract {
  onSuccess?: () => void
}

export interface ClosePermitEvents extends BaseEventContract {
  onSuccess?: () => void
}

export interface GasReadingFormEvents extends BaseEventContract {
  onSuccess?: () => void
}

export interface RiskTableTranslations {
  title: string;
  filters: string;
  search: string;
  addNew: string;
  export: string;
  noRisks: string;
  columns: {
    riskNumber: string;
    title: string;
    description: string;
    hazardIcon: string;
    location: string;
    department: string;
    activity: string;
    chemical: string;
    riskOwner: string;
    responsibleParty: string;
    status: string;
    dueDate: string;
    implemented: string;
    closed: string;
    createdBy: string;
    created: string;
    action: string;
  };
  actions: {
    view: string;
    edit: string;
    delete: string;
    download: string;
    export: string;
  };
  filter: {
    status: string;
    department: string;
    allStatuses: string;
    allDepartments: string;
  };
}

export interface Dictionary {
  risk?: {
    table?: RiskTableTranslations;
  };
}

// Risk Management Core Interfaces
export interface Risk {
  id: string;
  title: string;
  description: string;
  hazardIcon?: string;
  location: string;
  department: string;
  activity: string;
  chemical?: string;
  riskOwner: string;
  responsibleParty: string;
  status: import('./enums').RiskStatus;
  dueDate?: Date;
  implemented?: Date;
  closed?: Date;
  createdBy: string;
  created: Date;
  updated: Date;
  likelihoodLevel: import('./enums').LikelihoodLevel;
  severityLevel: import('./enums').SeverityLevel;
  riskLevel: import('./enums').RiskLevel;
  acceptanceDecision: import('./enums').AcceptanceDecision;
  verificationStatus: import('./enums').VerificationStatus;
}

export interface Hazard {
  id: string;
  title: string;
  description: string;
  location: string;
  department: string;
  status: import('./enums').HazardStatus;
  detectedBy: string;
  detectedDate: Date;
  assignedTo?: string;
  resolvedDate?: Date;
  createdBy: string;
  created: Date;
  updated: Date;
}

export interface RiskControl {
  id: string;
  riskId: string;
  title: string;
  description: string;
  controlType: import('./enums').ControlType;
  effectivenessResult: import('./enums').EffectivenessResult;
  implementationDate?: Date;
  verificationDate?: Date;
  assignedTo: string;
  createdBy: string;
  created: Date;
  updated: Date;
}

export interface JSATask {
  id: string;
  title: string;
  description: string;
  activity: string;
  location: string;
  department: string;
  status: import('./enums').JSATaskStatus;
  approvedBy?: string;
  approvedDate?: Date;
  expiryDate?: Date;
  createdBy: string;
  created: Date;
  updated: Date;
  steps: JSATaskStep[];
}

export interface JSATaskStep {
  id: string;
  taskId: string;
  sequence: number;
  description: string;
  hazards: string[];
  controls: string[];
  likelihoodLevel: import('./enums').LikelihoodLevel;
  severityLevel: import('./enums').SeverityLevel;
  riskLevel: import('./enums').RiskLevel;
}

export interface RiskReview {
  id: string;
  riskId: string;
  reviewDate: Date;
  reviewer: string;
  status: import('./enums').ReviewStatus;
  findings: string;
  recommendations: string;
  nextReviewDate?: Date;
  createdBy: string;
  created: Date;
  updated: Date;
}

// Form Types
export interface RiskFormData {
  title: string;
  description: string;
  location: string;
  department: string;
  activity: string;
  chemical?: string;
  riskOwner: string;
  responsibleParty: string;
  likelihoodLevel: import('./enums').LikelihoodLevel;
  severityLevel: import('./enums').SeverityLevel;
  acceptanceDecision: import('./enums').AcceptanceDecision;
}

export interface HazardFormData {
  title: string;
  description: string;
  location: string;
  department: string;
  assignedTo?: string;
}

export interface ControlFormData {
  riskId: string;
  title: string;
  description: string;
  controlType: import('./enums').ControlType;
  assignedTo: string;
}

export interface JSATaskFormData {
  title: string;
  description: string;
  activity: string;
  location: string;
  department: string;
  expiryDate?: Date;
}

// Filter and Search Types
export interface RiskFilters {
  status?: import('./enums').RiskStatus[];
  department?: string[];
  riskLevel?: import('./enums').RiskLevel[];
  riskOwner?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface HazardFilters {
  status?: import('./enums').HazardStatus[];
  department?: string[];
  assignedTo?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// API Response Types
export interface RiskListResponse {
  risks: Risk[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface HazardListResponse {
  hazards: Hazard[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface ControlListResponse {
  controls: RiskControl[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface JSATaskListResponse {
  tasks: JSATask[];
  totalCount: number;
  page: number;
  pageSize: number;
}

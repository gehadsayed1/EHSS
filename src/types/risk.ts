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
    responsibleDepartment?: string;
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
    label: string;
    searchLabel: string;
    clearAll: string;
    status: string;
    department: string;
    allStatuses: string;
    allDepartments: string;
  };
}

export interface ControlsTranslations {
  list?: {
    allTypes?: string;
    allUsers?: string;
    allDepartments?: string;
    controlTypeFilter?: string;
    verificationFilter?: string;
    responsibleUserFilter?: string;
    responsibleDepartmentFilter?: string;
    [key: string]: string | undefined;
  };
  columns?: {
    [key: string]: string | undefined;
  };
  verification?: {
    all?: string;
    verified?: string;
    notVerified?: string;
    inProgress?: string;
    noMethod?: string;
    startVerification?: string;
    markVerified?: string;
    updateFailed?: string;
    [key: string]: string | undefined;
  };
  snackbar?: {
    deleted?: string;
    [key: string]: string | undefined;
  };
  [key: string]: any;
}

export interface CommonTranslations {
  refresh?: string;
  edit?: string;
  delete?: string;
  [key: string]: string | undefined;
}

export interface EnumTranslations {
  verificationStatus?: {
    '0'?: string;
    '1'?: string;
    '2'?: string;
    [key: string]: string | undefined;
  };
  [key: string]: any;
}

export interface Dictionary {
  risk?: {
    table?: RiskTableTranslations;
  };
  controls?: ControlsTranslations;
  common?: CommonTranslations;
  enums?: EnumTranslations;
  [key: string]: any;
}

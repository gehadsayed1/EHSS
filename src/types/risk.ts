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

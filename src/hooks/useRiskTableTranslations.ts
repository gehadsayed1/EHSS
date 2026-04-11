import { useDictionary } from '@/contexts/DictionaryContext';
import { RiskTableTranslations, Dictionary } from '@/types/risk';

const defaultRiskTableTranslations: RiskTableTranslations = {
  title: 'Risk List',
  filters: 'Filters',
  search: 'Search Risk',
  addNew: 'Add New Risk',
  export: 'Export',
  noRisks: 'No risks available',
  columns: {
    riskNumber: 'Risk Number',
    title: 'Title',
    description: 'Description',
    hazardIcon: 'Hazard Icon',
    location: 'Location',
    department: 'Department',
    activity: 'Activity',
    chemical: 'Chemical',
    riskOwner: 'Risk Owner',
    responsibleParty: 'Responsible Party',
    responsibleDepartment: 'Responsible Department',
    status: 'Status',
    dueDate: 'Due Date',
    implemented: 'Implemented',
    closed: 'Closed',
    createdBy: 'Created By',
    created: 'Created',
    action: 'Action'
  },
  actions: {
    view: 'View',
    edit: 'Edit',
    delete: 'Delete',
    download: 'Download',
    export: 'Export'
  },
  filter: {
    status: 'Filter by Status',
    department: 'Filter by Department',
    allStatuses: 'All Statuses',
    allDepartments: 'All Departments'
  }
};

export const useRiskTableTranslations = (): RiskTableTranslations => {
  const dictionary = useDictionary() as unknown as Dictionary;
  
  const translations = dictionary?.risk?.table;
  
  if (!translations) {
    console.warn('Risk table translations missing, using defaults');
    return defaultRiskTableTranslations;
  }
  
  // Ensure responsibleDepartment is present by merging with defaults
  const mergedTranslations = {
    ...defaultRiskTableTranslations,
    ...translations,
    columns: {
      ...defaultRiskTableTranslations.columns,
      ...translations?.columns
    }
  };
  
  // Optional: Validate required keys exist
  const requiredKeys: (keyof RiskTableTranslations)[] = ['filters', 'search', 'addNew', 'export', 'noRisks'];
  const missingKeys = requiredKeys.filter(key => !mergedTranslations[key]);
  
  if (missingKeys.length > 0) {
    console.warn(`Missing translations: ${missingKeys.join(', ')}`);
    return mergedTranslations;
  }
  
  return mergedTranslations;
};

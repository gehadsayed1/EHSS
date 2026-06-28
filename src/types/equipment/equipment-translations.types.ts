/**
 * Strict TypeScript contract for the equipmentModule translation namespace.
 * Mirrors the structure in en.json / ar.json → equipmentModule.
 *
 * Rules:
 *   - All keys are required strings (no optional fields)
 *   - This type is the single source of truth for the JSON shape
 */

export interface EquipmentTranslations {
  common: {
    loading: string
    saving: string
    deleting: string
    cancel: string
    save: string
    delete: string
    edit: string
    add: string
    view: string
    refresh: string
    noResults: string
    unexpectedError: string
    active: string
    inactive: string
    rowsPerPage: string
    of: string
    yes: string
    no: string
    complete: string
    completed: string
    pending: string
    overdue: string
    actions: string
    createdAt: string
    status: string
    name: string
    description: string
  }

  list: {
    title: string
    subtitle: string
    newEquipment: string
    empty: {
      noResults: string
      noResultsHint: string
      noEquipment: string
      noEquipmentHint: string
      createFirst: string
    }
    snackbar: {
      createSuccess: string
      updateSuccess: string
      deleteSuccess: string
      deleteFailed: string
      error: string
    }
  }

  table: {
    columns: {
      equipmentNumber: string
      name: string
      type: string
      department: string
      location: string
      status: string
      warranty: string
      nextPpm: string
      nextCalibration: string
      actions: string
    }
    empty: string
  }

  filter: {
    label: string
    clearAll: string
    search: string
    searchPlaceholder: string
    status: string
    allStatuses: string
    type: string
    allTypes: string
    chips: {
      search: string
      status: string
      type: string
    }
  }

  status: {
    ready: string
    needsMaintenance: string
    outOfService: string
    all: string
  }

  form: {
    createTitle: string
    editTitle: string
    createSubtitle: string
    editSubtitle: string
    sections: {
      identityTitle: string
      identitySubtitle: string
      classificationTitle: string
      classificationSubtitle: string
      locationTitle: string
      locationSubtitle: string
      maintenanceTitle: string
      maintenanceSubtitle: string
    }
    fields: {
      nameEn: string
      nameAr: string
      equipmentType: string
      department: string
      locationEn: string
      locationAr: string
      manufacturer: string
      model: string
      serialNumber: string
      inServiceDate: string
      isUnderWarranty: string
      notesEn: string
      notesAr: string
    }
    actions: {
      create: string
      creating: string
      update: string
      updating: string
      cancel: string
    }
    errors: {
      createFailed: string
      updateFailed: string
      unexpectedError: string
    }
  }

  detail: {
    tabs: {
      overview: string
      inspections: string
      ppms: string
      calibrations: string
      attachments: string
    }
    overview: {
      title: string
      fields: {
        equipmentNumber: string
        type: string
        department: string
        location: string
        manufacturer: string
        model: string
        serialNumber: string
        inServiceDate: string
        warranty: string
        status: string
        nextPpm: string
        nextCalibration: string
        nextInspection: string
        notes: string
      }
    }
    noData: string
  }

  types: {
    page: {
      title: string
      subtitle: string
    }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      noItemsHint: string
      columns: {
        name: string
        ppmCycle: string
        calibrationCycle: string
        requiresInspection: string
        status: string
        actions: string
      }
      delete: {
        title: string
        message: string
        success: string
        failed: string
      }
      snackbar: {
        created: string
        updated: string
        toggleSuccess: string
        loadFailed: string
      }
    }
    form: {
      addTitle: string
      editTitle: string
      subtitle: string
      nameEn: string
      nameAr: string
      descriptionEn: string
      descriptionAr: string
      ppmCycleDays: string
      calibrationCycleDays: string
      requiresInspection: string
      inspectionCycleDays: string
      displayOrder: string
      isActive: string
    }
  }

  checklists: {
    page: {
      title: string
      subtitle: string
    }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      noItemsHint: string
      columns: {
        name: string
        equipmentType: string
        itemsCount: string
        status: string
        actions: string
      }
      delete: {
        title: string
        message: string
        success: string
        failed: string
      }
      snackbar: {
        created: string
        updated: string
        loadFailed: string
      }
    }
    form: {
      addTitle: string
      editTitle: string
      subtitle: string
      nameEn: string
      nameAr: string
      descriptionEn: string
      descriptionAr: string
      equipmentType: string
      addItem: string
      itemTextEn: string
      itemTextAr: string
      isRequired: string
      noItems: string
      itemNumber: string
    }
  }

  inspections: {
    page: {
      title: string
      subtitle: string
    }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      columns: {
        inspectionNumber: string
        equipment: string
        checklist: string
        inspector: string
        date: string
        result: string
        actions: string
      }
    }
    form: {
      addTitle: string
      subtitle: string
      equipment: string
      checklist: string
      inspector: string
      date: string
      findings: string
      findingsAr: string
      correctiveActions: string
      correctiveActionsAr: string
      signature: string
      resultPass: string
      resultFail: string
      resultNA: string
      checklistItems: string
      required: string
    }
    result: {
      pass: string
      fail: string
      notApplicable: string
    }
  }

  ppms: {
    page: {
      title: string
      subtitle: string
    }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      columns: {
        ppmNumber: string
        equipment: string
        type: string
        scheduledDate: string
        completedDate: string
        performedBy: string
        status: string
        actions: string
      }
    }
    form: {
      addTitle: string
      subtitle: string
      equipment: string
      type: string
      scheduledDate: string
      performedBy: string
      descriptionEn: string
      descriptionAr: string
      partsReplaced: string
      notes: string
    }
    complete: {
      dialogTitle: string
      completedDate: string
      nextPpmDate: string
      partsReplaced: string
      notes: string
      signature: string
      button: string
      completing: string
      success: string
      failed: string
    }
    types: {
      preventive: string
      corrective: string
    }
  }

  calibrations: {
    page: {
      title: string
      subtitle: string
    }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      columns: {
        calibrationNumber: string
        equipment: string
        date: string
        nextDate: string
        performedBy: string
        certificate: string
        actions: string
      }
    }
    form: {
      addTitle: string
      subtitle: string
      equipment: string
      calibrationDate: string
      nextCalibrationDate: string
      performedBy: string
      certificateNumber: string
      notes: string
      signature: string
    }
  }

  attachments: {
    title: string
    upload: string
    uploading: string
    delete: string
    deleting: string
    noAttachments: string
    uploadSuccess: string
    uploadFailed: string
    deleteSuccess: string
    deleteFailed: string
    columns: {
      fileName: string
      fileType: string
      fileSize: string
      uploadedBy: string
      uploadedAt: string
      actions: string
    }
  }

  dashboard: {
    title: string
    subtitle: string
    stats: {
      total: string
      ready: string
      needsMaintenance: string
      outOfService: string
      upcomingPpms: string
      overdueCalibrations: string
      actionRequired: string
    }
    statusDistribution: {
      title: string
      ready: string
      needsMaintenance: string
      outOfService: string
      maintenanceCalibrationsDue: string
    }
    healthScore: {
      title: string
      readyRate: string
      ready: string
      needsMaint: string
      outOfService: string
    }
    donutChart: {
      title: string
    }
  }

  validation: {
    required: string
    nameRequired: string
    nameArRequired: string
    typeRequired: string
    departmentRequired: string
    locationRequired: string
    locationArRequired: string
    manufacturerRequired: string
    modelRequired: string
    serialNumberRequired: string
    inServiceDateRequired: string
    dateRequired: string
    performedByRequired: string
    inspectorRequired: string
    checklistRequired: string
    equipmentRequired: string
  }
}

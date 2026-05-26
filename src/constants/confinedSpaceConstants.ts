export const CONFINED_SPACE_PPE = [
  {
    value: 'SCBA',
    label: 'Self Contained Breathing Apparatus (SCBA)',
    labelAr: 'جهاز تنفس مستقل'
  },
  {
    value: 'SUPPLIED_AIR_RESPIRATOR',
    label: 'Supplied Air Respirator',
    labelAr: 'جهاز تنفس مزود بالهواء'
  },
  {
    value: 'AIR_PURIFYING_RESPIRATOR',
    label: 'Air Purifying Respirator',
    labelAr: 'مرشح للتنفس'
  },
  {
    value: 'ESCAPE_RESPIRATOR',
    label: 'Escape Respirator',
    labelAr: 'جهاز تنفس للهروب'
  },
  {
    value: 'GLOVES',
    label: 'Gloves',
    labelAr: 'قفازات'
  },
  {
    value: 'APRON',
    label: 'Apron',
    labelAr: 'مآزر'
  },
  {
    value: 'CHEMICAL_SUIT',
    label: 'Chemical Suit',
    labelAr: 'البدلة الكيميائية'
  },
  {
    value: 'SAFETY_BOOTS',
    label: 'Safety Boots',
    labelAr: 'أحذية'
  },
  {
    value: 'HEARING_PROTECTION',
    label: 'Hearing Protection',
    labelAr: 'حماية السمع'
  },
  {
    value: 'PROTECTIVE_GOGGLES',
    label: 'Protective Goggles',
    labelAr: 'نظارات واقية'
  },
  {
    value: 'SAFETY_GLASSES',
    label: 'Safety Glasses',
    labelAr: 'نظارات السلامة'
  },
  {
    value: 'HARD_HAT',
    label: 'Hard Hat',
    labelAr: 'قبعة صلبة'
  },
  {
    value: 'RETRIEVAL_LINE',
    label: 'Retrieval Line',
    labelAr: 'خط الاسترجاع'
  },
  {
    value: 'BODY_HARNESS',
    label: 'Body Harness',
    labelAr: 'تسخير الجسم'
  },
  {
    value: 'FLOOR_OPENING_BARRIER',
    label: 'Floor Opening Barrier',
    labelAr: 'حاجز مستوى الطابق'
  },
  {
    value: 'LADDER',
    label: 'Ladder',
    labelAr: 'سلم'
  },
  {
    value: 'WINCH_OPERATOR',
    label: 'Winch Operator',
    labelAr: 'رجل الونش'
  },
  {
    value: 'BLOWER',
    label: 'Blower',
    labelAr: 'منفاخ'
  },
  {
    value: 'DUCT_VENTILATION',
    label: 'Duct Ventilation',
    labelAr: 'تنفيس جذوع'
  },
  {
    value: 'SADDLE_VENTILATION',
    label: 'Saddle Ventilation',
    labelAr: 'تنفيس السرج'
  },
  {
    value: 'EXPLOSION_PROOF_ELECTRICAL',
    label: 'Explosion Proof Electrical Equipment',
    labelAr: 'معدات كهربائية مقاومة للانفجار'
  },
  {
    value: 'PORTABLE_LIGHTING',
    label: 'Portable Lighting',
    labelAr: 'الإضاءة المحمولة'
  },
  {
    value: 'FLASHLIGHT',
    label: 'Flashlight',
    labelAr: 'مصباح يدوي'
  },
  {
    value: 'MULTI_GAS_FILTER',
    label: 'Multi Gas Filter',
    labelAr: 'فلتر غازات متعددة'
  },
  {
    value: 'ORGANIC_FILTER',
    label: 'Organic Filter',
    labelAr: 'مرشح عضوي'
  },
  {
    value: 'DUST_MIST_FUME_FILTER',
    label: 'Dust / Mist / Fume Filter',
    labelAr: 'مرشح دخان وضباب وأتربة'
  },
  {
    value: 'N_FILTER',
    label: 'N Filter',
    labelAr: 'فلتر N'
  },
  {
    value: 'R_FILTER',
    label: 'R Filter',
    labelAr: 'فلتر R'
  },
  {
    value: 'P_FILTER',
    label: 'P Filter',
    labelAr: 'فلتر P'
  }
]

export const CONFINED_SPACE_ENTRY_CONDITIONS = [
  {
    value: 'ENTRY_PERMIT_COMPLETED',
    condition: 'Entry Permit',
    conditionAr: 'تصريح الدخول',
    requirement: 'Permit completed and submitted',
    requirementAr: 'تصريح الدخول مكتمل ومرسل'
  },
  {
    value: 'ENTRY_TRAINING_VERIFIED',
    condition: 'Entry Training',
    conditionAr: 'تدريب الدخول',
    requirement: 'Training verified',
    requirementAr: 'التحقق من دخول التدريب'
  },
  {
    value: 'RESCUE_TEAM_AVAILABLE',
    condition: 'Rescue Team',
    conditionAr: 'فريق الإنقاذ',
    requirement: 'Rescue team available',
    requirementAr: 'فريق الإنقاذ'
  },
  {
    value: 'RESCUE_TEAM_TRAINED',
    condition: 'Rescue Team Training',
    conditionAr: 'تدريب فريق الإنقاذ',
    requirement: 'Rescue team training verified',
    requirementAr: 'التحقق من تدريب فريق الإنقاذ'
  },
  {
    value: 'OXYGEN_LEVEL',
    condition: 'Atmospheric Condition',
    conditionAr: 'أجواء المكان المغلق',
    requirement: 'Oxygen between 19.5% and 23%',
    requirementAr: 'الأكسجين من 19.5 إلى 23%'
  },
  {
    value: 'EXPLOSIVE_GAS_LEVEL',
    condition: 'Explosive Gas',
    conditionAr: 'الغازات المتفجرة',
    requirement: 'Less than 10% LEL',
    requirementAr: 'الغازات المتفجرة أقل من 10٪ من الحد الأدنى للانفجار'
  },
  {
    value: 'TOXIC_GAS_PEL',
    condition: 'Toxic Gas',
    conditionAr: 'الغازات السامة',
    requirement: 'Below PEL',
    requirementAr: 'الغازات السامة أقل من PEL'
  },
  {
    value: 'CONTINUOUS_AIR_MONITORING',
    condition: 'Air Monitoring',
    conditionAr: 'مراقبة الهواء',
    requirement: 'Continuous monitoring',
    requirementAr: 'مراقبة مستمرة للهواء'
  },
  {
    value: 'FORCED_EXHAUST_VENTILATION',
    condition: 'Exhaust Ventilation',
    conditionAr: 'تهوية العادم',
    requirement: 'Forced exhaust ventilation',
    requirementAr: 'تهوية العادم القسري'
  },
  {
    value: 'FORCED_SUPPLY_VENTILATION',
    condition: 'Supply Ventilation',
    conditionAr: 'تهوية الإمداد',
    requirement: 'Forced supply ventilation',
    requirementAr: 'تهوية إمداد القوة'
  },
  {
    value: 'MAXIMUM_TEMPERATURE',
    condition: 'Temperature',
    conditionAr: 'درجة الحرارة',
    requirement: 'Maximum temperature limit',
    requirementAr: 'الحد الأقصى لدرجة الحرارة'
  },
  {
    value: 'MINIMUM_TEMPERATURE',
    condition: 'Temperature',
    conditionAr: 'درجة الحرارة',
    requirement: 'Minimum temperature limit',
    requirementAr: 'الحد الأدنى لدرجة الحرارة'
  },
  {
    value: 'ELECTRICAL_LOCKOUT',
    condition: 'Lockout / Tagout',
    conditionAr: 'القفل والتعليم',
    requirement: 'Electrical equipment locked out',
    requirementAr: 'قفل المعدات الكهربائية'
  },
  {
    value: 'MECHANICAL_LOCKOUT',
    condition: 'Lockout / Tagout',
    conditionAr: 'القفل والتعليم',
    requirement: 'Mechanical equipment locked out',
    requirementAr: 'قفل المعدات الميكانيكية'
  },
  {
    value: 'PIPE_ISOLATION',
    condition: 'Isolation',
    conditionAr: 'عزل الأنابيب',
    requirement: 'Pipes isolated from confined space',
    requirementAr: 'إغلاق الأنابيب المؤدية إلى المكان المغلق'
  },
  {
    value: 'SPACE_EMPTIED_AND_CLEANED',
    condition: 'Space Contents',
    conditionAr: 'محتويات المكان المغلق',
    requirement: 'Space emptied and cleaned',
    requirementAr: 'المساحة المفرغة والمغسولة'
  },
  {
    value: 'NO_ENGULFMENT_MATERIAL',
    condition: 'Engulfment Hazard',
    conditionAr: 'خطر الابتلاع',
    requirement: 'No engulfment material present',
    requirementAr: 'لا توجد مادة ابتلاع'
  },
  {
    value: 'NO_HAZARDOUS_CHEMICALS',
    condition: 'Hazardous Chemicals',
    conditionAr: 'مواد كيميائية خطرة',
    requirement: 'No hazardous chemicals',
    requirementAr: 'لا توجد مواد كيميائية خطرة'
  }
]

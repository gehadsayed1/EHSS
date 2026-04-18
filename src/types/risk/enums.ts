// Risk Management Enums
// These enums correspond to the backend risk module enums

export enum LikelihoodLevel {
  Rare = 0,
  Unlikely = 1,
  Possible = 2,
  Likely = 3,
  VeryLikely = 4,
  AlmostCertain = 5
}

export namespace LikelihoodLevel {
  export function getArabicName(level: LikelihoodLevel): string {
    const names = {
      [LikelihoodLevel.Rare]: 'نادر',
      [LikelihoodLevel.Unlikely]: 'غير محتمل',
      [LikelihoodLevel.Possible]: 'محتمل',
      [LikelihoodLevel.Likely]: 'مرجح',
      [LikelihoodLevel.VeryLikely]: 'مرجح جداً',
      [LikelihoodLevel.AlmostCertain]: 'شبه مؤكد'
    };
    return names[level] || '';
  }

  export function getEnglishName(level: LikelihoodLevel): string {
    const names = {
      [LikelihoodLevel.Rare]: 'Rare',
      [LikelihoodLevel.Unlikely]: 'Unlikely',
      [LikelihoodLevel.Possible]: 'Possible',
      [LikelihoodLevel.Likely]: 'Likely',
      [LikelihoodLevel.VeryLikely]: 'VeryLikely',
      [LikelihoodLevel.AlmostCertain]: 'AlmostCertain'
    };
    return names[level] || '';
  }

  export function getScore(level: LikelihoodLevel): number {
    return level + 1;
  }

  export function getAllLevels(): Array<{ value: LikelihoodLevel; arabicName: string; englishName: string; score: number }> {
    return Object.values(LikelihoodLevel).filter(value => typeof value === 'number').map(value => ({
      value: value as LikelihoodLevel,
      arabicName: getArabicName(value as LikelihoodLevel),
      englishName: getEnglishName(value as LikelihoodLevel),
      score: getScore(value as LikelihoodLevel)
    }));
  }
}

export enum SeverityLevel {
  Notable = 0,
  Minor = 1,
  Serious = 2,
  Major = 3,
  Catastrophic = 4,
  Disastrous = 5
}

export namespace SeverityLevel {
  export function getArabicName(level: SeverityLevel): string {
    const names = {
      [SeverityLevel.Notable]: 'ملحوظ',
      [SeverityLevel.Minor]: 'بسيط',
      [SeverityLevel.Serious]: 'جدي',
      [SeverityLevel.Major]: 'كبير',
      [SeverityLevel.Catastrophic]: 'كارثي',
      [SeverityLevel.Disastrous]: 'مدمر'
    };
    return names[level] || '';
  }

  export function getEnglishName(level: SeverityLevel): string {
    const names = {
      [SeverityLevel.Notable]: 'Notable',
      [SeverityLevel.Minor]: 'Minor',
      [SeverityLevel.Serious]: 'Serious',
      [SeverityLevel.Major]: 'Major',
      [SeverityLevel.Catastrophic]: 'Catastrophic',
      [SeverityLevel.Disastrous]: 'Disastrous'
    };
    return names[level] || '';
  }

  export function getScore(level: SeverityLevel): number {
    return level + 1;
  }

  export function getAllLevels(): Array<{ value: SeverityLevel; arabicName: string; englishName: string; score: number }> {
    return Object.values(SeverityLevel).filter(value => typeof value === 'number').map(value => ({
      value: value as SeverityLevel,
      arabicName: getArabicName(value as SeverityLevel),
      englishName: getEnglishName(value as SeverityLevel),
      score: getScore(value as SeverityLevel)
    }));
  }
}

export enum RiskLevel {
  Low = 0,
  Medium = 1,
  High = 2,
  VeryHigh = 3
}

export namespace RiskLevel {
  export function getArabicName(level: RiskLevel): string {
    const names = {
      [RiskLevel.Low]: 'منخفض',
      [RiskLevel.Medium]: 'متوسط',
      [RiskLevel.High]: 'عالي',
      [RiskLevel.VeryHigh]: 'عالي جداً'
    };
    return names[level] || '';
  }

  export function getEnglishName(level: RiskLevel): string {
    const names = {
      [RiskLevel.Low]: 'Low',
      [RiskLevel.Medium]: 'Medium',
      [RiskLevel.High]: 'High',
      [RiskLevel.VeryHigh]: 'VeryHigh'
    };
    return names[level] || '';
  }

  export function getColor(level: RiskLevel): string {
    const colors = {
      [RiskLevel.Low]: 'green',
      [RiskLevel.Medium]: 'yellow',
      [RiskLevel.High]: 'orange',
      [RiskLevel.VeryHigh]: 'red'
    };
    return colors[level] || '';
  }

  export function getEmoji(level: RiskLevel): string {
    const emojis = {
      [RiskLevel.Low]: '🟢',
      [RiskLevel.Medium]: '🟡',
      [RiskLevel.High]: '🟠',
      [RiskLevel.VeryHigh]: '🔴'
    };
    return emojis[level] || '';
  }

  export function getAllLevels(): Array<{ value: RiskLevel; arabicName: string; englishName: string; color: string }> {
    return Object.values(RiskLevel).filter(value => typeof value === 'number').map(value => ({
      value: value as RiskLevel,
      arabicName: getArabicName(value as RiskLevel),
      englishName: getEnglishName(value as RiskLevel),
      color: getColor(value as RiskLevel)
    }));
  }
}

export enum ControlType {
  Elimination = 0,
  Substitution = 1,
  EngineeringControls = 2,
  AdministrativeControls = 3,
  PPE = 4
}

export namespace ControlType {
  export function getArabicName(type: ControlType): string {
    const names = {
      [ControlType.Elimination]: 'إزالة الخطر',
      [ControlType.Substitution]: 'الاستبدال',
      [ControlType.EngineeringControls]: 'الحل الهندسي',
      [ControlType.AdministrativeControls]: 'الحل الإداري',
      [ControlType.PPE]: 'معدات الوقاية الشخصية'
    };
    return names[type] || '';
  }

  export function getEnglishName(type: ControlType): string {
    const names = {
      [ControlType.Elimination]: 'Elimination',
      [ControlType.Substitution]: 'Substitution',
      [ControlType.EngineeringControls]: 'EngineeringControls',
      [ControlType.AdministrativeControls]: 'AdministrativeControls',
      [ControlType.PPE]: 'PPE'
    };
    return names[type] || '';
  }

  export function getHierarchyOrder(type: ControlType): number {
    return type + 1;
  }

  export function getAllTypes(): Array<{ value: ControlType; arabicName: string; englishName: string; hierarchyOrder: number }> {
    return Object.values(ControlType).filter(value => typeof value === 'number').map(value => ({
      value: value as ControlType,
      arabicName: getArabicName(value as ControlType),
      englishName: getEnglishName(value as ControlType),
      hierarchyOrder: getHierarchyOrder(value as ControlType)
    }));
  }
}

export enum RiskStatus {
  Open = 0,
  InProgress = 1,
  Monitored = 2,
  Closed = 3
}

export namespace RiskStatus {
  export function getArabicName(status: RiskStatus): string {
    const names = {
      [RiskStatus.Open]: 'مفتوح',
      [RiskStatus.InProgress]: 'قيد المعالجة',
      [RiskStatus.Monitored]: 'تحت المراقبة',
      [RiskStatus.Closed]: 'مغلق'
    };
    return names[status] || '';
  }

  export function getEnglishName(status: RiskStatus): string {
    const names = {
      [RiskStatus.Open]: 'Open',
      [RiskStatus.InProgress]: 'InProgress',
      [RiskStatus.Monitored]: 'Monitored',
      [RiskStatus.Closed]: 'Closed'
    };
    return names[status] || '';
  }

  export function getStatusColor(status: RiskStatus): string {
    const colors = {
      [RiskStatus.Open]: 'green',
      [RiskStatus.InProgress]: 'blue',
      [RiskStatus.Monitored]: 'yellow',
      [RiskStatus.Closed]: 'black'
    };
    return colors[status] || '';
  }

  export function getEmoji(status: RiskStatus): string {
    const emojis = {
      [RiskStatus.Open]: '🟢',
      [RiskStatus.InProgress]: '🔵',
      [RiskStatus.Monitored]: '🟡',
      [RiskStatus.Closed]: '⚫'
    };
    return emojis[status] || '';
  }

  export function getAllStatuses(): Array<{ value: RiskStatus; arabicName: string; englishName: string; color: string }> {
    return Object.values(RiskStatus).filter(value => typeof value === 'number').map(value => ({
      value: value as RiskStatus,
      arabicName: getArabicName(value as RiskStatus),
      englishName: getEnglishName(value as RiskStatus),
      color: getStatusColor(value as RiskStatus)
    }));
  }
}

export enum HazardStatus {
  New = 0,
  UnderReview = 1,
  InProgress = 2,
  Closed = 3
}

export namespace HazardStatus {
  export function getArabicName(status: HazardStatus): string {
    const names = {
      [HazardStatus.New]: 'جديد',
      [HazardStatus.UnderReview]: 'قيد المراجعة',
      [HazardStatus.InProgress]: 'قيد المعالجة',
      [HazardStatus.Closed]: 'مغلق'
    };
    return names[status] || '';
  }

  export function getEnglishName(status: HazardStatus): string {
    const names = {
      [HazardStatus.New]: 'New',
      [HazardStatus.UnderReview]: 'UnderReview',
      [HazardStatus.InProgress]: 'InProgress',
      [HazardStatus.Closed]: 'Closed'
    };
    return names[status] || '';
  }

  export function getStatusColor(status: HazardStatus): string {
    const colors = {
      [HazardStatus.New]: 'new',
      [HazardStatus.UnderReview]: 'yellow',
      [HazardStatus.InProgress]: 'blue',
      [HazardStatus.Closed]: 'black'
    };
    return colors[status] || '';
  }

  export function getEmoji(status: HazardStatus): string {
    const emojis = {
      [HazardStatus.New]: '🆕',
      [HazardStatus.UnderReview]: '🟡',
      [HazardStatus.InProgress]: '🔵',
      [HazardStatus.Closed]: '⚫'
    };
    return emojis[status] || '';
  }

  export function getAllStatuses(): Array<{ value: HazardStatus; arabicName: string; englishName: string; color: string }> {
    return Object.values(HazardStatus).filter(value => typeof value === 'number').map(value => ({
      value: value as HazardStatus,
      arabicName: getArabicName(value as HazardStatus),
      englishName: getEnglishName(value as HazardStatus),
      color: getStatusColor(value as HazardStatus)
    }));
  }
}

export enum AcceptanceDecision {
  Accept = 0,
  Reduce = 1,
  Stop = 2
}

export namespace AcceptanceDecision {
  export function getArabicName(decision: AcceptanceDecision): string {
    const names = {
      [AcceptanceDecision.Accept]: 'مقبول',
      [AcceptanceDecision.Reduce]: 'يحتاج تقليل',
      [AcceptanceDecision.Stop]: 'يحتاج إيقاف العمل'
    };
    return names[decision] || '';
  }

  export function getEnglishName(decision: AcceptanceDecision): string {
    const names = {
      [AcceptanceDecision.Accept]: 'Accept',
      [AcceptanceDecision.Reduce]: 'Reduce',
      [AcceptanceDecision.Stop]: 'Stop'
    };
    return names[decision] || '';
  }

  export function getAllDecisions(): Array<{ value: AcceptanceDecision; arabicName: string; englishName: string }> {
    return Object.values(AcceptanceDecision).filter(value => typeof value === 'number').map(value => ({
      value: value as AcceptanceDecision,
      arabicName: getArabicName(value as AcceptanceDecision),
      englishName: getEnglishName(value as AcceptanceDecision)
    }));
  }
}

export enum VerificationStatus {
  NotVerified = 0,
  InProgress = 1,
  Verified = 2
}

export namespace VerificationStatus {
  export function getArabicName(status: VerificationStatus): string {
    const names = {
      [VerificationStatus.NotVerified]: 'غير محقق',
      [VerificationStatus.InProgress]: 'قيد التحقق',
      [VerificationStatus.Verified]: 'محقق'
    };
    return names[status] || '';
  }

  export function getEnglishName(status: VerificationStatus): string {
    const names = {
      [VerificationStatus.NotVerified]: 'NotVerified',
      [VerificationStatus.InProgress]: 'InProgress',
      [VerificationStatus.Verified]: 'Verified'
    };
    return names[status] || '';
  }

  export function getColor(status: VerificationStatus): string {
    const colors = {
      [VerificationStatus.NotVerified]: 'red',
      [VerificationStatus.InProgress]: 'yellow',
      [VerificationStatus.Verified]: 'green'
    };
    return colors[status] || '';
  }

  export function getEmoji(status: VerificationStatus): string {
    const emojis = {
      [VerificationStatus.NotVerified]: '🔴',
      [VerificationStatus.InProgress]: '🟡',
      [VerificationStatus.Verified]: '🟢'
    };
    return emojis[status] || '';
  }

  export function getAllStatuses(): Array<{ value: VerificationStatus; arabicName: string; englishName: string; color: string }> {
    return Object.values(VerificationStatus).filter(value => typeof value === 'number').map(value => ({
      value: value as VerificationStatus,
      arabicName: getArabicName(value as VerificationStatus),
      englishName: getEnglishName(value as VerificationStatus),
      color: getColor(value as VerificationStatus)
    }));
  }
}

export enum JSATaskStatus {
  Draft = 0,
  Approved = 1,
  Expired = 2
}

export namespace JSATaskStatus {
  export function getArabicName(status: JSATaskStatus): string {
    const names = {
      [JSATaskStatus.Draft]: 'مسودة',
      [JSATaskStatus.Approved]: 'معتمد',
      [JSATaskStatus.Expired]: 'منتهي الصلاحية'
    };
    return names[status] || '';
  }

  export function getEnglishName(status: JSATaskStatus): string {
    const names = {
      [JSATaskStatus.Draft]: 'Draft',
      [JSATaskStatus.Approved]: 'Approved',
      [JSATaskStatus.Expired]: 'Expired'
    };
    return names[status] || '';
  }

  export function getColor(status: JSATaskStatus): string {
    const colors = {
      [JSATaskStatus.Draft]: 'white',
      [JSATaskStatus.Approved]: 'green',
      [JSATaskStatus.Expired]: 'red'
    };
    return colors[status] || '';
  }

  export function getEmoji(status: JSATaskStatus): string {
    const emojis = {
      [JSATaskStatus.Draft]: '⚪',
      [JSATaskStatus.Approved]: '🟢',
      [JSATaskStatus.Expired]: '🔴'
    };
    return emojis[status] || '';
  }

  export function getAllStatuses(): Array<{ value: JSATaskStatus; arabicName: string; englishName: string; color: string }> {
    return Object.values(JSATaskStatus).filter(value => typeof value === 'number').map(value => ({
      value: value as JSATaskStatus,
      arabicName: getArabicName(value as JSATaskStatus),
      englishName: getEnglishName(value as JSATaskStatus),
      color: getColor(value as JSATaskStatus)
    }));
  }
}

export enum EffectivenessResult {
  Effective = 0,
  PartiallyEffective = 1,
  NotEffective = 2
}

export namespace EffectivenessResult {
  export function getArabicName(result: EffectivenessResult): string {
    const names = {
      [EffectivenessResult.Effective]: 'فعالة',
      [EffectivenessResult.PartiallyEffective]: 'فعالة جزئياً',
      [EffectivenessResult.NotEffective]: 'غير فعالة'
    };
    return names[result] || '';
  }

  export function getEnglishName(result: EffectivenessResult): string {
    const names = {
      [EffectivenessResult.Effective]: 'Effective',
      [EffectivenessResult.PartiallyEffective]: 'PartiallyEffective',
      [EffectivenessResult.NotEffective]: 'NotEffective'
    };
    return names[result] || '';
  }

  export function getAllResults(): Array<{ value: EffectivenessResult; arabicName: string; englishName: string }> {
    return Object.values(EffectivenessResult).filter(value => typeof value === 'number').map(value => ({
      value: value as EffectivenessResult,
      arabicName: getArabicName(value as EffectivenessResult),
      englishName: getEnglishName(value as EffectivenessResult)
    }));
  }
}

export enum ReviewStatus {
  Open = 0,
  Closed = 1
}

export namespace ReviewStatus {
  export function getArabicName(status: ReviewStatus): string {
    const names = {
      [ReviewStatus.Open]: 'مفتوحة',
      [ReviewStatus.Closed]: 'مغلقة'
    };
    return names[status] || '';
  }

  export function getEnglishName(status: ReviewStatus): string {
    const names = {
      [ReviewStatus.Open]: 'Open',
      [ReviewStatus.Closed]: 'Closed'
    };
    return names[status] || '';
  }

  export function getColor(status: ReviewStatus): string {
    const colors = {
      [ReviewStatus.Open]: 'green',
      [ReviewStatus.Closed]: 'black'
    };
    return colors[status] || '';
  }

  export function getEmoji(status: ReviewStatus): string {
    const emojis = {
      [ReviewStatus.Open]: '🟢',
      [ReviewStatus.Closed]: '⚫'
    };
    return emojis[status] || '';
  }

  export function getAllStatuses(): Array<{ value: ReviewStatus; arabicName: string; englishName: string; color: string }> {
    return Object.values(ReviewStatus).filter(value => typeof value === 'number').map(value => ({
      value: value as ReviewStatus,
      arabicName: getArabicName(value as ReviewStatus),
      englishName: getEnglishName(value as ReviewStatus),
      color: getColor(value as ReviewStatus)
    }));
  }
}

// Utility type for all risk enums
export type RiskEnums = {
  LikelihoodLevel: LikelihoodLevel;
  SeverityLevel: SeverityLevel;
  RiskLevel: RiskLevel;
  ControlType: ControlType;
  RiskStatus: RiskStatus;
  HazardStatus: HazardStatus;
  AcceptanceDecision: AcceptanceDecision;
  VerificationStatus: VerificationStatus;
  JSATaskStatus: JSATaskStatus;
  EffectivenessResult: EffectivenessResult;
  ReviewStatus: ReviewStatus;
};

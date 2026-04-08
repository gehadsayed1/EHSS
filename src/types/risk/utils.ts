// Risk Management Enum Utilities
import {
  LikelihoodLevel,
  SeverityLevel,
  RiskLevel,
  ControlType,
  RiskStatus,
  HazardStatus,
  AcceptanceDecision,
  VerificationStatus,
  JSATaskStatus,
  EffectivenessResult,
  ReviewStatus
} from './enums';

// Risk calculation utilities
export class RiskCalculator {
  /**
   * Calculate risk level based on likelihood and severity
   * Risk Matrix Calculation:
   * Low: 1-4, Medium: 5-9, High: 10-16, Very High: 17-36
   */
  static calculateRiskLevel(
    likelihood: LikelihoodLevel,
    severity: SeverityLevel
  ): RiskLevel {
    const score = LikelihoodLevel.getScore(likelihood) * SeverityLevel.getScore(severity);
    
    if (score <= 4) return RiskLevel.Low;
    if (score <= 9) return RiskLevel.Medium;
    if (score <= 16) return RiskLevel.High;
    return RiskLevel.VeryHigh;
  }

  /**
   * Get risk score for display purposes
   */
  static getRiskScore(
    likelihood: LikelihoodLevel,
    severity: SeverityLevel
  ): number {
    return LikelihoodLevel.getScore(likelihood) * SeverityLevel.getScore(severity);
  }
}

// Color mapping utilities
export class ColorMapper {
  /**
   * Convert color string to CSS color
   */
  static toCssColor(color: string): string {
    const colorMap: Record<string, string> = {
      'green': '#10b981',
      'yellow': '#f59e0b',
      'orange': '#f97316',
      'red': '#ef4444',
      'blue': '#3b82f6',
      'black': '#000000',
      'white': '#ffffff',
      'new': '#6b7280'
    };
    return colorMap[color] || color;
  }

  /**
   * Convert color string to actual emoji
   */
  static toEmoji(color: string): string {
    const emojiMap: Record<string, string> = {
      'green': 'green',
      'yellow': 'yellow',
      'orange': 'orange',
      'red': 'red',
      'blue': 'blue',
      'black': 'black',
      'white': 'white',
      'new': 'new'
    };
    return emojiMap[color] || color;
  }
}

// Translation utilities
export class RiskTranslator {
  /**
   * Get localized name for any enum value
   */
  static getEnumName<T extends number>(
    enumClass: any,
    value: T,
    language: 'ar' | 'en' = 'en'
  ): string {
    if (language === 'ar') {
      return enumClass.getArabicName?.(value) || '';
    }
    return enumClass.getEnglishName?.(value) || '';
  }

  /**
   * Get all options for a select dropdown
   */
  static getSelectOptions<T extends number>(
    enumClass: any,
    language: 'ar' | 'en' = 'en'
  ): Array<{ value: T; label: string; color?: string }> {
    const getAllFn = enumClass.getAll;
    if (!getAllFn) return [];

    return getAllFn().map((item: any) => ({
      value: item.value,
      label: language === 'ar' ? item.arabicName : item.englishName,
      color: item.color
    }));
  }
}

// Validation utilities
export class RiskValidator {
  /**
   * Validate if risk requires immediate action
   */
  static requiresImmediateAction(riskLevel: RiskLevel): boolean {
    return riskLevel === RiskLevel.VeryHigh || riskLevel === RiskLevel.High;
  }

  /**
   * Validate if control is effective enough
   */
  static isControlEffective(effectiveness: EffectivenessResult): boolean {
    return effectiveness === EffectivenessResult.Effective;
  }

  /**
   * Validate if verification is required
   */
  static requiresVerification(status: VerificationStatus): boolean {
    return status !== VerificationStatus.Verified;
  }

  /**
   * Validate if JSA is still valid
   */
  static isJSAValid(status: JSATaskStatus): boolean {
    return status === JSATaskStatus.Approved;
  }
}

// Status transition utilities
export class StatusTransition {
  /**
   * Get valid next statuses for risk
   */
  static getValidRiskStatusTransitions(current: RiskStatus): RiskStatus[] {
    const transitions: Record<RiskStatus, RiskStatus[]> = {
      [RiskStatus.Open]: [RiskStatus.InProgress, RiskStatus.Monitored],
      [RiskStatus.InProgress]: [RiskStatus.Monitored, RiskStatus.Closed],
      [RiskStatus.Monitored]: [RiskStatus.InProgress, RiskStatus.Closed],
      [RiskStatus.Closed]: []
    };
    return transitions[current] || [];
  }

  /**
   * Get valid next statuses for hazard
   */
  static getValidHazardStatusTransitions(current: HazardStatus): HazardStatus[] {
    const transitions: Record<HazardStatus, HazardStatus[]> = {
      [HazardStatus.New]: [HazardStatus.UnderReview, HazardStatus.InProgress],
      [HazardStatus.UnderReview]: [HazardStatus.InProgress, HazardStatus.Closed],
      [HazardStatus.InProgress]: [HazardStatus.Closed],
      [HazardStatus.Closed]: []
    };
    return transitions[current] || [];
  }

  /**
   * Get valid next statuses for verification
   */
  static getValidVerificationTransitions(current: VerificationStatus): VerificationStatus[] {
    const transitions: Record<VerificationStatus, VerificationStatus[]> = {
      [VerificationStatus.NotVerified]: [VerificationStatus.InProgress],
      [VerificationStatus.InProgress]: [VerificationStatus.Verified, VerificationStatus.NotVerified],
      [VerificationStatus.Verified]: []
    };
    return transitions[current] || [];
  }
}

// Export all utilities for easy import
export {
  LikelihoodLevel,
  SeverityLevel,
  RiskLevel,
  ControlType,
  RiskStatus,
  HazardStatus,
  AcceptanceDecision,
  VerificationStatus,
  JSATaskStatus,
  EffectivenessResult,
  ReviewStatus
};

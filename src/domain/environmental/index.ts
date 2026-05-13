/**
 * Environmental Domain Engine — Public API
 *
 * Import from this barrel file, not from individual engine files.
 *
 * Usage:
 *   import { canCloseCase, getCaseActions, getRequirementActions } from '@/domain/environmental'
 */

export * from './stateMachine'
export * from './case.engine'
export * from './requirement.engine'
export * from './template.engine'

export const FEATURE_FLAGS = {
  NOTIFICATIONS: process.env.NEXT_PUBLIC_FEATURE_NOTIFICATIONS !== 'false',
} as const

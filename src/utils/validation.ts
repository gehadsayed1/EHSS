/**
 * Arabic characters, numbers, common symbols, and spaces.
 */
export const ARABIC_REGEX = /^[\u0600-\u06FF0-9\s!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~-]+$/;

/**
 * English (Latin) characters, numbers, common symbols, and spaces.
 */
export const ENGLISH_REGEX = /^[a-zA-Z0-9\s!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~-]+$/;

/**
 * Helper to check if a string contains at least one Arabic character.
 */
export const hasArabic = (text: string) => /[\u0600-\u06FF]/.test(text);

/**
 * Helper to check if a string contains at least one English character.
 */
export const hasEnglish = (text: string) => /[a-zA-Z]/.test(text);

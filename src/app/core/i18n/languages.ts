/**
 * Languages the UI is available in.
 *
 * To add a language, add an entry here and a matching translation file
 * `public/i18n/<code>.json`. Keys missing from that file fall back to English.
 */
export const LANGUAGES = [
  { code: 'en', label: 'English', flag: 'us' },
  { code: 'de', label: 'Deutsch', flag: 'de' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function isSupportedLanguage(code: string | null | undefined): code is LanguageCode {
  return LANGUAGES.some((language) => language.code === code);
}

import type { TranslationParams } from './i18n.service';

/**
 * Error thrown from plain (non-injectable) code whose message should be shown to the user.
 * Carries a translation key; the UI translates it with I18nService.
 */
export class TranslatableError extends Error {
  constructor(
    readonly key: string,
    readonly params?: TranslationParams,
  ) {
    super(key);
    this.name = 'TranslatableError';
  }
}

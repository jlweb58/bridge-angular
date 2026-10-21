import { DOCUMENT, effect, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LANGUAGE, isSupportedLanguage, LANGUAGES, type LanguageCode } from './languages';

const STORAGE_KEY = 'bridge.language';

/** Values interpolated into a translation, e.g. `{{ count }}`. */
export type TranslationParams = Record<string, unknown>;

/** Owns the active UI language: initial detection, switching, persistence and translation in code. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);

  readonly languages = LANGUAGES;
  readonly activeLanguage = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  /** Emits whenever the translations of the active language have been loaded. */
  private readonly translation = toSignal(this.transloco.selectTranslation());

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.activeLanguage();
    });
  }

  /** Activates the stored or browser language and waits until its translations are loaded. */
  init(): Promise<unknown> {
    const language = this.detectInitialLanguage();
    this.transloco.setActiveLang(language);
    return firstValueFrom(this.transloco.load(language));
  }

  setLanguage(language: LanguageCode): void {
    this.transloco.setActiveLang(language);
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // storage may be unavailable (e.g. privacy mode); the choice then only lasts for this visit
    }
  }

  /**
   * Translates a key for use in TypeScript code.
   * Reactive when called inside computed() or a template, so the text follows language changes.
   */
  t(key: string, params?: TranslationParams): string {
    this.translation();
    return this.transloco.translate(key, params);
  }

  private detectInitialLanguage(): LanguageCode {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      // ignore, fall through to the browser language
    }
    if (isSupportedLanguage(stored)) return stored;

    const browserLanguages = this.document.defaultView?.navigator.languages ?? [];
    for (const browserLanguage of browserLanguages) {
      const code = browserLanguage.split('-')[0].toLowerCase();
      if (isSupportedLanguage(code)) return code;
    }

    return DEFAULT_LANGUAGE;
  }
}

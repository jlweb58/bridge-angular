import { importProvidersFrom } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';

/** Transloco for unit tests: no HTTP loading, keys are rendered as-is. */
export function provideTranslocoForTests() {
  return importProvidersFrom(
    TranslocoTestingModule.forRoot({
      langs: { en: {} },
      translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
      preloadLangs: true,
    }),
  );
}

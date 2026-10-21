import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {catchError, of, switchMap} from 'rxjs';
import {I18nService} from '../core/i18n/i18n.service';
import {DEFAULT_LANGUAGE} from '../core/i18n/languages';

/**
 * The privacy statement is long legal HTML, so it is kept as one file per language in
 * `public/i18n/privacy/<lang>.html` instead of individual translation keys.
 */
@Component({
  selector: 'app-privacy-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [innerHTML]="content()"></div>`,
})
export class PrivacyPage {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);

  private readonly emailLocalPart = 'jlweb58';
  private readonly emailDomain = 'gmail';
  private readonly emailTld = 'com';

  protected readonly emailText = computed(
    () => `${this.emailLocalPart}@${this.emailDomain}.${this.emailTld}`,
  );

  private readonly rawContent = toSignal(
    toObservable(this.i18n.activeLanguage).pipe(
      switchMap((language) => this.load(language).pipe(
        // a language without its own statement falls back to English
        catchError(() => this.load(DEFAULT_LANGUAGE)),
        catchError(() => of('')),
      )),
    ),
    {initialValue: ''},
  );

  protected readonly content = computed(() => this.rawContent().replaceAll('{{email}}', this.emailText()));

  private load(language: string) {
    return this.http.get(`i18n/privacy/${language}.html`, {responseType: 'text'});
  }
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { TranslocoPipe } from '@jsverse/transloco';

import { I18nService } from './i18n.service';

@Component({
  selector: 'app-language-switcher',
  imports: [MatButton, MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      mat-button
      class="language-trigger"
      type="button"
      [matMenuTriggerFor]="languageMenu"
      [attr.aria-label]="'language.change' | transloco"
    >
      <mat-icon aria-hidden="true">translate</mat-icon>
      <span class="language-code">{{ i18n.activeLanguage() }}</span>
    </button>

    <mat-menu #languageMenu="matMenu">
      @for (language of i18n.languages; track language.code) {
        <button
          mat-menu-item
          type="button"
          [attr.lang]="language.code"
          [attr.aria-current]="language.code === i18n.activeLanguage() ? 'true' : null"
          (click)="i18n.setLanguage(language.code)"
        >
          {{ language.label }}
        </button>
      }
    </mat-menu>
  `,
  styles: `
    .language-trigger {
      color: #ecd25f !important;
    }

    .language-code {
      text-transform: uppercase;
    }
  `,
})
export class LanguageSwitcher {
  protected readonly i18n = inject(I18nService);
}

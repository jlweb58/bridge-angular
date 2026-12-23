import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { TranslocoPipe } from '@jsverse/transloco';

import { I18nService } from './i18n.service';

@Component({
  selector: 'app-language-switcher',
  imports: [NgOptimizedImage, MatButton, MatMenu, MatMenuItem, MatMenuTrigger, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      mat-button
      class="language-trigger"
      type="button"
      [matMenuTriggerFor]="languageMenu"
      [attr.aria-label]="('language.change' | transloco) + ': ' + currentLanguage().label"
    >
      <span class="language-current">
        <img
          class="language-flag"
          [ngSrc]="'/flags/' + currentLanguage().flag + '.svg'"
          width="20"
          height="14"
          alt=""
          aria-hidden="true"
        >
        <span class="language-code">{{ i18n.activeLanguage() }}</span>
      </span>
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
          <span class="language-option">
            <img
              class="language-flag"
              [ngSrc]="'/flags/' + language.flag + '.svg'"
              width="20"
              height="14"
              alt=""
              aria-hidden="true"
            >
            <span class="language-option-label">{{ language.label }}</span>
          </span>
        </button>
      }
    </mat-menu>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .language-trigger {
      color: #f5df7a !important;
    }

    .language-current {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .language-option {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .language-flag {
      display: block;
      width: 20px;
      height: 14px;
      border: 1px solid rgb(0 0 0 / 20%);
      border-radius: 2px;
      object-fit: cover;
    }

    .language-code {
      text-transform: uppercase;
    }

    .language-trigger .language-code {
      font-weight: 700;
    }
  `,
})
export class LanguageSwitcher {
  protected readonly i18n = inject(I18nService);
  protected readonly currentLanguage = computed(
    () =>
      this.i18n.languages.find((language) => language.code === this.i18n.activeLanguage()) ??
      this.i18n.languages[0],
  );
}

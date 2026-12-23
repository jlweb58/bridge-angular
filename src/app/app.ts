import {ChangeDetectionStrategy, Component} from '@angular/core';

import {MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltipDefaultOptions} from '@angular/material/tooltip';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {MatButton} from '@angular/material/button';
import {MatToolbar} from '@angular/material/toolbar';
import {MatCard, MatCardContent} from '@angular/material/card';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatDivider} from '@angular/material/divider';
import {MatIcon} from '@angular/material/icon';
import {TranslocoPipe} from '@jsverse/transloco';
import {LanguageSwitcher} from './core/i18n/language-switcher';

/** Custom options the configure the tooltip's default show/hide delays. */
export const myCustomTooltipDefaults: MatTooltipDefaultOptions = {
  showDelay: 500,
  hideDelay: 200,
  touchendHideDelay: 1000,
};


@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: myCustomTooltipDefaults}],
  imports: [RouterOutlet, RouterLink, MatButton, RouterLinkActive, MatToolbar, MatCardContent, MatCard, MatMenu, MatMenuTrigger, MatDivider, MatMenuItem, MatIcon,
    TranslocoPipe, LanguageSwitcher
  ]
})
export class App {

}

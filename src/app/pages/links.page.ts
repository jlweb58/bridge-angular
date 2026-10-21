import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';

@Component(
  {
    selector: 'app-links-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TranslocoPipe],
    templateUrl: './links.page.html',
    styleUrl: './links.page.scss',
  }
)
export class LinksPage {}

import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';

/** Translation keys of the FAQ entries, in display order. */
const FAQ_ENTRIES = [
  { question: 'faq.slow.q', answers: ['faq.slow.a'] },
  { question: 'faq.contribute.q', answers: ['faq.contribute.a'] },
  { question: 'faq.technical.q', answers: ['faq.technical.a'] },
  { question: 'faq.decimals.q', answers: ['faq.decimals.a'] },
  { question: 'faq.planned.q', answers: ['faq.planned.a'] },
  { question: 'faq.generation.q', answers: ['faq.generation.a1', 'faq.generation.a2'] },
  { question: 'faq.suitQuality.q', answers: ['faq.suitQuality.a'] },
  { question: 'faq.suitQualityRanking.q', answers: ['faq.suitQualityRanking.a'] },
];

@Component({
  selector: 'app-faq-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  templateUrl: './faq.page.html',
  styleUrl: './faq.page.scss',
})
export class FaqPage {
  protected readonly entries = FAQ_ENTRIES;
}

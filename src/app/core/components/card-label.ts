import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import type { CardCode, RankChar, SuitChar } from '../models/cards';
import { isRedSuit, rankNameKey, SUIT_NAME_KEY, SUIT_SYMBOL } from '../models/suits';

/**
 * Renders a card as e.g. "♠K". Screen readers get the spoken name ("King of Spades") instead of the symbols.
 */
@Component({
  selector: 'app-card-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    <span aria-hidden="true">
      @if (showSuit()) {
        <span class="suit" [class.red-suit]="red()">{{ symbol() }}</span>
      }
      <span>{{ rank() }}</span>
    </span>
    <span class="visually-hidden">
      {{ 'cards.name' | transloco: { rank: (rankKey() | transloco), suit: (suitKey() | transloco) } }}
    </span>
  `,
  styles: `
    :host {
      display: inline;
      white-space: nowrap;
    }

    .suit {
      margin-right: 1px;
    }

    .red-suit {
      color: #b91c1c;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `,
})
export class CardLabel {
  readonly card = input.required<CardCode>();
  readonly showSuit = input(true);

  protected readonly suit = computed(() => this.card()[0] as SuitChar);
  protected readonly rank = computed(() => this.card()[1] as RankChar);
  protected readonly symbol = computed(() => SUIT_SYMBOL[this.suit()]);
  protected readonly red = computed(() => isRedSuit(this.suit()));
  protected readonly suitKey = computed(() => SUIT_NAME_KEY[this.suit()]);
  protected readonly rankKey = computed(() => rankNameKey(this.rank()));
}

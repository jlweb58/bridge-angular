import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';

import { type CardCode, compareCardsBySuitThenRankDesc, DECK, SUIT_CHARS } from '../models/cards';
import { isRedSuit, SUIT_NAME_KEY, SUIT_SYMBOL } from '../models/suits';
import { CardLabel } from './card-label';

/**
 * Lets the user toggle up to `max` cards out of `available`, laid out one row per suit.
 * Used both for picking a whole hand (from the deck) and for picking cards from a hand.
 */
@Component({
  selector: 'app-card-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButton, TranslocoPipe, CardLabel],
  template: `
    <div class="picker" role="group" [attr.aria-label]="label()">
      <div class="picker-status">
        <span role="status" aria-live="polite">
          {{ 'cardPicker.selected' | transloco: { count: selected().length, max: max() } }}
        </span>
        <button mat-button type="button" (click)="clear()" [disabled]="selected().length === 0">
          {{ 'cardPicker.clear' | transloco }}
        </button>
      </div>

      @for (row of rows(); track row.suit) {
        <div class="suit-row" role="group" [attr.aria-label]="row.nameKey | transloco">
          <span class="suit-symbol" [class.red-suit]="row.red" aria-hidden="true">{{ row.symbol }}</span>
          <div class="cards">
            @for (card of row.cards; track card) {
              <button
                mat-stroked-button
                type="button"
                class="card-chip"
                [class.selected]="selectedSet().has(card)"
                [attr.aria-pressed]="selectedSet().has(card)"
                [disabled]="isFull() && !selectedSet().has(card)"
                (click)="toggle(card)"
              >
                <app-card-label [card]="card" [showSuit]="false" />
              </button>
            } @empty {
              <span class="void">{{ 'cardPicker.void' | transloco }}</span>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .picker-status {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 6px;
      color: var(--mat-sys-on-surface-variant, #4b5563);
    }

    .suit-row {
      display: grid;
      grid-template-columns: 28px 1fr;
      gap: 8px;
      align-items: center;
      margin-bottom: 6px;
    }

    .suit-symbol {
      font-size: 22px;
      font-weight: 700;
      line-height: 1;
    }

    .red-suit {
      color: #b91c1c;
    }

    .cards {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .card-chip {
      min-width: 40px;
      padding-inline: 10px;
    }

    /* selection is also conveyed by aria-pressed and the bold, inverted look, not by hue alone */
    .card-chip.selected {
      background: var(--mat-sys-primary, #2563eb);
      border-color: var(--mat-sys-primary, #2563eb);
      color: var(--mat-sys-on-primary, #ffffff);
      font-weight: 700;
    }

    .card-chip.selected ::ng-deep .red-suit {
      color: inherit;
    }

    .void {
      color: var(--mat-sys-on-surface-variant, #4b5563);
    }

    @media (max-width: 720px) {
      .card-chip {
        min-width: 44px;
        padding-inline: 12px;
      }
    }
  `,
})
export class CardPicker {
  /** Accessible name of the whole picker, e.g. "Your hand". */
  readonly label = input.required<string>();
  readonly available = input<readonly CardCode[]>(DECK);
  readonly max = input(13);
  readonly selected = model<CardCode[]>([]);

  protected readonly selectedSet = computed(() => new Set(this.selected()));
  protected readonly isFull = computed(() => this.selected().length >= this.max());

  protected readonly rows = computed(() => {
    const cards = [...this.available()].sort(compareCardsBySuitThenRankDesc);
    return SUIT_CHARS.map((suit) => ({
      suit,
      symbol: SUIT_SYMBOL[suit],
      red: isRedSuit(suit),
      nameKey: SUIT_NAME_KEY[suit],
      cards: cards.filter((card) => card[0] === suit),
    }));
  });

  protected toggle(card: CardCode): void {
    if (this.selectedSet().has(card)) {
      this.selected.update((cards) => cards.filter((c) => c !== card));
    } else if (!this.isFull()) {
      this.selected.update((cards) => [...cards, card].sort(compareCardsBySuitThenRankDesc));
    }
  }

  protected clear(): void {
    this.selected.set([]);
  }
}
